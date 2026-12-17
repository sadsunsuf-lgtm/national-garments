import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { clientIp, rateLimit, sweepRateLimits } from '@/lib/rate-limit'
import { isAdminAccessHash, verifyAdminAccessPassword } from '@/lib/admin-key'

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1),
})

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: 'jwt',
  },
  pages: {
    signIn: '/auth/login',
  },
  providers: [
    Credentials({
      name: 'Email & Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, request) {
        const parsed = loginSchema.safeParse(credentials)
        if (!parsed.success) {
          return null
        }

        // 5 login tries per email and 20 per visitor every 15 minutes.
        sweepRateLimits()
        const ip = request ? clientIp(request) : 'unknown'
        const byEmail = rateLimit(`login:${parsed.data.email}`, 5, 15 * 60 * 1000)
        const byIp = rateLimit(`login-ip:${ip}`, 20, 15 * 60 * 1000)
        if (!byEmail.ok || !byIp.ok) {
          return null
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
        })
        if (!user) {
          return null
        }

        // Admin access passwords (from `npm run create-admin`) use a fast check;
        // customer passwords use bcrypt.
        const valid = isAdminAccessHash(user.passwordHash)
          ? verifyAdminAccessPassword(parsed.data.password, user.passwordHash)
          : await bcrypt.compare(parsed.data.password, user.passwordHash)
        if (!valid) {
          return null
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role ?? 'CUSTOMER'
        token.phone = user.phone ?? null
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? token.sub ?? '')
        session.user.role = String(token.role ?? 'CUSTOMER')
        session.user.phone = (token.phone as string | null | undefined) ?? null
      }
      return session
    },
  },
})
