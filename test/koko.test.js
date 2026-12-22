import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {AnimationMixer, Box3, LoopOnce} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readView, stopsOn} from '../src/journal.js'
import {copy, formatDate} from '../src/i18n.js'
import {normalize} from '../src/model.js'
import {islandPlan} from '../src/island.js'

const {stop} = readView('#/oahu/koko-head')
function load(path) {
  const data = readFileSync('public/' + path)
  return new GLTFLoader().parseAsync(Uint8Array.from(data).buffer, '')
}

test('the Koko Head entry uses the Hawaiʻi date and fits southeast of Waikīkī Tea', () => {
  assert.equal(formatDate(stop.date, 'zh', stop.time), '2026年12月21日')
  assert.equal(formatDate(stop.date, 'en', stop.time), 'December 21, 2026')
  assert.deepEqual(stop.text, {zh:'爸爸，快跟上！', en:'Dad, keep up!'})
  for (const lang of ['zh','en']) assert.ok(copy[lang][stop.action])
  const {sites, coast} = islandPlan('oahu', stopsOn('oahu'))
  const hike = sites.find(s => s.stop === stop)
  const tea = sites.find(s => s.stop.id === 'waikiki-tea')
  assert.ok(hike.point.x > tea.point.x && hike.point.y > tea.point.y)
  assert.ok(coast.every(c => c.distanceTo(hike.point) > hike.size / 2))
  for (const other of sites.filter(s => s !== hike)) {
    assert.ok(hike.point.distanceTo(other.point) > (other.size + hike.size) / 2)
  }
})

test('the island keeps both pigtails and the pack, with all four shoes on ties', async () => {
  const {scene, animations} = await load(stop.miniature)
  assert.equal(animations.length, 0)
  scene.updateMatrixWorld()
  for (const name of ['Pigtail_L','Pigtail_R','Daypack','Dad_low_ponytail']) {
    assert.ok(scene.getObjectByName(name), name)
  }
  for (const name of ['Ridgeline', 'Lava', 'Trade_wind']) assert.ok(!scene.getObjectByName(name))
  const ties = [], shoes = []
  scene.traverse(o => {
    if (o.name.startsWith('Railway_tie')) ties.push(new Box3().setFromObject(o,true))
    if (o.name.startsWith('Grippy_soles')) shoes.push(new Box3().setFromObject(o,true))
  })
  assert.equal(shoes.length, 4)
  assert.ok(ties.every(box => Math.abs(box.min.y) < .01))
  for (const shoe of shoes) {
    assert.ok(ties.some(tie => Math.abs(tie.max.y-shoe.min.y) < .01 && tie.intersectsBox(shoe.clone().expandByScalar(.01))))
  }
})

test('the girl waves while Dad looks up and the print returns to its starting pose', async () => {
  const {scene, animations} = await load(stop.model)
  const template = normalize(scene, animations)
  const photo = template.clone()
  const mixer = new AnimationMixer(photo)
  const [clip] = photo.animations
  const turn = name => photo.getObjectByName(name).quaternion.angleTo(template.getObjectByName(name).quaternion)
  mixer.clipAction(clip).setLoop(LoopOnce,1).play()
  mixer.setTime(.5)
  assert.ok(turn('Trail_wave') > .4)
  assert.ok(turn('Look_back') > .1)
  mixer.setTime(1.4)
  assert.ok(turn('Looking_up') > .2)
  mixer.setTime(clip.duration+.1)
  for (const name of ['Trail_wave','Look_back','Looking_up']) assert.ok(turn(name) < .001)
})
