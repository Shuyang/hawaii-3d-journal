import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene, NoToneMapping} from 'three'
import {journalLighting} from '../src/lighting.js'

test('opening a print adds front fill and shadows, then restores the island lighting', () => {
  const scene = new Scene()
  const renderer = {shadowMap: {}}
  const setPhotoLighting = journalLighting(scene, renderer)
  function lights() {
    const result = []
    scene.traverseVisible(o => { if (o.isLight) result.push(o) })
    return result
  }
  setPhotoLighting(false)
  const islandLights = lights()
  assert.equal(islandLights.length, 2)

  setPhotoLighting(true)
  const studio = lights()
  assert.ok(studio.every(light => !islandLights.includes(light)))
  assert.ok(studio.some(light => light.isDirectionalLight && light.position.z > Math.abs(light.position.y)))
  assert.equal(studio.filter(light => light.castShadow).length, 1)
  assert.ok(renderer.shadowMap.enabled)

  setPhotoLighting(false)
  assert.deepEqual(lights(), islandLights)
  assert.equal(renderer.toneMapping, NoToneMapping)
  assert.equal(renderer.toneMappingExposure, 1)
  assert.equal(renderer.shadowMap.enabled, false)
})
