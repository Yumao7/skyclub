import {
  $,
  esc,
  saved,
  save,
  btn,
  route,
  media,
  face,
  people,
  ic,
  author,
  action,
  line,
  kicker,
  badge,
  attend,
  sample,
  tool,
  frame,
  cover,
  tag,
  crumb,
  paragraph,
  photo,
  filters,
  empty,
  dialog,
  popup,
  toast,
  jump,
  st,
  actions,
  flag,
} from './ui'
import { data, sync, online } from './store'

import { ideaDraft } from './ideas'
import { pair } from './gallery'
const zone = 'Asia/Shanghai'
const stamp = (n) => new Date(n).toLocaleString('sv-SE', { timeZone: zone }).replace(' ', 'T')
const short = (n) =>
  new Date(n).toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', timeZone: zone })
const dateTime = (n) => short(n) + '<time>' + stamp(n).slice(11, 16) + '</time>'
const valid = (p) => p.due > Date.now()
const find = () => data.projects.find((p) => p.id === st.key && valid(p))
const photos = (p) => [...(p.creator ? [p.creator.avatar] : p.team), ...p.participants.map((m) => m.avatar)]
const remaining = (p) => Math.max(0, Math.floor((p.due - Date.now()) / 86400000))
const countdown = (p) =>
  remaining(p)
    ? '剩 ' + remaining(p) + ' 天'
    : p.due - Date.now() > 3600000
      ? '剩 ' + Math.floor((p.due - Date.now()) / 3600000) + ' 小时'
      : '不足 1 小时'
const status = (p) =>
  p.owned ? '我发布的' : p.joined || (p.participants.length >= p.limit ? '已满员' : '查看招募')
export function projectCard(p, i, preview = false) {
  const roster = photos(p),
    soon = p.due && remaining(p) <= 3
  return `<article class="team">
 ${preview ? '<div class="photo">' + media(p.cover + '.webp') + '</div>' : route('group/' + p.id, media(p.cover + '.webp') + '<span class="kind">' + p.type + (p.sample ? ' · 示例' : '') + '</span>', 'photo')}
 <div class="teamInfo"><div class="line"><h3>${esc(p.title)}</h3>${preview ? '' : btn('fav:project' + p.id, ic('bookmark', 20), flag('project' + p.id) ? 'marked' : '', '收藏项目')}</div>
 <div class="row roles">招募 ${p.roles.map((r) => badge(esc(r), 'grey')).join('')}</div>
 <div class="row deadline ${soon ? 'soon' : ''}">${ic('clock', 17)}${p.due ? short(p.due) + '截止' : '截止日期待填写'} ${soon ? '<span>' + countdown(p) + '</span>' : ''}</div>
 <div class="line count">${attend(roster.slice(0, 4), roster.length + ' / ' + (roster.length - p.participants.length + p.limit) + ' 人')}${preview ? '<span class="btn small outline">查看招募 →</span>' : action('group/' + p.id, status(p), 'right', 'small ' + (i ? 'outline' : ''))}</div></div></article>`
}
export function projects() {
  const qs = st.q.toLowerCase().trim()
  const list = data.projects.filter(
    (p) =>
      valid(p) &&
      (!st.tab ||
        (st.tab === 1 && p.type === '比赛') ||
        (st.tab === 2 && p.type === '任务') ||
        (st.tab === 3 && flag('project' + p.id))) &&
      (p.title + p.roles.join(' ')).toLowerCase().includes(qs),
  )
  list.sort((a, b) => (st.sort ? b.created - a.created : a.due - b.due))
  return (
    cover(
      'sail',
      `${kicker(online ? '社团组队' : '社团组队　/　仅本机演示')}<h1>项目广场</h1><p>发现比赛和创作任务，找到一起把作品做完的队友。</p><div class="btns">${route('post', ic('plus', 19, 2) + '发布项目', 'btn')}${route('profile', '我的项目' + ic('right', 17), 'btn outline')}</div>`,
      'port',
    ) +
    frame(
      filters(
        ['全部招募', '比赛组队', '创作任务', '我的收藏'],
        '搜索项目或招募角色',
        ['截止时间最近', '最新发布'],
        st,
      ) +
        '<div class="teams">' +
        (list.map((p, i) => projectCard(p, i)).join('') ||
          empty(st.q || st.tab ? '没有符合条件的招募' : '暂时没有招募，欢迎发布项目')) +
        '</div>',
    )
  )
}
const member = (m, role) =>
  `<div class="line memberline"><span class="author">${face(m.avatar)}${esc(m.name)}</span><span>${esc(role)}</span></div>`
export function group() {
  const p = find(),
    back = crumb('projects', '项目广场', p?.sample ? '示例项目' : '')
  if (!p) return frame(back + empty('该项目已下架，或招募时间已结束。') + action('projects', '返回项目广场'))
  const creator = p.creator || { name: people[p.team[0]], avatar: p.team[0] }
  const full = p.participants.length >= p.limit
  const choose = p.roles
    .map(
      (r, i) =>
        `<label><input type="radio" name="role" value="${esc(r)}" ${i === 0 ? 'checked' : ''}><span>${esc(r)}</span></label>`,
    )
    .join('')
  const apply = !data.account
    ? btn('login:stay', '登录后申请加入', 'btn')
    : p.owned
      ? btn('withdraw', '结束招募', 'btn outline')
      : p.joined
        ? btn('cancel', p.joined === '已加入' ? '退出队伍' : '撤回申请', 'btn outline')
        : full
          ? '<p>名额已满</p>'
          : `<form id="join">${pair('group', '选择申请的角色', '<div class="row choice">' + choose + '</div>')}${p.sample ? '' : `<label class="contact">联系方式（仅发起人可见）<input class="box" name="contact" placeholder="局域网测试请填写示例联系方式" maxlength="80" required></label>`}<button class="btn">${p.sample ? '模拟加入' : '申请加入'} ${ic('right', 18)}</button></form>`
  const requests = p.requests
    .map(
      (j) =>
        `<div class="applicant">${member(j.member, j.role)}<p>${esc(j.contact)}</p>${j.accepted ? badge('已加入', 'green') : '<div class="btns">' + btn('review:accept:' + j.ref, '通过', 'btn small') + btn('review:decline:' + j.ref, '婉拒', 'btn small outline') + '</div>'}</div>`,
    )
    .join('')
  return frame(`${back}<div class="detailgrid"><div><div class="row flags">${badge(p.type === '比赛' ? '比赛组队' : '创作任务')}${badge(p.joined || (full ? '已满员' : '招募中'), 'green')}</div><h1>${esc(p.title)}</h1>
 <div class="row detintro"><span class="author">${face(creator.avatar)}${esc(creator.name)}</span><span>发起于 ${short(p.created)}</span>${tag(esc(p.end) + ' 交付', 'calendar')}</div>
 <div class="leadimage">${media(p.cover + '.webp')}</div>
 <div class="intro">${paragraph('招募说明', esc(p.description))}</div>${p.owned ? '<div class="review">' + line('申请管理') + (requests || empty('暂时没有申请')) + '</div>' : ''}</div>
 <div><div class="actionbar"><h2>${p.owned ? '管理招募' : '加入队伍'}</h2>${pair('clock', '招募截止', dateTime(p.due) + '<em>' + countdown(p) + '</em>')}${apply}<p>截止后，招募及申请信息将从广场移除</p></div>
 <div class="schedule">${line('现有成员', '<span class="soft">' + photos(p).length + ' / ' + ((p.creator ? 1 : p.team.length) + p.limit) + ' 人</span>')}${member(creator, '发起人')}${p.team
   .slice(1)
   .map((i) => member({ avatar: i, name: people[i] }, '成员'))
   .join('')}${p.participants.map((m) => member(m, m.task)).join('')}</div></div></div>`)
}
async function manage(op, extra = {}) {
  await sync(op, { id: st.key, ...extra })
  dialog().close()
  if (op === 'withdraw') jump('projects')
  else st.refresh()
  toast(
    {
      withdraw: '项目已下架',
      accept: '队友已加入',
      decline: '申请已处理',
      cancel: '已退出招募',
      join: find()?.sample ? '已模拟加入' : '申请已发给发起人',
    }[op],
  )
}
actions.withdraw = () =>
  popup('确定结束招募？', '<p>项目和收到的申请将从广场移除。</p>' + btn('confirmEnd', '确认下架', 'btn'))
actions.confirmEnd = () => manage('withdraw')
actions.cancel = () => manage('cancel')
actions.review = (op, ref) => manage(op, { ref })
export const joinTeam = (input) => manage('join', input)

const covers = [
  'piece5',
  'piece3',
  'piece4',
  'piece0',
  'piece1',
  'piece2',
  'ray',
  'art0',
  'art1',
  'art2',
  'art3',
]
const field = (title, t) => '<label class="field"><h4>' + title + '</h4>' + t + '</label>'
const input = (name, val, extra = '') =>
  `<input class="box" required name="${name}" value="${esc(val)}" ${extra}>`
export function post() {
  const d = ideaDraft(st.key) ?? saved('draft:' + data.account, {}),
    cover = covers.includes(d.cover) ? d.cover : 'piece5'
  return frame(`${crumb('projects', '项目广场', online ? '' : '仅本机演示')}<div class="postGrid">
 <form class="form" id="publish"><h1>发布项目</h1>
 <div class="field"><h4>项目类型</h4><div class="row choice"><label><input name="type" value="比赛" type="radio" ${d.type !== '任务' ? 'checked' : ''}><span>比赛组队</span></label><label><input name="type" value="任务" type="radio" ${d.type === '任务' ? 'checked' : ''}><span>创作任务</span></label></div></div>
 ${field('项目名称', input('title', d.title, 'maxlength="35" placeholder="给招募起一个清楚的标题"'))}
 ${field('招募说明', `<textarea required name="description" maxlength="600" class="box textarea" placeholder="介绍项目目标、时间安排和分工">${esc(d.description)}</textarea>`)}
 <div class="fields">${field('招募角色', input('roles', d.roles, 'maxlength="60" placeholder="分镜设计、后期剪辑"'))}${field('招募人数', input('limit', d.limit || 2, 'type="number" min="1" max="30"'))}</div>
 <div class="fields">${field('招募截止时间（北京时间）', input('due', d.due, `type="datetime-local" min="${stamp(Date.now()).slice(0, 16)}"`))}${field('项目交付日期', input('end', d.end, `type="date" min="${stamp(Date.now()).slice(0, 10)}"`))}</div>
 <input type="hidden" name="cover" value="${cover}">
 <div class="row expiry">${ic('clock', 16)}到期后自动下架，申请联系方式随招募一起清除。</div>
 <div class="btns"><button class="btn">发布招募 ${ic('right', 18)}</button>${btn('draft', '保存草稿', 'btn outline')}</div></form>
 <aside><div class="line previewhead"><h3>广场预览</h3>${btn('cover', tool('image', '更换封面'))}</div><div id="preview"></div></aside>
 </div>`)
}
const values = () => Object.fromEntries(new FormData($('#publish')))
const parse = (d) => ({ ...d, limit: +d.limit, due: Date.parse(d.due + ':00+08:00') })
export function preview() {
  const d = parse(values())
  $('#preview').innerHTML = projectCard(
    {
      ...d,
      creator: data.me,
      participants: [],
      title: d.title.trim() || '你的项目名称',
      roles: d.roles
        .split(/[，、,\/]+/)
        .filter(Boolean)
        .slice(0, 5),
      due: d.due,
    },
    0,
    true,
  )
}
actions.cover = () =>
  popup(
    '选择封面',
    '<div class="chooseCover">' +
      covers.map((s, i) => btn('setCover:' + s, media(s + '.webp'), '', '封面 ' + (i + 1))).join('') +
      '</div>',
  )
actions.setCover = (s) => {
  $('#publish').elements.cover.value = s
  dialog().close()
  preview()
}
actions.draft = () =>
  toast(save('draft:' + data.account, values()) ? '草稿已保存在本机' : '保存失败，请检查浏览器存储')
export async function publish(d) {
  await sync('post', parse(d))
  if (!ideaDraft(st.key)) save('draft:' + data.account, {})
  jump('group/' + data.projects.find((p) => p.owned).id)
  toast(online ? '已发布到项目广场' : '仅在本机保存')
}
