import * as T from 'three'

// Keep the island palette independent of the lighting inside the prints.
export function journalLighting(scene, renderer) {
  const atlas = new T.Group()
  const studio = new T.Group()
  scene.add(atlas, studio)

  function lamp(group, color, intensity, x, y, z) {
    const light = new T.DirectionalLight(color, intensity)
    light.position.set(x, y, z)
    group.add(light)
    return light
  }
  atlas.add(new T.HemisphereLight(0xfff9ed, 0xb9dbec, 1.86))
  lamp(atlas, 0xfff1cf, 2.05, -6, 10, 4)

  // Warm bounce under chins and eaves, front fill and a rim light behind.
  studio.add(new T.HemisphereLight(0xfff3f8, 0xffcfd0, 1.44))
  lamp(studio, 0xe9f2ff, 1.7, 3, 0, 6)
  lamp(studio, 0xffe4df, 2.55, 1, 2, -8)

  // The prints all have a unit footprint. Only the key casts shadows.
  const key = lamp(studio, 0xfff3fc, 3.55, -2.5, 7, 4.5)
  key.castShadow = true
  key.target.position.set(0, .32, 0)
  studio.add(key.target)
  key.shadow.camera = new T.OrthographicCamera(-.77, .77, .77, -.77, 7, 10)
  key.shadow.mapSize.set(512, 512)
  key.shadow.radius = 2.5
  key.shadow.bias = -.0011
  key.shadow.normalBias = .0045
  renderer.shadowMap.type = T.PCFShadowMap
  // Orbiting the camera does not move the subject or the light.
  renderer.shadowMap.autoUpdate = false

  return function setPhotoLighting(photo) {
    atlas.visible = !photo
    studio.visible = photo
    renderer.shadowMap.enabled = photo
    renderer.toneMapping = photo ? T.ACESFilmicToneMapping : T.NoToneMapping
    renderer.toneMappingExposure = photo ? .91 : 1
  }
}
