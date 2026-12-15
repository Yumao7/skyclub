import {
  esc,
  btn,
  route,
  jump,
  media,
  face,
  people,
  ic,
  author,
  line,
  badge,
  tabs,
  sample,
  frame,
  cover,
  empty,
  dialog,
  popup,
  toast,
  st,
  actions,
} from './ui'
import { data, sync, online } from './store'

import { tiles, works } from './gallery'
import { agenda } from './community'
const historyRows = [
  ['piece5', '山河有声 · 水墨动画', '分镜设计', '12 月 12 日', '进行中', 'green', '—'],
  ['ray', '风的信使', '主创', '12 月 06 日', '已展出', '', '+120'],
  ['art0', '云海来客 · 海报联创', '插画设计', '11 月 15 日', '已完成', 'grey', '+80'],
  ['art3', '光的形状 · 交互装置', '材质设计', '10 月 28 日', '已完成', 'grey', '+100'],
]
const ranklist = [
  [1, '1,560'],
  [3, '1,420'],
  [0, '1,280'],
  [5, '1,190'],
  [2, '1,030'],
  [7, '980'],
]

const record = (im, title, task, date, status, color, points, k) => {
  const body = `<div class="row">${media(im + '.webp')}<span>${esc(title)}</span></div><span>${esc(task)}</span><span>${esc(date)}</span>${badge(status, color)}<strong>${points}</strong>`
  return k ? route(k, body, 'log') : '<div class="log">' + body + '</div>'
}
const tableHeader = `<div class="log log-head"><span>项目名称</span><span>我的角色</span><span>更新日期</span><span>状态</span><span>积分</span></div>`
function content(list) {
  if (st.tab === 1) return tiles(works.filter((w) => w[2] === 0))
  if (st.tab === 2)
    return (
      tableHeader +
      historyRows
        .slice(1)
        .map((r) => record(...r, 'art/' + r[0]))
        .join('') +
      '<p class="tiny balance">此前累计 980 分 · 本学期共 1,280 分（示例）</p>'
    )
  if (st.tab === 3)
    return (
      data.events
        .map((e, i) =>
          e.joined
            ? route(
                'story/' + i,
                agenda[i][2] + ' · 12 月 ' + agenda[i][0] + ' 日 ' + ic('right'),
                'registered',
              )
            : '',
        )
        .join('') || empty('暂时没有活动报名记录')
    )
  const mine = list.map((p) =>
    record(
      p.cover,
      p.title,
      p.owned ? '发起人' : p.myRole,
      new Date(p.created).toLocaleDateString('zh-CN', {
        month: 'long',
        day: 'numeric',
        timeZone: 'Asia/Shanghai',
      }),
      p.owned ? (p.requests.some((a) => !a.accepted) ? '待审核' : '招募中') : p.joined,
      'green',
      '—',
      'group/' + p.id,
    ),
  )
  const archived = data.history.map((p) =>
    record(
      p.cover,
      p.title,
      p.task,
      new Date(p.date).toLocaleDateString('zh-CN', {
        month: 'long',
        day: 'numeric',
        timeZone: 'Asia/Shanghai',
      }),
      '已结束',
      'grey',
      '—',
    ),
  )
  return (
    tableHeader +
    mine.join('') +
    archived.join('') +
    (!mine.length && !archived.length ? empty('尚无项目记录，去项目广场找找队友吧') : '')
  )
}
export function profile() {
  const { me } = data,
    list = data.projects.filter((p) => (p.owned || p.joined) && p.due > Date.now())
  const stats = [
    ['本学期积分', '1,280'],
    ['社团排名', '03'],
    [
      '参与项目',
      String(data.history.length + list.filter((p) => p.owned || p.joined === '已加入').length).padStart(
        2,
        '0',
      ),
    ],
    ['已报名活动', String(data.events.filter((e) => e.joined).length).padStart(2, '0')],
  ]
  return (
    cover(
      'ship',
      `<div class="row person">${face(me.avatar)}<div><div class="row name"><h1>${esc(me.name)}</h1>${sample(online ? '积分和排名为示例' : '本机身份 · 积分示例')}</div><p>${esc(me.role)}</p>${btn('editProfile', ic('pen', 15) + '编辑资料', 'link')}${btn('decorations', '装饰小岛', 'link exit-account')}${btn('logout', '退出登录', 'link exit-account')}</div></div>
 <div class="row totals">${stats.map(([k, v], i) => `<div><span>${k}</span><strong>${i === 1 ? '<i>#</i>' : ''}${v}</strong></div>`).join('')}</div>`,
      'member',
    ) +
    frame(`<div class="megrid"><div><div class="line membernav">${tabs(['项目记录', '我的作品（示例）', '积分明细', '我的报名'], st.tab)}${route('projects', '去项目广场' + ic('right', 17), 'link')}</div>
 ${content(list)}</div>
 <aside class="rank">${line(ic('reward', 24) + '社团积分榜', '<span class="link">本学期 · 示例</span>')}<div>${ranklist.map(([u, total], i) => `<div class="rankrow ${u === 0 ? 'self' : ''}"><span>${String(i + 1).padStart(2, '0')}</span>${u === 0 ? '<span class="author">' + face(me.avatar) + esc(me.name) + '</span><small>我</small>' : author(u)}<b>${total}</b></div>`).join('')}</div></aside>
 </div>`)
  )
}
actions.editProfile = () => {
  const { me } = data
  popup(
    '编辑资料',
    `<form id="edit"><p>请选择头像，并填写项目队友能看到的昵称和创作方向。</p>
 <div class="avatars">${people.map((n, i) => `<label><input type="radio" name="avatar" aria-label="头像 ${i + 1}" value="${i}" ${i === me.avatar ? 'checked' : ''}>${face(i)}</label>`).join('')}</div>
 <label>昵称<input class="box" name="name" maxlength="16" required value="${esc(me.name)}"></label>
 <label>创作方向<input class="box" name="role" maxlength="32" required value="${esc(me.role)}"></label>
 <p class="formError"></p><button class="btn">保存资料</button></form>`,
  )
}
actions.decorations = () => {
  const names = ['松下长椅', '星灯帐篷', '观星望远镜']
  popup(
    '装饰我的小岛',
    '<p>更换首页左边近岛的布置。选择会保存在你的' +
      (online ? '账号中' : '本机浏览器中') +
      '，仅自己可见。</p><div class="decorations">' +
      names
        .map((name, i) =>
          btn(
            'decorate:' + i,
            ic(['home', 'spark', 'moon'][i], 20) + name + (i === data.decor ? '　已选' : ''),
            i === data.decor ? 'btn' : 'btn outline',
          ),
        )
        .join('') +
      '</div>',
  )
}
actions.decorate = async (i) => {
  await sync('decorate', { style: +i })
  dialog().close()
  jump('home')
  toast('已更新左侧小岛的布置')
}
export async function edit(d) {
  await sync('profile', { ...d, avatar: +d.avatar })
  dialog().close()
  st.refresh()
  toast('资料已保存')
}
