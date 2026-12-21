import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {AnimationMixer, Box3, LoopOnce} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readView} from '../src/journal.js'
import {copy, formatDate} from '../src/i18n.js'
import {normalize} from '../src/model.js'
import {islandPlan} from '../src/island.js'

const {stop} = readView('#/kauai/kilauea-point')

async function load(path) {
  const data = readFileSync('public/' + path)
  return new GLTFLoader().parseAsync(Uint8Array.from(data).buffer, '')
}

test('the lighthouse print shows the local time in Kauaʻi in both languages', () => {
  assert.equal(stop.text.zh, '我在看Nēnē，咦，Nēnē也在看我！')
  assert.equal(stop.place.en, 'Daniel K. Inouye Kīlauea Point Lighthouse')
  assert.equal(formatDate(stop.date, 'zh', stop.time), '2022年8月5日 · 下午3:24')
  assert.equal(formatDate(stop.date, 'en', stop.time), 'August 5, 2022 · 3:24 PM')
  for (const lang of ['zh','en']) assert.ok(copy[lang][stop.action])
})

test('the miniature sits on the north shore without water or a plinth', async () => {
  const {sites, coast} = islandPlan('kauai', [stop])
  const [site] = sites
  assert.ok(site.point.y < 0)
  assert.ok(coast.every(p => p.distanceTo(site.point) > site.size / 2))
  const {scene, animations} = await load(stop.miniature)
  assert.equal(animations.length, 0)
  assert.ok(Math.abs(new Box3().setFromObject(scene, true).min.y) < .01)
  for (const name of ['Low_ponytail', 'Whitewashed_tower', 'Webbed_foot']) {
    assert.ok(scene.getObjectByName(name), name)
  }
  // Removing the bluff must also remove the original elevation of each subject.
  for (const name of ['Whitewashed_tower', 'Cloud_sole', 'Webbed_foot', 'Webbed_foot002']) {
    const part = scene.getObjectByName(name)
    assert.ok(Math.abs(new Box3().setFromObject(part, true).min.y) < .025, name)
  }
  for (const name of ['Pacific','Grassy_bluff','Surf','Sea_breeze']) {
    assert.ok(!scene.getObjectByName(name), name)
  }
})

test('the printed scene animates the girl, two nēnē and the flying bird, then returns to rest', async () => {
  const {scene, animations} = await load(stop.model)
  const bluff = scene.getObjectByName('Grassy_bluff')
  assert.ok(bluff.geometry.hasAttribute('color'))
  scene.updateMatrixWorld()
  const baseOf = name => new Box3().setFromObject(scene.getObjectByName(name), true).min.y
  assert.ok(baseOf('Whitewashed_tower') > baseOf('Cloud_sole'))
  assert.ok(baseOf('Cloud_sole') > baseOf('Webbed_foot'))
  const template = normalize(scene, animations)
  const photo = template.clone()
  const mixer = new AnimationMixer(photo)
  const [clip] = photo.animations
  const names = ['Birdwatcher','Ponytail_sway','Pip_nod','Scout_nod','Bank_left','Bank_right']
  const turn = name => photo.getObjectByName(name).quaternion.angleTo(template.getObjectByName(name).quaternion)
  mixer.clipAction(clip).setLoop(LoopOnce, 1).play()
  const angles = names.map(() => 0)
  for (let time = 0; time < clip.duration; time += .25) {
    mixer.setTime(time)
    names.forEach((n,i) => { angles[i] = Math.max(angles[i], turn(n)) })
  }
  mixer.setTime(clip.duration+.1)
  names.forEach((n,i) => {
    assert.ok(angles[i] > .1, n)
    assert.ok(turn(n) < .001, n)
  })
})
