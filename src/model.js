import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export async function parseModel(bytes) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const {scene, animations, parser} = await loader.parseAsync(bytes, '')
  // Packed meshes are already batched. Keep their quantization transforms intact.
  if (parser.json.extensionsUsed?.includes('EXT_meshopt_compression')) {
    return fit(scene, animations)
  }
  return normalize(scene, animations)
}

async function download(url, signal) {
  const response = await fetch(url, {signal, priority: signal ? 'low' : 'high'})
  if (!response.ok) throw new Error(`Model request failed (${response.status})`)
  const bytes = await response.arrayBuffer()
  signal?.throwIfAborted?.()
  return parseModel(bytes)
}

// Cache templates only. An opened print takes over the pending download and
// animates its own clone. Speculative work never drives the island loading UI.
export function createModelCache(fetchModel = download) {
  const cache = new Map()
  const pending = new Set()
  let queue = []

  function start(url, controller) {
    const task = fetchModel(url, controller?.signal)
    const entry = {task, controller}
    cache.set(url, entry)
    task.then(model => { entry.model = model }, () => {
      if (cache.get(url) === entry) cache.delete(url)
    }).then(() => {
      if (pending.delete(entry)) pump()
    })
    return entry
  }

  function pump() {
    while (queue.length && pending.size < 2) {
      const url = queue.shift()
      if (cache.has(url)) continue
      pending.add(start(url, new AbortController()))
    }
  }

  function preload(urls) {
    queue = [...new Set(urls)]
    // Drop unused templates on leaving their island. Keep visited prints cached.
    for (const [url, entry] of cache) {
      if (!entry.controller || queue.includes(url)) continue
      pending.delete(entry)
      cache.delete(url)
      if (!entry.model) entry.controller.abort()
    }
    pump()
  }

  function load(url) {
    const entry = cache.get(url) ?? start(url)
    entry.controller = null
    return {model:entry.model, task:entry.task}
  }

  return {load, preload}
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
  return fit(result, animations)
}

// Fit every GLB to a unit footprint, centered on its base.
function fit(result, animations) {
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
