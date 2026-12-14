// The standalone edition embeds the same files as the web build.
const bundle = document.getElementById('bundle')
const embedded = bundle ? JSON.parse(bundle.textContent) : null
bundle?.remove()

export const asset = name => embedded ? embedded[name] : `./${name}`

export async function readMap() {
  if (embedded) {
    const map = embedded['atyrau.json']
    const dataURL = URL.createObjectURL(new Blob([JSON.stringify(map)], { type: 'application/json' }))
    const noticesURL = URL.createObjectURL(new Blob([embedded['notices.txt']], { type: 'text/plain;charset=utf-8' }))
    document.querySelector('a.download').href = dataURL
    document.querySelector('a[href="./notices.txt"]').href = noticesURL
    delete embedded['atyrau.json']
    return map
  }
  const response = await fetch(asset('atyrau.json'))
  if (!response.ok) throw Error('Could not load the local map data')
  return response.json()
}
