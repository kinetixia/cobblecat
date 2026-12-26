import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { publish } from '../src/town.mjs'

test('failed exports preserve the old world and successful exports retire old tiles', async (t) => {
  const parent = await mkdtemp(join(tmpdir(), 'publish-'))
  t.after(() => rm(parent, { recursive: true }))
  const to = join(parent, 'world')
  const build = (id) => async (dir) => {
    const tile = { id }
    for (const level of ['near', 'far', 'data']) {
      const file = level + '/' + id + (level === 'data' ? '.json' : '.glb')
      tile[level] = { file, bytes: id.length }
      await writeFile(join(dir, file), id)
    }
    await writeFile(join(dir, 'kit.glb'), 'kit')
    await writeFile(join(dir, 'places.json'), '{}')
    await writeFile(
      join(dir, 'world.json'),
      JSON.stringify({ sectors: [tile], kit: 'kit.glb', kitBytes: 3, info: { places: 'places.json' } })
    )
    return { sectors: 1 }
  }
  await publish(to, build('0_0'))
  await writeFile(join(to, 'notes'), 'keep')
  await assert.rejects(
    publish(to, async (dir) => {
      await writeFile(join(dir, 'near/0_0.glb'), 'bad')
      throw Error('interrupted')
    }),
    /interrupted/
  )
  await assert.rejects(
    publish(to, async (dir) => {
      const result = await build('1_0')(dir)
      await writeFile(join(dir, 'far/1_0.glb'), '')
      return result
    }),
    /Incomplete/
  )
  assert.equal(await readFile(join(to, 'near/0_0.glb'), 'utf8'), '0_0')
  await publish(to, build('1_0'))
  assert.deepEqual(await readdir(join(to, 'near')), ['1_0.glb'])
  assert.deepEqual(await readdir(parent), ['world'])
  assert.equal(await readFile(join(to, 'notes'), 'utf8'), 'keep')
})
