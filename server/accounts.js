import { randomBytes, timingSafeEqual, createHash, scrypt } from 'node:crypto'
import { promisify } from 'node:util'
const kdf = promisify(scrypt)
const digest = (token) => createHash('sha256').update(token).digest('hex')
const lifetime = 24 * 60 * 60
export function accounts(db) {
  db.exec(`
   CREATE TABLE IF NOT EXISTS members(uid TEXT PRIMARY KEY, login TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, verifier BLOB NOT NULL);
   CREATE TABLE IF NOT EXISTS sessions(signature TEXT PRIMARY KEY,uid TEXT NOT NULL,expires INTEGER NOT NULL);
   CREATE INDEX IF NOT EXISTS session_expiry ON sessions(expires);
  `)
  const current = db.prepare(
    'SELECT members.uid,login FROM sessions JOIN members USING(uid) WHERE signature=? AND expires>?',
  )
  const remove = db.prepare('DELETE FROM sessions WHERE signature=?')
  const find = db.prepare('SELECT * FROM members WHERE login=?')
  const rates = new Map()
  let processing = 0
  const clean = () => {
    db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now())
    for (const [ip, rate] of rates) if (rate.until < Date.now()) rates.delete(ip)
  }
  clean()
  setInterval(clean, 60000).unref()
  return async function auth(req, res, op, input) {
    const token = req.headers.cookie?.match(/(?:^|; *)sky_session=([a-f0-9]{64})(?:;|$)/)?.[1] || ''
    const signature = digest(token)
    function cookie(value, seconds) {
      res.setHeader(
        'Set-Cookie',
        `sky_session=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${seconds}${req.socket.encrypted ? '; Secure' : ''}`,
      )
    }
    if (op === 'logout') {
      remove.run(signature)
      cookie('', 0)
      return null
    }
    if (op !== 'login' && op !== 'register') return current.get(signature, Date.now()) ?? null
    const ip = req.socket.remoteAddress
    let rate = rates.get(ip)
    if (!rate || rate.until < Date.now()) rates.set(ip, (rate = { until: Date.now() + 60000, count: 0 }))
    if (++rate.count > 16 || processing >= 5) throw Error('请求较多，请稍后重试')
    const login = typeof input.login === 'string' ? input.login.trim().toLowerCase() : ''
    const pass = input.password
    if (!/^[a-z0-9_-]{3,24}$/.test(login)) throw Error('账号需为 3 至 24 位英文、数字、下划线或短横线')
    if (typeof pass !== 'string' || pass.length < 8 || pass.length > 96)
      throw Error('请填写 8 至 96 位的测试密码')
    const register = op === 'register'
    if (register && (typeof input.name !== 'string' || !input.name.trim() || input.name.trim().length > 16))
      throw Error('请填写 1 至 16 字的昵称')
    const existing = find.get(login)
    const salt = existing?.salt ?? randomBytes(16).toString('hex')
    let result
    processing++
    try {
      result = await kdf(pass, salt, 64, { N: 32768, r: 8, p: 2, maxmem: 64 * 1024 * 1024 })
    } finally {
      processing--
    }
    let uid = existing?.uid
    if (register) {
      if (find.get(login)) throw Error('账号已被使用，请更换账号或直接登录')
      uid = randomBytes(24).toString('hex')
      db.prepare('INSERT INTO members VALUES(?,?,?,?)').run(uid, login, salt, result)
    } else if (!existing || !timingSafeEqual(existing.verifier, result)) throw Error('账号或密码不正确')
    const next = randomBytes(32).toString('hex')
    remove.run(signature)
    db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(next), uid, Date.now() + 1000 * lifetime)
    cookie(next, lifetime)
    return { uid, login }
  }
}
