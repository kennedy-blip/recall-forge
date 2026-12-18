import { readdir, stat } from 'node:fs/promises'
import { join } from 'node:path'

const forbidden = /\\.(?:ts|tsx|mts|cts)$/u
const violations = []
async function walk(path) {
  for (const entry of await readdir(path, { withFileTypes: true })) {
    if (['.git', 'node_modules', 'dist'].includes(entry.name)) continue
    const full = join(path, entry.name)
    if (entry.isDirectory()) await walk(full)
    else if (forbidden.test(entry.name) || /^tsconfig.*\\.json$/u.test(entry.name)) violations.push(full)
  }
}
await walk('.')
if (violations.length) {
  console.error('Forbidden TypeScript artifacts:', violations.join(', '))
  process.exit(1)
}
console.log('TypeScript artifact check passed: 0 forbidden files.')
