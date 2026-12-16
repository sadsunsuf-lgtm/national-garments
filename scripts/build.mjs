// `npm run build`
// - On Cloudflare (Workers Builds sets WORKERS_CI=1): makes the Cloudflare
//   version with OpenNext. OpenNext itself runs `npm run build` again to do the
//   normal Next.js build, which is the second branch below.
// - Everywhere else (your laptop): a normal Next.js build.
import { spawnSync } from 'node:child_process'

const onCloudflare = process.env.WORKERS_CI === '1' && !process.env.NG_INNER_BUILD
const [cmd, args] = onCloudflare
  ? ['npx', ['opennextjs-cloudflare', 'build']]
  : ['npx', ['next', 'build']]

const result = spawnSync(cmd, args, {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: { ...process.env, NG_INNER_BUILD: onCloudflare ? '1' : process.env.NG_INNER_BUILD },
})
process.exit(result.status ?? 1)
