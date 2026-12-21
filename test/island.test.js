import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {islandPlan} from '../src/island.js'
import {islands, stopsOn} from '../src/journal.js'

test('ten non-overlapping miniature footprints fit on each local map', () => {
  const beach = stopsOn('oahu').find(s => s.id === 'reef-beach')
  for (const {id} of islands) {
    const stops = Array.from({length:10}, () => ({}))
    if (id === 'oahu') stops[0] = beach
    const {sites, coast} = islandPlan(id, stops)
    assert.equal(sites.length, 10)
    for (const [i,site] of sites.entries()) {
      const radius = site.size / 2
      assert.ok(coast.every(p => p.distanceTo(site.point) > radius), id + ' shore')
      for (const other of sites.slice(i+1)) {
        assert.ok(site.point.distanceTo(other.point) > radius + other.size / 2, id + ' spacing')
      }
    }
  }
})

test('the Waikīkī miniature sits on island sand and only contains the foreground', () => {
  const beach = stopsOn('oahu').find(s => s.id === 'reef-beach')
  const {sites,grass} = islandPlan('oahu',[beach])
  const [site] = sites
  assert.equal(site.elevation, .21)
  assert.ok(grass.every(p => p.distanceTo(site.point) > site.size / 2))
  const glb = readFileSync('public/' + beach.miniature)
  const {nodes} = JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
  const names = new Set(nodes.map(n => n.name))
  for (const name of ['Ponytail','Pool stripes','Cherry crab','Fresh coconut']) assert.ok(names.has(name),name)
  for (const name of ['Windblown dunes','Tidal gradient','Waterline','Curved trunk','Gull','Heart leaf']) {
    assert.ok(!names.has(name), name)
  }
})

test('Waikiki Tea sits inland from the beach and keeps both trees without the plinth', () => {
  const {sites} = islandPlan('oahu', stopsOn('oahu'))
  const tea = sites.find(s => s.stop.id === 'waikiki-tea')
  const beach = sites.find(s => s.stop.id === 'reef-beach')
  assert.ok(tea.point.y < beach.point.y)
  assert.ok(tea.point.distanceTo(beach.point) > (tea.size + beach.size) / 2)
  const full = readFileSync('public/' + tea.stop.model)
  const mini = readFileSync('public/' + tea.stop.miniature)
  assert.ok(mini.length < full.length)
  for (const file of [full, mini]) {
    const {nodes} = JSON.parse(file.toString('utf8', 20, 20 + file.readUInt32LE(12)))
    const names = new Set(nodes.map(node => node.name))
    for (const name of ['Tea house', 'Shade tree', 'Coconut palm']) assert.ok(names.has(name), name)
    assert.equal(names.has('Island'), file === full)
    assert.ok(!names.has('Studio'))
  }
})
