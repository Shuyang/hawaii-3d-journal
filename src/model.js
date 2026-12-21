import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Cache templates only. Each print animates its own clone.
const cache = new Map()
export function loadModel(url) {
  if (!cache.has(url)) {
    const task = new GLTFLoader().loadAsync(url).then(({scene, animations}) => normalize(scene, animations))
    cache.set(url, task)
    task.catch(() => cache.delete(url))
  }
  return cache.get(url)
}

// Bake static parts into a single coordinate space. In an animated scene
// merge only rigid siblings under the same joint so GLTF track names survive.
function batchParts(parts, target, worldSpace) {
  const groups = new Map()
  for (const part of parts) {
    const g = part.geometry.clone()
    g.applyMatrix4(worldSpace ? part.matrixWorld : part.matrix)
    if (!groups.has(part.material)) groups.set(part.material, [])
    groups.get(part.material).push(g)
  }
  for (const [material, parts] of groups) {
    const merged = parts.length > 1 && !Array.isArray(material) && mergeGeometries(parts)
    if (merged) {
      target.add(new T.Mesh(merged, material))
      parts.forEach(g => g.dispose())
    } else {
      for (const g of parts) target.add(new T.Mesh(g, material))
    }
  }
}

export function normalize(source, animations = []) {
  source.updateMatrixWorld(true)
  const result = animations.length ? source : new T.Group()
  if (animations.length) {
    const bound = new Set(animations.flatMap(clip =>
      clip.tracks.map(track => T.PropertyBinding.parseTrackName(track.name).nodeName)))
    const groups = new Map()
    source.traverse(o => {
      if (!o.isMesh || o.children.length || o.isSkinnedMesh || o.morphTargetInfluences || bound.has(o.name)) return
      if (!groups.has(o.parent)) groups.set(o.parent, [])
      groups.get(o.parent).push(o)
    })
    for (const [parent, parts] of groups) {
      parent.remove(...parts)
      batchParts(parts, parent, false)
    }
  } else {
    const parts = []
    source.traverse(o => { if (o.isMesh) parts.push(o) })
    batchParts(parts, result, true)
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
  root.animations = animations
  return root
}
