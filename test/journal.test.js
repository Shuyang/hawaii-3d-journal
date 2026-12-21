import {test} from 'node:test'
import assert from 'node:assert/strict'
import {islands, stops, islandById, stopsOn, readView} from '../src/journal.js'
import {copy, formatDate} from '../src/i18n.js'
import {createMap} from '../src/map.js'
import {existsSync, readFileSync} from 'node:fs'

test('a browser without WebGL can fall back to the published photos', () => {
  const canvas = {getContext: () => null}
  assert.equal(createMap(canvas), null)
  for (const stop of stops) {
    assert.ok(stop.cover && existsSync('public/' + stop.cover), stop.id)
  }
})

test('the eight islands and all scene links resolve unambiguously', () => {
  assert.equal(islands.length, 8)
  assert.equal(new Set(islands.map(i => i.id)).size, 8)
  for (const island of islands) {
    assert.deepEqual(readView('#/' + island.id), {island, stop:undefined})
  }
  for (const stop of stops) {
    const island = islandById(stop.island)
    assert.ok(island)
    assert.deepEqual(readView('#/' + island.id + '/' + stop.id), {island, stop})
    for (const path of [stop.model, stop.miniature, stop.cover].filter(Boolean)) {
      assert.ok(existsSync('public/' + path), path)
    }
  }
})

test('unknown links return to the closest valid level', () => {
  assert.deepEqual(readView('#/missing'), readView(''))
  assert.deepEqual(readView('#/maui/reef-beach'), readView('#/maui'))
})

test('English and Chinese cover the same controls, islands and journal fields', () => {
  assert.deepEqual(Object.keys(copy.zh).sort(), Object.keys(copy.en).sort())
  for (const lang of ['zh','en']) {
    for (const value of Object.values(copy[lang])) assert.ok(value.trim())
    for (const island of islands) {
      assert.ok(island.name[lang] && island.description[lang])
    }
    for (const stop of stops) {
      for (const key of ['title','district','place','text']) assert.ok(stop[key][lang])
    }
  }
})

test('the Waikīkī entry preserves the caption and Hawaiʻi calendar date', () => {
  const beach = stopsOn('oahu').find(s => s.id === 'reef-beach')
  assert.equal(beach.text.zh, '啊，躺在沙滩上Vibe coding就是比在家里开心！')
  assert.equal(beach.place.en, 'Beach behind Outrigger Reef Beach Resort')
  assert.equal(formatDate(beach.date, 'zh'), '2026年12月20日')
  assert.equal(formatDate(beach.date, 'en'), 'December 20, 2026')
})

test('bundled glTF includes the revised hairstyle and feet',()=>{
  const f=readFileSync('public/models/seaside.glb')
  assert.equal(f.toString('ascii',0,4),'glTF')
  assert.equal(f.readUInt32LE(8),f.length)
  const {nodes}=JSON.parse(f.toString('utf8',20,20+f.readUInt32LE(12)))
  for(const name of ['Ponytail','Left hallux','Right hallux','Windblown dunes']) assert.ok(nodes.some(n=>n.name===name))
})
