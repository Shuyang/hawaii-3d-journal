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
