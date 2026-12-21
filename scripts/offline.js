import {readFileSync, writeFileSync} from 'node:fs'
import {stops} from '../src/journal.js'

// Inline the Vite entry, styles and all local scenes so the result works on file://.
const read = file => readFileSync('dist/' + file, 'utf8')
const mime = {glb:'model/gltf-binary', webp:'image/webp', png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg'}
let html = read('index.html')
  .replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, (_,file) =>
    '<script type="module">' + read(file).replaceAll('</script','<\\/script') + '</script>')
  .replace(/<link rel="stylesheet" crossorigin href="([^"]+)">/, (_,file) =>
    '<style>' + read(file) + '</style>')

if (!html.includes('<script type="module">') || !html.includes('<style>')) {
  throw new Error('Could not inline the Vite entry. Check the generated index.html.')
}
for (const path of new Set(stops.flatMap(s => [s.model, s.miniature, s.cover]).filter(Boolean))) {
  const type = mime[path.split('.').pop().toLowerCase()]
  if (!type || !html.includes(path)) throw new Error('Cannot embed ' + path)
  const data = readFileSync('dist/' + path).toString('base64')
  html = html.replaceAll(path, 'data:' + type + ';base64,' + data)
}
writeFileSync('dist/Aloha.html', html)
