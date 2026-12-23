import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import request from 'supertest'

// visibility.js reads STATE_DIR when it loads.
const state = mkdtempSync(path.join(tmpdir(), 'state-'))
process.env.STATE_DIR = state
const { startDb, stopDb, makeApp, createProfile } = await import('./helpers.js')

let app
before(async () => {
  await startDb()
  app = makeApp()
})
after(async () => {
  await stopDb()
  rmSync(state, { recursive: true, force: true })
})

test('the sign-in screen hides profiles by the visitor address, not by the proxy in front', async () => {
  const hidden = await createProfile({ name: 'Family only' })
  await createProfile({ name: 'Everyone' })
  writeFileSync(path.join(state, 'visibility.json'), JSON.stringify({
    ips: { family: ['100.64.0.1'], visitors: ['100.64.0.2'] },
    profiles: { family: [String(hidden._id)] },
  }))
  const seenFrom = async (ip) => {
    const res = await request(app).get('/api/auth/profiles?picker=1')
      .set('X-Forwarded-For', `${ip}, 172.22.0.9`).set('X-Real-IP', '172.22.0.2')
    assert.equal(res.get('X-Nucleus-Viewer-Ip'), ip)
    return res.body.map((p) => p.name).sort()
  }
  assert.deepEqual(await seenFrom('100.64.0.2'), ['Everyone'])
  assert.deepEqual(await seenFrom('100.64.0.1'), ['Everyone', 'Family only'])
})
