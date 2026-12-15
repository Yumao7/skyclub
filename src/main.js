import './design.css'
import './style.css'
import './responsive.css'
import './map.css'
import './gallery-story.css'
import { home, leave, decorateIsland } from './home'
import { $, header, nav, st, dialog, actions, toast } from './ui'
import { art, work, events, story, about } from './gallery'
import { platform } from './platform'
import { auth, loginPage } from './login'
import { data, sync, ready } from './store'
import { projects, post, group, publish, preview, joinTeam } from './projects'
import { profile, edit } from './profile'
const pages = { art, work, events, story, about, platform, projects, post, group, profile }
document.addEventListener('submit', async (e) => {
  e.preventDefault()
  const form = e.target,
    submitter = e.submitter
  if (submitter?.disabled) return
  if (submitter) submitter.disabled = true
  try {
    await { publish, join: joinTeam, edit, auth }[form.id](Object.fromEntries(new FormData(form)))
  } catch (error) {
    const el = $('.formError', form)
    if (el) el.textContent = error.message
    else toast(error.message)
  } finally {
    if (submitter) submitter.disabled = false
  }
})
document.addEventListener('input', (e) => {
  if (e.target.closest('#publish')) preview()
})
st.refresh = refresh
actions.tab = (i) => {
  st.tab = +i
  refresh()
}
document.addEventListener('change', (e) => {
  if (e.target.matches('.sort select')) {
    st.sort = +e.target.value
    refresh()
  }
})
document.addEventListener('input', (e) => {
  if (e.target.matches('.search input')) {
    st.q = e.target.value
    const tmp = document.createElement('section')
    tmp.innerHTML = pages[st.page]()
    const sel = st.page === 'projects' ? '.teams' : '.tiles'
    $(sel).replaceWith($(sel, tmp))
    const bar = $('.resultbar')
    const freshBar = $('.resultbar', tmp)
    if (bar && freshBar) bar.replaceWith(freshBar)
  }
})
async function fetchState() {
  try {
    await sync()
    if (st.page === 'post' && data.account && $('#publish')) preview()
    else if (!dialog().open && !document.activeElement.closest('input,textarea,select,video')) refresh()
  } catch {
    toast('暂时无法同步社团数据，请稍后重试')
  }
}
const titles = Object.fromEntries([
  ...nav,
  ['profile', '个人中心'],
  ['platform', '创作平台'],
  ['art', '作品详情'],
  ['story', '活动详情'],
  ['group', '招募详情'],
  ['post', '发布项目'],
])
let lastHeader
function refresh() {
  if (st.active) decorateIsland(data.decor)
  const head = $('#head')
  const markup = st.page === 'platform' ? '' : header(st.page, data)
  if (markup !== lastHeader) {
    head.innerHTML = markup
    lastHeader = markup
  }
  if (!data.account && (st.page === 'post' || st.page === 'profile')) {
    $('#page').innerHTML = loginPage()
    return
  }
  if (!st.active) $('#page').innerHTML = pages[st.page]?.(st.key) || ''
  if (st.page === 'post' && data.account && $('#publish')) preview()
}
function render() {
  dialog().close()
  const [id, key = ''] = location.hash.replace(/^#\/?/, '').split('/')
  st.page = Object.hasOwn(titles, id) ? id : 'home'
  st.key = key
  st.active = st.page === 'home'
  Object.assign(st, { tab: 0, q: '', sort: 0, slide: 0 })
  document.title = titles[st.page] + ' · SZTU-AIGC创新社'
  document.body.classList.toggle('map', st.active)
  for (const k of Object.keys(titles)) document.body.classList.toggle(k, st.page === k)
  if (!st.active && !$('#map').hidden) leave()
  $('#page').hidden = st.active
  refresh()
  if (st.active) {
    $('#page').replaceChildren()
    home()
    decorateIsland(data.decor)
  }
  if (st.active || ['post', 'profile', 'group', 'projects', 'story'].includes(st.page)) fetchState()
  scrollTo(0, 0)
}
window.addEventListener('hashchange', render)
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-do]')
  if (b) {
    e.preventDefault()
    const [key, ...args] = b.dataset.do.split(':')
    try {
      await actions[key]?.(...args, b)
    } catch (err) {
      console.error(err)
      toast(err.message)
    }
  }
})
setInterval(() => {
  if (document.hidden || dialog().open) return
  if (st.page === 'projects' || st.page === 'profile') fetchState()
  if (st.page === 'group' && data.projects.some((p) => p.id === st.key && (p.due <= Date.now() || p.owned)))
    fetchState()
}, 15000)
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && ['projects', 'profile', 'group'].includes(st.page)) fetchState()
})
dialog().onclick = (e) => {
  if (e.target === dialog() && e.clientX < dialog().getBoundingClientRect().left) dialog().close()
}
render()
ready.then(() => {
  if (!dialog().open && !document.activeElement.closest('input,textarea,select,video')) refresh()
})
