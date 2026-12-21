import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {AnimationMixer, Box3, LoopOnce} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readView, stopsOn} from '../src/journal.js'
import {islandPlan} from '../src/island.js'
import {normalize} from '../src/model.js'
import {copy} from '../src/i18n.js'

const {stop} = readView('#/oahu/cajun-crab')
function read(path) {
  const data = readFileSync('public/' + path)
  return new GLTFLoader().parseAsync(Uint8Array.from(data).buffer, '')
}

test('Cajun Crab has a separate, grounded island miniature and bilingual control', async () => {
  assert.equal(stop.date, '2026-12-20')
  for (const lang of ['zh','en']) {
    assert.equal(stop.text[lang], "I'm too cute to be crabby!")
    assert.equal(stop.place[lang], 'Cajun Crab Waikiki')
    assert.ok(copy[lang][stop.action])
  }
  const {sites} = islandPlan('oahu', stopsOn('oahu'))
  const here = sites.find(site => site.stop === stop)
  for (const site of sites) {
    if (site !== here) assert.ok(here.point.distanceTo(site.point) > (here.size + site.size)/2)
  }
  const {scene, animations} = await read(stop.miniature)
  assert.equal(animations.length,0)
  assert.ok(scene.getObjectByName('Carapace'))
  assert.ok(!scene.getObjectByName('Lagoon_plinth'))
  assert.ok(Math.abs(new Box3().setFromObject(scene).min.y) < .01)
})

test('all four pairs of fingers animate in the print and leave the cached model untouched', async () => {
  const {scene,animations} = await read(stop.model)
  const template = normalize(scene,animations)
  const print = template.clone()
  const [clip] = print.animations
  assert.equal(clip.tracks.length,14)
  const fingers = []
  print.traverse(o => { if (/^Claw_(index|middle)_joint/.test(o.name)) fingers.push(o) })
  assert.equal(fingers.length,8)
  const mixer = new AnimationMixer(print)
  const action = mixer.clipAction(clip).setLoop(LoopOnce,1)
  for (let play=0; play<2; play++) {
    action.reset().play()
    mixer.setTime(.375)
    for (const finger of fingers) {
      assert.ok(finger.quaternion.angleTo(template.getObjectByName(finger.name).quaternion) > .08)
      assert.ok(finger.children.length)
    }
    mixer.setTime(clip.duration+.01)
    assert.ok(!action.isRunning())
    for (const finger of fingers) {
      assert.ok(finger.quaternion.equals(template.getObjectByName(finger.name).quaternion))
    }
  }
})
