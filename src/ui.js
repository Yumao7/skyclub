import { ic } from './icons'
import { club } from './config'

export const $ = (q, root = document) => root.querySelector(q)
export const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  )
export const src = (s) => globalThis.skyMedia?.[s] || './media/' + s
export const saved = (key, def) => {
  try {
    return JSON.parse(localStorage.getItem('skyclub:' + key)) ?? def
  } catch {
    return def
  }
}
export const save = (key, value) => {
  try {
    localStorage.setItem('skyclub:' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export const linkOK = (s) => /^https?:\/\//i.test(s)
export const btn = (id, text, css = '', tip = '') =>
  `<button type="button" data-do="${esc(id)}" class="${css}" ${tip ? 'aria-label="' + esc(tip) + '" title="' + esc(tip) + '"' : ''}>${text}</button>`
export const route = (k, text, css = '') =>
  k === 'platform' && linkOK(club.platform)
    ? `<a href="${esc(club.platform)}" rel="noopener noreferrer" target="_blank" class="${css}">${text}</a>`
    : `<a href="#/${esc(k)}" class="${css}">${text}</a>`
export const media = (s, css = '') => '<img alt="" class="' + css + '" src="' + src(s) + '">'
export const face = (n) => media('p' + n + '.webp', 'face')
export const people = ['林一禾', '陈屿', '周可', '许知夏', '陆遥', '叶清', '温晴', '江辰', '沈月']
export const nav = [
  ['home', '首页', 'home'],
  ['about', '社团介绍与联系', 'group'],
  ['work', '作品展示', 'image'],
  ['events', '活动动态', 'calendar'],
  ['projects', '项目广场', 'grid'],
]
export const logo = route('home', '<img src="' + src('brand.png') + '" alt="SZTU-AIGC创新社">', 'brand')
export const accountLink = (data, active = '') =>
  data.account
    ? route('profile', face(data.me.avatar) + '<span>个人中心</span>', 'account ' + active)
    : btn('login', ic('person', 17) + '登录', 'account login-button')
export function header(id, data) {
  const active = { art: 'work', story: 'events', post: 'projects', group: 'projects' }[id] || id
  const on = (k) => (active === k ? 'active' : '')
  return (
    '<header>' +
    logo +
    '<nav aria-label="主导航">' +
    nav
      .map(([key, text, icon]) =>
        key === 'home' && id !== 'home'
          ? route('home', ic('left', 17, 2) + '返回首页', 'return-map')
          : route(key, ic(icon, 18) + text, on(key)),
      )
      .join('') +
    '</nav><div class="actions">' +
    route('platform', '创作平台 ' + ic('external', 18, 2), 'platform-link') +
    accountLink(data, on('profile')) +
    '</div></header>'
  )
}
export { ic }
export const author = (n) => '<span class="author">' + face(n) + people[n] + '</span>'
export const metric = (i, num) => '<span class="met">' + ic(i, 16) + num + '</span>'
export const action = (k, text, icon = 'right', extra = '') =>
  route(k, text + ic(icon, 18, 1.9), 'btn ' + extra)
export const line = (title, small = '') => '<div class="line"><h2>' + title + '</h2>' + small + '</div>'
export const kicker = (txt) => '<div class="kicker"><i></i>' + txt + '</div>'
export const badge = (txt, cls = '') => '<span class="badge ' + cls + '">' + txt + '</span>'
export const attend = (arr, txt = '') =>
  '<div class="attend">' + arr.map(face).join('') + '<span>' + txt + '</span></div>'
export const mediaCell = (i, cls = '') => media('piece' + i + '.webp', cls)

export const tabs = (list, active = 0, action = 'tab') =>
  '<div class="tabs">' +
  list.map((n, i) => btn(action + ':' + i, n, active === i ? 'selected' : '')).join('') +
  '</div>'
export const sample = (txt = '示例内容') => '<span class="sample">' + txt + '</span>'
export const tool = (i, t) => '<span class="link">' + ic(i, 17) + t + '</span>'
export const frame = (content, cls = '') => '<div class="wrap ' + cls + '">' + content + '</div>'
export const cover = (im, content, cls = '') =>
  '<section class="hero ' + cls + '">' + media(im + '.webp', 'backdrop') + frame(content) + '</section>'
export const tag = (txt, ico) => '<span class="meta">' + ic(ico, 18) + txt + '</span>'
export const crumb = (dest, name, txt = '示例内容') =>
  `<div class="line breadcrumb">${route(dest, ic('left', 18) + '返回' + name, 'link')}${txt ? sample(txt) : ''}</div>`
export const paragraph = (title, txt) => '<h3>' + title + '</h3><p>' + txt + '</p>'
export const photo = (im, type, txt, caption = '') =>
  '<div class="tile"><div class="photo">' +
  media(im + '.webp') +
  (type ? '<span class="phototag">' + type + '</span>' : '') +
  '</div><h3>' +
  txt +
  '</h3>' +
  caption +
  '</div>'
export const filters = (list, hint, sort, st) =>
  `<div class="line filter">${tabs(list, st.tab)}<div class="row"><label class="search">${ic('search', 18)}<input type="search" aria-label="${hint}" placeholder="${hint}" value="${esc(st.q)}"></label><label class="sort"><select aria-label="排序">${sort.map((s, i) => '<option ' + (st.sort === i ? 'selected' : '') + ' value="' + i + '">' + s + '</option>').join('')}</select>${ic('down', 16)}</label></div></div>`
export const empty = (s = '暂时没有匹配的内容') => '<p class="empty">' + s + '</p>'
export const dialog = () => $('#dialog')
export function popup(title, html) {
  const d = dialog()
  d.innerHTML =
    '<div class="line"><h2>' +
    esc(title) +
    '</h2>' +
    btn('close', ic('close', 20), 'icon', '关闭') +
    '</div>' +
    html
  if (!d.open) d.showModal()
}
let timer
export function toast(s) {
  const el = $('#notice')
  el.textContent = s
  el.classList.add('visible')
  clearTimeout(timer)
  timer = setTimeout(() => el.classList.remove('visible'), 2600)
}
export const jump = (path) => {
  location.hash = '/' + path
}
export const st = {
  tab: 0,
  q: '',
  sort: 0,
  slide: 0,
  page: '',
  key: '',
  night: saved('night', false) === true,
  weather: saved('weather', 'clear'),
  season: saved('season', 'green'),
  active: false,
  rate: saved('rate', 1),
  still: saved('still', matchMedia('(prefers-reduced-motion: reduce)').matches),
}
export const actions = { close: () => dialog().close() }
export function switchFlag(k) {
  const flags = saved('flags', {})
  flags[k] = !flags[k]
  save('flags', flags)
  return flags[k]
}
export const flag = (k) => !!saved('flags', {})[k]
