import {test} from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate} from 'node:timers/promises'
import {createModelCache} from '../src/model.js'

function setup() {
  const requests = []
  const cache = createModelCache((url, signal) => {
    const {promise, resolve, reject} = Promise.withResolvers()
    requests.push({url, signal, resolve, reject})
    return promise
  })
  return {cache, requests}
}

test('island downloads are bounded, deduplicated and reused when opened', async () => {
  const {cache, requests} = setup()
  cache.preload(['beach','tea','crab','tea'])
  assert.deepEqual(requests.map(r => r.url), ['beach','tea'])
  const {task} = cache.load('beach')
  assert.equal(cache.load('beach').task, task)
  requests[1].resolve('tea model')
  await setImmediate()
  assert.equal(requests[2].url, 'crab')
  assert.equal(cache.load('tea').model, 'tea model')
  requests[0].resolve('beach model')
  assert.equal(await task, 'beach model')
  cache.preload([])
  assert.equal(cache.load('beach').model, 'beach model')
  assert.equal(requests.length, 3)
})

test('opening a queued print jumps the line and never starts a second copy', async () => {
  const {cache, requests} = setup()
  cache.preload(['beach','tea','crab'])
  cache.load('crab')
  assert.equal(requests[2].signal, undefined)
  requests[1].resolve('tea model')
  await setImmediate()
  assert.equal(requests.length, 3)
})

test('switching islands cancels only speculative work and ignores late rejections', async () => {
  const {cache, requests} = setup()
  cache.preload(['beach','tea','crab'])
  cache.load('beach')
  cache.preload(['lighthouse'])
  assert.equal(requests[0].signal.aborted, false)
  assert.equal(requests[1].signal.aborted, true)
  assert.equal(requests[2].url, 'lighthouse')
  cache.preload(['tea'])
  requests[1].reject(new Error('old request'))
  await setImmediate()
  requests[3].resolve('fresh tea')
  assert.equal(await cache.load('tea').task, 'fresh tea')
  assert.equal(requests.length, 4)
})

test('a failed preload can be retried on demand', async () => {
  const {cache, requests} = setup()
  cache.preload(['beach'])
  requests[0].reject(new Error('offline'))
  await setImmediate()
  const {task} = cache.load('beach')
  requests[1].resolve('online')
  assert.equal(await task, 'online')
})
