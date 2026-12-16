import { Suspense } from 'react'
import { LoginForm } from '@/components/login-form'

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>
}) {
  const params = await searchParams
  const callbackUrl = params.callbackUrl?.startsWith('/') ? params.callbackUrl : '/account'
  return <LoginForm callbackUrl={callbackUrl} />
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-sm text-stone-600">
            Loading sign-in form...
          </div>
        }
      >
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
