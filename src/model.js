import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Static travel scenes share geometry between their island and close-up views.
const cache = new Map()
export function loadModel(url) {
  if (!cache.has(url)) {
    const task = new GLTFLoader().loadAsync(url).then(({scene}) => normalize(scene))
    cache.set(url, task)
    task.catch(() => cache.delete(url))
  }
  return cache.get(url)
}

function normalize(source) {
  source.updateMatrixWorld(true)
  const groups = new Map()
  source.traverse(o => {
    if (!o.isMesh) return
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    g.applyMatrix4(o.matrixWorld)
    if (!groups.has(o.material)) groups.set(o.material, [])
    groups.get(o.material).push(g)
  })
  const result = new T.Group()
  for (const [material, parts] of groups) {
    const merged = parts.length > 1 && !Array.isArray(material) && mergeGeometries(parts)
    if (merged) {
      result.add(new T.Mesh(merged, material))
      parts.forEach(g => g.dispose())
    } else {
      for (const g of parts) result.add(new T.Mesh(g, material))
    }
  }
  // Fit every GLB to a unit footprint, centered on its base.
  const bounds = new T.Box3().setFromObject(result)
  const center = bounds.getCenter(new T.Vector3())
  const size = bounds.getSize(new T.Vector3())
  const scale = 1 / Math.max(size.x, size.z, .001)
  result.scale.setScalar(scale)
  result.position.set(-center.x, -bounds.min.y, -center.z).multiplyScalar(scale)
  const root = new T.Group()
  root.add(result)
  return root
}
