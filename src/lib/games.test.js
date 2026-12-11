import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanFilters, filterGames, options, parseGames, readGames, SEED_GAMES, writeGames } from './games.js'

const games = [
  { id: 'a', title: 'Silent Hill', platform: 'PSX', genre: 'Horror', releaseYear: 1999, developer: 'Konami' },
  { id: 'b', title: 'Silent Bomber', platform: 'PSX', genre: 'Action', releaseYear: 2000, developer: 'CyberConnect' },
  { id: 'c', title: 'Glover', platform: 'N64', genre: 'Platformer', releaseYear: 1998, developer: 'Interactive Studios' }
]

test('filters by title, ignoring case and outer spaces', () => {
  assert.deepEqual(filterGames(games, { keywords: '  silent ' }).map(g => g.id), ['a', 'b'])
})

test('filters by year even when the stored year is a number and the filter a string', () => {
  assert.deepEqual(filterGames(games, { releaseYear: '1998' }).map(g => g.id), ['c'])
})

test('combines filters', () => {
  assert.deepEqual(filterGames(games, { keywords: 'silent', genre: 'Horror' }).map(g => g.id), ['a'])
})

test('empty filters return every game', () => {
  assert.equal(filterGames(games, {}).length, 3)
})

test('year options are unique and sorted numerically', () => {
  assert.deepEqual(options(games, 'releaseYear', { numeric: true }), [1998, 1999, 2000])
})

test('text options are unique and sorted', () => {
  assert.deepEqual(options(games, 'genre'), ['Action', 'Horror', 'Platformer'])
})

test('year options accept numeric strings from older saves', () => {
  const mixed = [{ releaseYear: '2001' }, { releaseYear: 1999 }]
  assert.deepEqual(options(mixed, 'releaseYear', { numeric: true }), [1999, 2001])
})

test('cleanFilters drops a filter whose matching game is gone', () => {
  const cleaned = cleanFilters(
    { keywords: 'silent', releaseYear: '1999', genre: 'Horror', developer: 'Konami' },
    [{ id: 'a', title: 'Silent Hill', releaseYear: 1998, genre: 'Horror', developer: 'Konami' }]
  )
  assert.deepEqual(cleaned, { keywords: 'silent', releaseYear: '', genre: 'Horror', developer: 'Konami' })
})

test('cleanFilters returns the same object when nothing is stale', () => {
  const filters = { keywords: '', releaseYear: '1998', genre: '', developer: '' }
  assert.equal(cleanFilters(filters, games), filters)
})

test('parseGames rejects corrupt or foreign values', () => {
  assert.equal(parseGames('{not json'), null)
  assert.equal(parseGames('{"id":"a"}'), null)
  assert.equal(parseGames(null), null)
})

test('parseGames keeps valid entries and drops malformed ones', () => {
  const raw = JSON.stringify([{ id: 'a', title: 'A' }, { id: 'b' }, null, 'nope'])
  assert.deepEqual(parseGames(raw), [{ id: 'a', title: 'A' }])
})

test('parseGames treats a non-empty array with no usable entries as corruption', () => {
  assert.equal(parseGames('["a","b"]'), null)
  assert.equal(parseGames('[{"id":"b"}]'), null)
})

test('parseGames points old jpg/png covers at their webp copies', () => {
  const raw = JSON.stringify([
    { id: 'a', title: 'A', cover: 'images/glover.jpg' },
    { id: 'b', title: 'B', cover: 'data:image/jpeg;base64,abc' },
    { id: 'c', title: 'C', cover: 'https://example.com/cover.png' }
  ])
  assert.deepEqual(parseGames(raw).map(g => g.cover), [
    'images/glover.webp',
    'data:image/jpeg;base64,abc',
    'https://example.com/cover.png'
  ])
})

test('readGames falls back to the seeds when storage is unavailable', () => {
  const original = globalThis.localStorage
  globalThis.localStorage = { getItem() { throw new Error('blocked') } }
  try {
    assert.deepEqual(readGames(), SEED_GAMES)
  } finally {
    globalThis.localStorage = original
  }
})

test('writeGames reports a refused write instead of throwing', () => {
  const original = globalThis.localStorage
  globalThis.localStorage = { setItem() { throw new Error('quota') } }
  try {
    assert.equal(writeGames([]), false)
  } finally {
    globalThis.localStorage = original
  }
})
