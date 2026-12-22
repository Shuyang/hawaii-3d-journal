import {defineConfig} from 'vite'
import {readFileSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import gltfpack from 'gltfpack'
import {stops} from './src/journal.js'

// Pack only the build output. Keep the named source meshes for editing and
// miniature generation. Vite has already copied public/ at writeBundle time.
const packModels = {
  name:'pack-journal-models',
  apply:'build',
  async writeBundle({dir}) {
    const files = new Set(stops.flatMap(s => [s.model,s.miniature]).filter(Boolean))
    for (const path of files) {
      const input = resolve('public',path)
      const output = resolve(dir,path)
      if (input === output) throw new Error('Choose a build directory outside public/')
      // Merge static instances and simplify within a tight geometric error bound.
      await gltfpack.pack([
        '-i',input,'-o',output,'-cc','-mm',
        '-vp','16','-vn','10','-ar','16','-af','24',
        '-si','0.5','-sv','-se','0.002',
      ], {read:readFileSync, write:writeFileSync})
    }
  }
}
export default defineConfig({base:'./',plugins:[packModels]})
