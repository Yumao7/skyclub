import { saved, save } from './ui'
import { create, update, view } from './community'
export let data = view(create(), 'local')
export let online = false
async function request(op, input) {
  const res = await fetch('./api/community', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Skyclub': '1' },
    body: JSON.stringify({ op, input }),
    signal: AbortSignal.timeout(7000),
  })
  if (!res.headers.get('content-type')?.includes('application/json')) throw Error('未连接社团服务')
  const json = await res.json()
  if (res.status === 401) {
    data = view(create(), 'guest')
  }
  if (!res.ok) throw Error(json.error || '操作失败')
  return json
}
export const ready = (async () => {
  if (location.protocol === 'file:' || globalThis.skyMedia) return
  try {
    data = await request('read', {})
    online = true
    save('shared', true)
  } catch {
    online = saved('shared', false)
  }
})()
let demo = false
let serial = Promise.resolve()
export function sync(op = 'read', input = {}) {
  const run = async () => {
    await ready
    if (online) {
      data = await request(op, input)
      return data
    }
    if (op === 'login' || op === 'register') throw Error('未连接社团服务')
    if (op === 'demo' || op === 'logout') {
      demo = op === 'demo'
      op = 'read'
    }
    if (!demo && op !== 'read') throw Error('请先登录')
    const db = saved('community', create())
    data = { ...update(db, demo ? 'local' : 'guest', op, input), account: demo ? 'demo' : null }
    if (!save('community', db) && op !== 'read') throw Error('浏览器没有可用的存储空间')
    return data
  }
  serial = serial.then(run, run)
  return serial
}
