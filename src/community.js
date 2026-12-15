import { validDecor } from './profile-decor.js'
// The same validation and expiry rules run on the server and in static previews.
export const sampleProjects = [
  [
    'piece3',
    '比赛',
    '校园未来影像大赛',
    ['分镜设计', '后期剪辑'],
    17,
    [1, 5, 7],
    '十年后的校园会是什么样子？我们想用熟悉的教学楼、连廊和中庭拍一支 90 秒短片。实拍素材和故事大纲已经准备好了，接下来需要两位伙伴，一位把大纲画成分镜，一位负责节奏和剪辑。',
  ],
  [
    'piece4',
    '任务',
    '校庆舞台视觉设计',
    ['动态设计', '三维动画'],
    22,
    [2, 4],
    '为校庆舞台制作随音乐起伏的动态背景。一起确定三段音乐的主色，制作循环动画，并在彩排前检查投影。',
  ],
  [
    'piece0',
    '比赛',
    'AI 短片赛《下一站》',
    ['编剧', '声音设计'],
    30,
    [3, 6, 8],
    '以毕业前的最后一趟列车为主题，制作三分钟短片。我们已经有一组概念画，正在找一起完善对白、制作环境音的同学。',
  ],
].map(([cover, type, title, roles, day, team, description], i) => ({
  id: 'demo' + i,
  cover,
  type,
  title,
  roles,
  team,
  description,
  limit: 2,
  due: Date.parse('2026-12-' + day + 'T23:59:00+08:00'),
  end: '2026-12-31',
  created: Date.parse('2026-12-10T00:00:00+08:00'),
  sample: true,
}))
export const agenda = [
  ['19', '周六', 'AI 影像创作工作坊', '14:00 – 16:30', '工作坊', 'tan', '创意工坊 · 203 教室', 24],
  ['23', '周三', '从草图到三维场景', '19:00 – 21:00', '课程', '', '数字设计实验室', 16],
  ['27', '周日', '冬季短片放映会', '18:30 – 20:00', '放映', 'purple', '多媒体报告厅', 20],
]
export const cutoff = (i) => Date.parse('2026-12-' + (Number(agenda[i]?.[0]) - 1) + 'T18:00:00+08:00')
export const create = () => ({ users: {}, projects: [], joins: [], signups: [[], [], []] })
const check = (ok, message) => {
  if (!ok) throw Error(message)
}
const text = (s, n) => {
  check(typeof s === 'string' && s.trim() && s.trim().length <= n, '内容为空或超过字数限制')
  return s.trim()
}
function archive(db, p, now) {
  // Keep only the title and role in each member's own history, never contacts.
  db.history ??= {}
  function record(user, task) {
    const records = (db.history[user] ??= [])
    records.unshift({ title: p.title, cover: p.cover, date: now, task })
  }
  record(p.owner, '发起人')
  for (const j of db.joins) if (j.id === p.id && j.accepted) record(j.user, j.role)
}
function removeExpired(db, now) {
  for (const p of db.projects) if (p.due <= now) archive(db, p, p.due)
  db.projects = db.projects.filter((p) => p.due > now)
  const ids = new Set([...db.projects, ...sampleProjects].filter((p) => p.due > now).map((p) => p.id))
  db.joins = db.joins.filter((j) => ids.has(j.id))
}
const card = (db, u) => db.users[u] || { name: '林一禾', role: '视觉设计组　/　插画与动态影像', avatar: 0 }
export function update(db, uid, op, input = {}, now = Date.now()) {
  removeExpired(db, now)
  const { id } = input
  const project = [...db.projects, ...sampleProjects].find((p) => p.id === id && p.due > now)
  const owned = project?.owner === uid
  const approved = db.joins.filter((j) => j.id === id && j.accepted)
  const self = db.joins.find((j) => j.id === id && j.user === uid)
  switch (op) {
    case 'decorate':
      check(validDecor(input.style), '请选择最多两件不同的小岛装饰')
      db.decor ??= {}
      db.decor[uid] = input.style
      break
    case 'profile':
      check(Number.isInteger(input.avatar) && input.avatar >= 0 && input.avatar < 9, '请选择头像')
      db.users[uid] = { name: text(input.name, 16), role: text(input.role, 32), avatar: input.avatar }
      break
    case 'post': {
      const { cover, limit, due, end, type } = input
      check(['任务', '比赛'].includes(type), '请选择项目类型')
      check(
        /^(piece[0-5]|art[0-3]|event[0-3]|ray)$/.test(String(cover)) && typeof cover === 'string',
        '请选择封面',
      )
      check(Number.isInteger(limit) && limit > 0 && limit <= 30, '人数需为 1 至 30 人')
      check(Number.isFinite(due) && due > now, '招募截止时间必须晚于现在')
      check(
        /^\d{4}-\d\d-\d\d$/.test(end) && Date.parse(end + 'T23:59:59+08:00') >= due,
        '交付日期不能早于招募截止日期',
      )
      const roles = [
        ...new Set(
          text(input.roles, 60)
            .split(/[，、,\/]+/)
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      ]
      check(
        roles.length > 0 && roles.length <= 5 && roles.every((r) => r.length <= 12),
        '请填写 1 至 5 个角色，每个不超过 12 字',
      )
      const title = text(input.title, 35),
        description = text(input.description, 600)
      check(db.projects.filter((p) => p.owner === uid).length < 20, '最多同时发布 20 条招募')
      db.projects.unshift({
        id: crypto.randomUUID(),
        owner: uid,
        title,
        description,
        roles,
        type,
        due,
        end,
        limit,
        cover,
        team: [],
        created: now,
      })
      break
    }
    case 'withdraw':
      check(owned, '项目已结束或无权操作')
      archive(db, project, now)
      db.projects = db.projects.filter((p) => p.id !== id)
      db.joins = db.joins.filter((j) => j.id !== id)
      break
    case 'join':
      check(project && !owned, '项目已结束或由你本人发起')
      check(!self, '请勿重复申请')
      check(approved.length < project.limit, '队伍已满')
      check(project.roles.includes(input.role), '请选择招募角色')
      db.joins.push({
        id,
        user: uid,
        ref: crypto.randomUUID(),
        role: input.role,
        contact: project.sample ? '' : text(input.contact, 80),
        accepted: !!project.sample,
      })
      break
    case 'cancel':
      check(self, '申请已失效')
      db.joins = db.joins.filter((j) => j !== self)
      break
    case 'accept':
    case 'decline': {
      const app = db.joins.find((j) => j.id === id && j.ref === input.ref)
      check(owned && app && !app.accepted, '申请已失效')
      if (op === 'decline') db.joins = db.joins.filter((j) => j !== app)
      else {
        check(approved.length < project.limit, '队伍已满')
        app.accepted = true
      }
      break
    }
    case 'signup': {
      const list = db.signups[id]
      check(Number.isInteger(id) && list && now < cutoff(id), '报名已截止')
      if (list.includes(uid)) list.splice(list.indexOf(uid), 1)
      else {
        check(list.length + agenda[id][7] < 30, '报名已满')
        list.push(uid)
      }
      break
    }
    case 'read':
      break
    default:
      throw Error('未知操作')
  }
  return view(db, uid, now)
}
export function view(db, uid, now = Date.now()) {
  const projects = [...db.projects, ...sampleProjects]
    .filter((p) => p.due > now)
    .map(({ owner, ...p }) => {
      const apps = db.joins.filter((j) => j.id === p.id),
        mine = apps.find((j) => j.user === uid)
      return {
        ...p,
        owned: owner === uid,
        creator: owner ? card(db, owner) : null,
        joined: mine ? (mine.accepted ? '已加入' : '申请中') : '',
        myRole: mine?.role,
        participants: apps.filter((j) => j.accepted).map((j) => ({ ...card(db, j.user), task: j.role })),
        requests: owner === uid ? apps.map(({ user, ...j }) => ({ ...j, member: card(db, user) })) : [],
      }
    })
  const events = db.signups.map((list, i) => ({
    joined: list.includes(uid),
    total: agenda[i][7] + list.length,
  }))
  return {
    projects,
    events,
    decor: db.decor?.[uid] ?? 0,
    me: card(db, uid),
    history: db.history?.[uid] || [],
  }
}
