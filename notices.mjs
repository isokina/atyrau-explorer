import { readFile, writeFile } from 'node:fs/promises'

const packages = ['three', 'lucide', '@fontsource-variable/manrope']
const notices = await Promise.all(packages.map(async name => {
  const text = await readFile(`node_modules/${name}/LICENSE`, 'utf8')
  return `${name}\n${text}`
}))
await writeFile('public/notices.txt', notices.join('\n\n'))
