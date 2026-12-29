import test from 'node:test'
import assert from 'node:assert/strict'
import { readData } from './seed.js'

const storage = new Map()
globalThis.localStorage = {
  getItem(key) { return storage.get(key) ?? null },
  setItem(key, value) { storage.set(key, value) },
  removeItem(key) { storage.delete(key) },
}

test('demo data is safely cloned between sessions', () => {
  const first = readData()
  first.requests.pop()
  assert.equal(first.requests.length, 2)
  assert.equal(readData().requests.length, 3)
})

test('per-role demo data uses isolated persistence keys', () => {
  storage.set('careconnect-data-family', JSON.stringify({ familyConnections: ['Lakshmi Rao'] }))
  storage.set('careconnect-data-volunteer', JSON.stringify({ familyConnections: [] }))

  assert.deepEqual(readData('careconnect-data-family').familyConnections, ['Lakshmi Rao'])
  assert.deepEqual(readData('careconnect-data-volunteer').familyConnections, [])
  assert.equal(readData('careconnect-data-family').requests.length, 3)
})

test('corrupted stored data falls back to sample data', () => {
  storage.set('careconnect-data-invalid', '{not-json')
  assert.equal(readData('careconnect-data-invalid').requests.length, 3)
})
