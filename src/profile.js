import './profile.css'
import { openRetreat } from './profile-island.js'
import {
  esc,
  btn,
  route,
  saved, save,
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
  src,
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
// The main navigation wraps to two rows on phones. Keep the selected tab
// visible directly below it throughout the scroll transition.
let headerObserver
function measureHeader() {
  const head = document.querySelector('#head')
  const page = document.querySelector('#page')
  const measure = () => page.style.setProperty('--profile-head', head.getBoundingClientRect().height + 'px')
  measure()
  headerObserver = new ResizeObserver(measure)
  headerObserver.observe(head)
  window.addEventListener('hashchange', () => {
    headerObserver.disconnect()
    headerObserver = null
    page.style.removeProperty('--profile-head')
  }, { once: true })
}

function medal(place) {
  if (place > 3) return ''
  const label = ['金牌', '银牌', '铜牌'][place - 1]
  return `<svg class="rank-medal medal-${place}" viewBox="0 0 24 28" role="img" aria-label="${label}">
    <path fill="var(--blue)" d="M2 1h7l6 11H8zM15 1h7l-6 11H9z"/>
    <path fill="white" opacity=".65" d="M5 1h1.5l5.5 10h-1.5zM17.5 1H19l-5.5 10H12z"/>
    <circle cx="12" cy="17" r="10" fill="currentColor"/>
    <circle cx="12" cy="17" r="7.6" stroke="white" stroke-opacity=".7" fill="none"/>
    <path fill="white" d="m12 11.4 1.7 3.5 3.9.6-2.8 2.7.7 3.9-3.5-1.8-3.5 1.8.7-3.9-2.8-2.7 3.9-.6z"/>
  </svg>`
}

function profileProjects() {
  return data.projects.filter(p => (p.owned || p.joined) && p.due > Date.now())
}

export function profile() {
  if (!headerObserver) measureHeader()
  const portrait = profileFace()
  const { me } = data,
    list = profileProjects()
  const stats = [
    ['本学期积分', '1,280'],
    ['社团排名', '<i>第</i> ' + (ranklist.findIndex(([u]) => u === 0) + 1) + ' <i>名</i>'],
    ['参与项目', data.history.length + list.filter((p) => p.owned || p.joined === '已加入').length, 0],
    ['已报名活动', data.events.filter((e) => e.joined).length, 3],
  ]
  return (
    profileBanner(
      `<div class="row person"><div><div class="row name"><div class="profile-name"><div class="portrait-origin" aria-hidden="true"></div><h1>${esc(me.name)}</h1></div>${sample(online ? '积分和排名为示例' : '本机身份 · 积分示例')}</div><p>${esc(me.role)}</p>${btn('decorations', '装饰小岛', 'link exit-account')}${btn('logout', '退出登录', 'link exit-account')}</div></div>
 <div class="row totals">${stats.map(([title, value, tab]) => {
    const label = `<span>${title}</span><strong>${value}</strong>`
    return '<div>' + (tab == null ? label : btn('profileRecords:' + tab, label, 'record-shortcut')) + '</div>'
  }).join('')}</div>`,
    ) +
    `<section class="profile-sheet"><profile-avatar>` +
    `<div class="profile-portrait">${portrait}${btn('editProfile', ic('pen', 16), 'profile-pencil', '编辑资料')}</div></profile-avatar>` +
    frame(`<div class="megrid"><div><div class="line membernav">${tabs(['项目记录', '我的作品（示例）', '积分明细', '我的报名'], st.tab, 'profileTab')}${route('projects', '去项目广场' + ic('right', 17), 'link')}</div>
 <div class="record-content">${content(list)}</div></div>
 <aside class="rank">${line(ic('reward', 24) + '社团积分榜', '<span class="link">本学期 · 示例</span>')}<div>${ranklist.map(([u, total], i) => `<div class="rankrow ${u === 0 ? 'self' : ''}"><span>${medal(i + 1)}<span>${i + 1}</span></span>${u === 0 ? '<span class="author">' + portrait + esc(me.name) + '</span><small>我</small>' : author(u)}<b>${total}</b></div>`).join('')}</div></aside>
 </div>`) + '</section>'
  )
}

// Change only the record panel. Replacing the whole profile here would
// restart the scroll animation and discard focus on every tab switch.
actions.profileTab = (tab) => {
  const next = Number(tab)
  if (next === st.tab) return
  const direction = Math.sign(next - st.tab)
  const tabs = document.querySelectorAll('.profile-sheet .membernav .tabs button')
  const panel = document.querySelector('.profile-sheet .record-content')
  st.tab = next
  tabs.forEach((button, i) => {
    button.classList.toggle('selected', i === next)
    button.getAnimations().filter(a => a.id === 'profile-tab').forEach(a => a.cancel())
  })
  panel.getAnimations().forEach(a => a.cancel())
  panel.innerHTML = content(profileProjects())
  if (st.still) return
  const easing = 'cubic-bezier(.2,.75,.25,1)'
  tabs[next].animate([
    { transform: 'scale(.94)' }, { transform: 'scale(1.025)' }, { transform: 'scale(1)' }
  ], { id: 'profile-tab', duration: 260, easing })
  panel.animate([
    { opacity: 0, transform: `translateX(${direction * 14}px)` },
    { opacity: 1, transform: 'translateX(0)' }
  ], { duration: 280, easing })
}

let jumpController
actions.profileRecords = (tab) => {
  jumpController?.abort()
  actions.profileTab(tab)
  const nav = document.querySelector('.profile .membernav')
  nav.querySelector('.selected').focus({ preventScroll: true })
  const sheet = nav.closest('.profile-sheet')
  const hero = sheet.previousElementSibling
  const destination = hero.offsetHeight + parseFloat(getComputedStyle(sheet).marginTop)
  if (st.still) return scrollTo(0, destination)
  const controller = jumpController = new AbortController()
  const start = performance.now(), from = scrollY
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange'])
    window.addEventListener(type, () => controller.abort(), { signal: controller.signal, passive: true })
  function advance(now) {
    if (controller.signal.aborted || !sheet.isConnected) return controller.abort()
    const t = Math.min(1, Math.max(0, (now - start) / 900))
    scrollTo(0, from + (destination - from) * t * t * (3 - 2 * t))
    if (t < 1) requestAnimationFrame(advance)
    else controller.abort()
  }
  requestAnimationFrame(advance)
}

actions.decorations = openRetreat

const photoKey = () => 'portrait:' + (online ? 'account:' : 'local:') + data.account
function localPhoto() {
  const url = saved(photoKey(), '')
  return /^data:image\/(webp|png);base64,/.test(url) ? url : ''
}
function profileFace() {
  const url = localPhoto()
  return url ? `<img class="face" alt="" src="${esc(url)}">` : face(data.me.avatar)
}

async function cropPhoto(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 ** 2)
    throw Error('请选择 10 MB 以内的 JPG、PNG 或 WebP 图片')
  const image = await createImageBitmap(file).catch(() => { throw Error('无法读取图片，请重新选择') })
  try {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 256
    const { width, height } = image, size = Math.min(width, height)
    canvas.getContext('2d').drawImage(image, (width - size) / 2, (height - size) / 2, size, size, 0, 0, 256, 256)
    return canvas.toDataURL('image/webp', 0.9)
  } finally {
    image.close()
  }
}

actions.editProfile = () => {
  const { me } = data, photo = localPhoto()
  popup(
    '编辑资料',
    `<form id="edit">
 <div class="avatars">${people.map((n, i) => `<label><input type="radio" name="avatar" aria-label="头像 ${i + 1}" value="${i}" ${!photo && i === me.avatar ? 'checked' : ''}>${face(i)}</label>`).join('')}
 <label class="chosen-photo" ${photo ? '' : 'hidden'}><input type="radio" name="avatar" value="custom" aria-label="自定义头像" ${photo ? 'checked' : ''}><img class="face" alt="" ${photo ? 'src="' + esc(photo) + '"' : ''}></label>
 <label class="add-photo" title="上传自定义头像"><input type="file" accept="image/png,image/jpeg,image/webp" aria-label="上传自定义头像"><span class="face" aria-hidden="true"></span></label></div>
 <label>昵称<input class="box" name="name" maxlength="16" required value="${esc(me.name)}"></label>
 <label>创作方向<input class="box" name="role" maxlength="32" required value="${esc(me.role)}"></label>
 <p class="formError" role="alert"></p><button class="btn">保存资料</button></form>`,
  )
  const form = dialog().querySelector('#edit'), upload = form.querySelector('[type=file]')
  upload.onchange = async () => {
    const file = upload.files[0]
    if (!file) return
    const error = form.querySelector('.formError'), submit = form.querySelector('button')
    error.textContent = ''
    upload.disabled = submit.disabled = true
    try {
      const url = await cropPhoto(file)
      const label = form.querySelector('.chosen-photo')
      label.hidden = false
      label.querySelector('img').src = url
      label.querySelector('input').checked = true
    } catch (e) {
      error.textContent = e.message
    } finally {
      upload.value = ''
      upload.disabled = submit.disabled = false
    }
  }
}

export async function edit(d) {
  const form = dialog().querySelector('#edit')
  const key = photoKey(), custom = d.avatar === 'custom'
  const photo = custom ? form.querySelector('.chosen-photo img').src : ''
  await sync('profile', { ...d, avatar: custom ? data.me.avatar : +d.avatar })
  if (photo !== saved(key, '') && !save(key, photo))
    throw Error('文字资料已保存，头像未保存，请检查浏览器存储空间')
  if (form.isConnected) {
    dialog().close()
    st.refresh()
    toast('资料已保存')
  }
}

// The sky and the island share a single camera. Mirror the clean left edge
// of the photograph to extend the panorama beyond the initial viewport.
function profileBanner(content) {
  const photo = esc(src('ship.webp'))
  return `<section class="hero member ${st.still ? 'still' : ''}">
    <div class="profile-world">
      <img class="profile-clouds" src="${photo}" alt="">
      <img class="profile-clouds sky-extension" src="${photo}" alt="">
    </div>
    <div class="ship-route">
    <svg class="profile-ship" viewBox="0 0 1774 440" aria-hidden="true">
      <defs><clipPath id="profile-hull">
        <path d="M1238 175L1242 170C1257 65 1458 -4 1560 103L1578 90H1614L1599 146
          L1578 148L1598 151L1595 156L1637 164V167L1601 169L1615 197L1578 200L1545 184
          C1470 259 1271 242 1242 179Z
          M1337 273L1362 267L1363 249Q1400 241 1449 245L1449 270L1454 272V278H1472
          L1465 261Q1464 250 1470 256L1476 276L1483 255Q1494 250 1489 263L1480 279
          L1490 296Q1491 307 1484 300L1476 287L1471 311H1466L1471 286L1451 285
          Q1449 296 1440 298L1446 309L1439 308L1432 301L1360 302L1364 297Q1344 295 1345 279Z"/>
        <path d="M1252 191L1346 270H1349L1256 192Z M1316 219L1344 270H1347L1319 219Z
          M1335 225L1353 269H1356L1338 225Z M1360 229L1366 254H1369L1363 229Z
          M1426 228L1423 265H1426L1429 228Z M1451 222L1444 253H1447L1454 222Z
          M1479 214L1450 268H1453L1483 213Z M1545 182L1449 266V269L1548 182Z"/>
      </clipPath></defs>
      <image href="${photo}" width="1774" height="440" clip-path="url(#profile-hull)"/>
    </svg></div>${frame(content)}</section>`
}

// Anchor the avatar in the records sheet. Its starting position comes from
// the nickname, so long names and different header heights stay aligned.
class ProfileAvatar extends HTMLElement {
  connectedCallback() {
    const banner = this.closest('.profile-sheet').previousElementSibling
    const origin = banner.querySelector('.portrait-origin')
    const portrait = this.querySelector('.profile-portrait')
    const measure = () => {
      if (!this.isConnected || banner.classList.contains('arriving')) return
      const start = origin.getBoundingClientRect()
      const hero = banner.getBoundingClientRect()
      const end = this.getBoundingClientRect()
      const offset = this.closest('.profile-sheet').getBoundingClientRect().top
      const travel = hero.height
      const dx = start.left - end.left
      const dy = start.top - hero.top - travel - (end.top - offset)
      portrait.style.setProperty('--from-x', dx + 'px')
      portrait.style.setProperty('--from-y', dy + 'px')
      portrait.style.setProperty('--portrait-size', start.width + 'px')
      portrait.style.setProperty('--to-scale', end.width / start.width)
      const extra = Math.round(travel * 0.4)
      const sheet = this.closest('.profile-sheet')
      sheet.style.setProperty('--extra', extra + 'px')
      banner.style.setProperty('--travel', travel + extra + 'px')
      sheet.style.setProperty('--travel', travel + extra + 'px')
    }
    this.observer = new ResizeObserver(measure)
    for (const element of [banner, origin, this, banner.querySelector('.wrap')]) this.observer.observe(element)
    measure()
  }
  disconnectedCallback() {
    this.observer.disconnect()
  }
}
customElements.define('profile-avatar', ProfileAvatar)
