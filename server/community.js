import { DatabaseSync } from 'node:sqlite'
import { accounts } from './accounts.js'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { create, update } from '../src/community.js'

// Small club deployment. The database stays outside public/ and the Vite root.
export function community(directory = resolve(process.cwd(), '../.skyclub-data')) {
  mkdirSync(directory, { recursive: true })
  const db = new DatabaseSync(resolve(directory, 'club.sqlite'))
  db.exec(
    'PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS club(id INTEGER PRIMARY KEY, data TEXT NOT NULL)',
  )
  const auth = accounts(db)
  const read = db.prepare('SELECT data FROM club WHERE id=1')
  const save = db.prepare('INSERT OR REPLACE INTO club(id,data) VALUES(1,?)')
  function transaction(op, user, data) {
    db.exec('BEGIN IMMEDIATE')
    try {
      const raw = read.get()?.data,
        store = raw ? JSON.parse(raw) : create()
      const result = update(store, user, op, data)
      const next = JSON.stringify(store)
      if (next !== raw) save.run(next)
      db.exec('COMMIT')
      return result
    } catch (e) {
      db.exec('ROLLBACK')
      throw e
    }
  }
  const timer = setInterval(() => transaction('read', 'cleanup', {}), 60000)
  timer.unref()
  return async function api(req, res, next) {
    if (req.url.split('?')[0] !== '/api/community') return next()
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    try {
      if (
        req.method !== 'POST' ||
        req.headers['x-skyclub'] !== '1' ||
        (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)
      )
        throw Error('请求无效')
      let body = ''
      req.setEncoding('utf8')
      for await (const part of req) {
        body += part
        if (body.length > 12000) throw Error('请求过长')
      }
      const { op, input = {} } = JSON.parse(body)
      if (!input || typeof input !== 'object') throw Error('请求无效')
      const member = await auth(req, res, op, input)
      const action = op === 'register' ? 'profile' : ['login', 'logout'].includes(op) ? 'read' : op
      if (!member && action !== 'read') {
        res.statusCode = 401
        return res.end(JSON.stringify({ error: '请先登录' }))
      }
      const args = op === 'register' ? { name: input.name, avatar: 0, role: '社团成员' } : input
      const result = transaction(action, member?.uid ?? 'guest', args)
      res.end(JSON.stringify({ ...result, account: member?.login ?? null }))
    } catch (e) {
      res.statusCode = 400
      res.end(JSON.stringify({ error: e.code || e instanceof SyntaxError ? '服务暂时不可用' : e.message }))
    }
  }
}
