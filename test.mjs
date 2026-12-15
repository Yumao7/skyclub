import test from 'node:test'
import assert from 'node:assert/strict'
import { create, update, view, cutoff } from './src/community.js'
const t = Date.parse('2026-12-14T10:00:00+08:00')
const post = {
  title: '校园影像',
  description: '招募伙伴',
  cover: 'ray',
  roles: '分镜、剪辑',
  limit: 1,
  due: t + 3000,
  end: '2026-12-19',
  type: '任务',
}
test('申请、权限、人数和自动下架', () => {
  const db = create()
  const { id } = update(db, 'owner', 'post', post, t).projects[0]
  const app = { id, role: '分镜', contact: 'Private' }
  update(db, 'candidate', 'join', app, t)
  assert.throws(() => update(db, 'candidate', 'join', app, t))
  const ref = view(db, 'owner', t).projects[0].requests[0].ref
  assert.equal(view(db, 'stranger', t).projects[0].requests.length, 0)
  assert.ok(!JSON.stringify(view(db, 'stranger', t)).includes('Private'))
  assert.throws(() => update(db, 'stranger', 'accept', { id, ref }, t))
  assert.throws(() => update(db, 'candidate', 'withdraw', { id }, t))
  update(db, 'owner', 'accept', { id, ref }, t)
  assert.equal(view(db, 'candidate', t).projects[0].joined, '已加入')
  assert.throws(() => update(db, 'stranger', 'join', app, t))
  const result = update(db, 'owner', 'read', {}, t + 3000)
  assert.equal(
    result.projects.some((p) => p.id === id),
    false,
  )
  assert.equal(db.joins.length, 0)
  assert.equal(db.projects.length, 0)
  assert.equal(result.history[0].task, '发起人')
  assert.equal(view(db, 'candidate', t + 3000).history[0].task, '分镜')
  assert.equal(view(db, 'stranger', t + 3000).history.length, 0)
  assert.ok(!JSON.stringify(db).includes('Private'))
})
test('拒绝过期招募、交付日期错误、截止后报名', () => {
  const db = create()
  assert.throws(() => update(db, 'u', 'post', { ...post, due: t }, t))
  assert.throws(() => update(db, 'u', 'post', { ...post, end: '2026-12-13' }, t))
  assert.equal(update(db, 'u', 'signup', { id: 0 }, t).events[0].total, 25)
  assert.equal(update(db, 'u', 'signup', { id: 0 }, t).events[0].total, 24)
  assert.throws(() => update(db, 'u', 'signup', { id: 0 }, cutoff(0)))
})

test('个人布置按成员保存，限制可选模型', () => {
  const db = create()
  update(db, 'A', 'decorate', { style: 1 }, t)
  assert.equal(view(db, 'A', t).decor, 1)
  assert.equal(view(db, 'B', t).decor, 0)
  for (const style of [[], [7], [7, 0], [0, 7]]) {
    assert.deepEqual(update(db, 'B', 'decorate', { style }, t).decor, style)
  }
  for (const style of [8, -1, [2, 2], [0, 1, 2], [8], [null], ['1'], null]) {
    assert.throws(() => update(db, 'B', 'decorate', { style }, t))
  }
  assert.throws(() => update(db, 'B', 'decorate', { style: '1' }, t))
})

test('测试账号、独立会话和退出登录', async () => {
  const { DatabaseSync } = await import('node:sqlite')
  const { accounts } = await import('./server/accounts.js')
  const db = new DatabaseSync(':memory:')
  const auth = accounts(db)
  const req = { headers: {}, socket: { remoteAddress: '127.0.0.1' } }
  const res = {
    setHeader(name, value) {
      req.headers.cookie = value.split(';')[0]
    },
  }
  const input = { name: '测试成员', login: 'preview_1', password: crypto.randomUUID() }
  assert.equal(await auth(req, res, 'read', {}), null)
  const member = await auth(req, res, 'register', input)
  const firstCookie = req.headers.cookie
  assert.equal((await auth(req, res, 'read', {})).uid, member.uid)
  assert.ok(!JSON.stringify(member).includes(input.password))
  const other = { ...req, headers: {} }
  await assert.rejects(auth(other, res, 'login', { ...input, password: 'invalid-test' }))
  assert.equal((await auth(other, { setHeader() {} }, 'login', input)).uid, member.uid)
  await auth(req, res, 'logout', {})
  req.headers.cookie = firstCookie
  assert.equal(await auth(req, res, 'read', {}), null)
})

test('原地继续飞行，清除或拒绝无效记录', async (t) => {
  const { readFlight, rememberFlight } = await import('./src/sky/position.js')
  const snapshot = {
    xyz: [8.5, 17, -3],
    angle: 0.1,
    yaw: 0.28,
    tilt: 0.13,
    dist: 27,
    aspect: 1.77,
    dock: 0,
    airTime: 8,
    windTime: 12,
    passage: 0.4,
  }
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  let item = null
  Object.defineProperty(globalThis, 'sessionStorage', {
    value: { getItem: () => item, setItem: (k, v) => (item = v), removeItem: () => (item = null) },
    configurable: true,
  })
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'sessionStorage', descriptor)
    else delete globalThis.sessionStorage
  })
  for (const dock of [0, 6, null]) {
    rememberFlight({ ...snapshot, dock })
    assert.deepEqual(readFlight(7), { ...snapshot, dock })
  }
  rememberFlight(null)
  assert.equal(readFlight(7), undefined)
  for (const bad of [{ dock: 7 }, { xyz: [3, 4] }, { tilt: 3 }, { dist: NaN }, { aspect: 0 }]) {
    rememberFlight({ ...snapshot, ...bad })
    assert.equal(readFlight(7), undefined)
  }
  item = 'not json'
  assert.equal(readFlight(7), undefined)
})
test('昼夜、天气和季节独立组合，支持渐变和减少动态', async () => {
  const { createClimate } = await import('./src/sky/climate.js')
  const { Scene, Vector4 } = await import('three')
  const sky = { climate: new Vector4() },
    scene = new Scene()
  const state = { weather: 'clear', season: 'green', night: false, still: false }
  const effect = createClimate(scene, sky, state)
  state.night = true
  state.weather = 'rain'
  effect.choose()
  effect.tick(0.1, 720)
  assert.ok(effect.night > 0 && effect.night < 1 && sky.climate.x > 0 && sky.climate.x < 1)
  state.still = true
  for (const night of [false, true])
    for (const weather of ['clear', 'rain', 'snow'])
      for (const season of ['green', 'autumn', 'winter']) {
        Object.assign(state, { night, weather, season })
        effect.choose()
        effect.tick(0.1, 720)
        assert.equal(effect.night, +night)
        assert.deepEqual(sky.climate.toArray(), [
          +(weather === 'rain'),
          +(weather === 'snow'),
          +(season === 'autumn'),
          +(season === 'winter'),
        ])
        assert.equal(scene.children[0].visible, weather !== 'clear' || season === 'autumn')
      }
})

test('胶囊光带经过直边、圆角和起点时保持连贯', async () => {
  const { edgeAngle } = await import('./src/pin-light.js')
  const turn = 2 * Math.PI
  for (const [w, h] of [
    [87, 28],
    [123.5, 35],
    [218, 49],
  ]) {
    const half = w - h + (Math.PI * h) / 2
    const angle = (p) => edgeAngle(p, w, h)
    assert.ok(Math.abs(angle((w - h) / (4 * half)) + Math.PI / 2) < 1e-9)
    assert.ok(Math.abs(angle((w - h + (Math.PI * h) / 4) / (2 * half))) < 1e-9)
    let total = 0
    for (let i = 0; i < 512; i++) {
      const p = i / 512 - 0.25
      const step = (angle(p + 1 / 512) - angle(p) + turn) % turn
      assert.ok(step > 0 && step < 0.06)
      total += step
    }
    assert.ok(Math.abs(total - turn) < 1e-9)
  }
})

test('个人岛全部 56 种双件顺序的实际模型外框不相交', async () => {
  const { Group, Box3 } = await import('three')
  const { retreat } = await import('./src/sky/retreat.js')
  const { decorNames } = await import('./src/profile-decor.js')
  const root = new Group()
  retreat(root, { edge: () => 10, height: () => 0 })
  const { decorate, decorSlots } = root.userData
  assert.equal(decorSlots.length, decorNames.length)
  const visible = () => decorSlots.filter(slot => slot.visible)
  decorate([])
  assert.equal(visible().length, 0)
  for (const first of decorNames.keys()) {
    decorate(first)
    assert.deepEqual(visible(), [decorSlots[first]])
    for (const second of decorNames.keys()) {
      if (first === second) continue
      decorate([first, second])
      assert.equal(visible().length, 2)
      const [left, right] = [first, second].map(id => new Box3().setFromObject(decorSlots[id], true))
      assert.ok(left.max.x < right.min.x && left.max.z < right.min.z, decorNames[first] + ' / ' + decorNames[second])
    }
  }
})
