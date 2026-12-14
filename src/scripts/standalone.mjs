// Pack the web build for direct file:// use. The downloaded ODbL database remains accessible.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const text = file => readFileSync(`dist/${file}`,'utf8')
const asURL = (file,type) => `data:${type};base64,${readFileSync(`dist/${file}`).toString('base64')}`
const inline = value => value.replace(/<\/script/gi, '<\\/script')
const files = {
  'atyrau.json':JSON.parse(text('atyrau.json')),
  'notices.txt':text('notices.txt'),
}
for (const name of readdirSync('dist').filter(name => name.endsWith('.webp'))) {
  files[name]=asURL(name, 'image/webp')
}
let html = text('index.html').replaceAll('./mark.svg',asURL('mark.svg','image/svg+xml'))
html = html.replace(/<link rel="stylesheet" crossorigin href="\.\/(assets\/[^" ]+\.css)">/, (_,file)=>{
  const css = text(file).replace(/url\(\.\/([\w.-]+\.woff2)\)/g, (_,font)=>`url(${asURL('assets/'+font,'font/woff2')})`)
  return `<style>${css}</style>`
})
const module = html.match(/<script type="module" crossorigin src="\.\/(assets\/[^" ]+\.js)"><\/script>/)
if(!module || !html.includes('<style>')) throw Error('Missing Vite entry point')
html = html.replace(module[0],'').replace('</body>',()=>
  `<script id="bundle" type="application/json">${inline(JSON.stringify(files))}</script>\n`+
  `<script type="module">${inline(text(module[1]))}</script></body>`)
writeFileSync('Atyrau.html',html)
console.log(`Atyrau.html  ${(Buffer.byteLength(html)/1e6).toFixed(2)} MB`)
