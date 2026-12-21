import {test} from 'node:test'
import assert from 'node:assert/strict'
import {islands,parseJournal,islandById,sample} from '../src/journal.js'
import {readFileSync} from 'node:fs'
test('island IDs are unique and the example is not a saved visit',()=>{
  assert.equal(new Set(islands.map(x=>x.id)).size,8)
  assert.ok(islandById(sample))
  assert.deepEqual(parseJournal(null),{beach:null,notes:[]})
})
test('valid entries survive while corrupted entries are dropped',()=>{
  const stop={title:'海边',island:'maui',text:'浪花'}
  assert.deepEqual(parseJournal(JSON.stringify({beach:'oahu',notes:[stop,null,{}]})),{beach:'oahu',notes:[stop]})
  assert.equal(parseJournal('{').beach,null)
})
test('bundled glTF includes the revised hairstyle and feet',()=>{
  const f=readFileSync('public/models/seaside.glb')
  assert.equal(f.toString('ascii',0,4),'glTF')
  assert.equal(f.readUInt32LE(8),f.length)
  const {nodes}=JSON.parse(f.toString('utf8',20,20+f.readUInt32LE(12)))
  for(const name of ['Ponytail','Left hallux','Right hallux','Windblown dunes']) assert.ok(nodes.some(n=>n.name===name))
})
