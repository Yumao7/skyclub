import { explore } from './sky/flight'
import { $, route, btn, ic, media, src, st, saved, save, actions, popup, dialog, esc, linkOK } from './ui'

import { weatherButton, weatherPanel, isChoosing, dismissWeather, initWeather } from './atmosphere-ui'
import { setupMapUI, portButton, rim } from './map-ui'
import { club } from './config'
const ports = [
  ['work', '作品展示', 26.6, 34.6, 'image'],
  ['events', '活动动态', 45, 32.2, 'calendar'],
  ['projects', '项目广场', 86, 34.3, 'grid'],
  ['about', '社团介绍', 73.4, 38.9, 'group'],
  ['profile', '我的小岛', 9, 42, 'person'],
  ['idea', '灵感岛', 55, 34, 'spark'],
  ['platform', '创作平台', 64, 45, 'layers'],
]
let world, audio
function dock(i) {
  const entry = $('#enter-port')
  entry.hidden = i == null
  entry.removeAttribute('data-placed')
  if (i != null) {
    const [key, name, x, y, icon] = ports[i]
    entry.classList.remove('highlight')
    entry.removeAttribute('data-do')
    entry.removeAttribute('target')
    entry.removeAttribute('role')
    entry.href = '#/' + key
    if (i === 5) {
      entry.removeAttribute('href')
      entry.dataset.do = 'idea'
      entry.setAttribute('role', 'button')
      entry.tabIndex = 0
    }
    if (i === 6 && linkOK(club.platform)) {
      entry.href = club.platform
      entry.target = '_blank'
      entry.rel = 'noopener noreferrer'
    }
    entry.dataset.portIndex = String(i)
    if (document.body.classList.contains('compat')) {
      entry.style.left = x + '%'
      entry.style.top = y + '%'
    }
    entry.querySelector('.port-icon').innerHTML = ic(icon, 18, 1.85)
    entry.querySelector('.entry-name').textContent = '进入' + (key === 'about' ? '社团介绍与联系' : name)
    $('#flight').textContent = '已抵达' + name
    document.body.classList.add('away')
  }
  document.body.classList.toggle('docked', i != null)
}
function controls() {
  $('.controls').innerHTML =
    btn('pilot', ic('keyboard', 20), '', '飞行指南与设置') +
    weatherButton() +
    btn(
      'audio',
      ic(audio?.state === 'running' ? 'sound' : 'mute', 20),
      '',
      audio?.state === 'running' ? '关闭风声' : '开启风声',
    )
}
export function home() {
  const root = $('#map')
  root.hidden = false
  document.body.classList.toggle('night', st.night)
  root.classList.toggle('reduced', st.still)
  if (!root.children.length) {
    root.innerHTML = `<div class="fallback">${media(st.night ? 'night.webp' : 'day.webp', 'map-art')}</div><canvas id="scene" aria-label="飞行场景，点选岛屿，或使用 WASD 驾驶"></canvas>
    <div class="dispatch">${route('story/0', '<span class="fabric"><em>活动预告</em><strong>' + esc(club.announcement) + '</strong><small>（示例）</small></span>')}<i></i></div>
    ${ports.map(portButton).join('')}
    <div class="controls"></div>${weatherPanel}
    <button class="assist hint" data-do="pilot">${ic('mouse', 17)}点岛飞往 · 靠近再点进入<b></b><div>${[...'WASD'].map((i) => '<kbd>' + i + '</kbd>').join('')}</div>驾驶飞艇</button>
    <a id="enter-port" hidden><span class="port-icon"></span><span class="entry-name"></span>${ic('right', 18)}${rim}</a><div class="assist back"><span id="flight" aria-live="polite"></span><b></b>
    <button class="row" id="resident-view" type="button" hidden aria-pressed="false">${ic('focus', 17)}<span>近看居民</span></button>
    ${btn('reset', ic('return', 16) + '回到起点', 'row')}</div>
    <div class="rudder">${['KeyA', 'KeyW', 'KeyS', 'KeyD'].map((key, i) => '<button aria-label="' + ['左转', '前进', '后退', '右转'][i] + '" data-stick="' + key + '">' + ['←', '↑', '↓', '→'][i] + '</button>').join('')}</div>`
    const feedback = setupMapUI(root, ports)
    initWeather(() => {
      $('.map-art').src = src(st.night ? 'night.webp' : 'day.webp')
      world?.atmosphere()
    })
    try {
      world = explore(st, dock, () => !st.active || dialog().open || isChoosing(), src, feedback)
    } catch (e) {
      console.warn('采用兼容视图', e)
      document.body.classList.add('compat')
    }
    for (const el of root.querySelectorAll('[data-stick]')) {
      el.onpointerdown = (e) => {
        el.setPointerCapture(e.pointerId)
        world?.hold(el.dataset.stick, true)
      }
      el.onlostpointercapture = () => world?.hold(el.dataset.stick, false)
    }
  } else {
    if (world) world.resume()
    else if (!$('#enter-port').hidden) dock(+$('#enter-port').dataset.portIndex)
  }
  world?.exhibit(saved('paintings', ['art2', 'piece1']))
  $('#enter-port').onkeydown = (e) => {
    if (e.key === ' ' || (e.key === 'Enter' && !e.currentTarget.hasAttribute('href'))) {
      e.preventDefault()
      e.currentTarget.click()
    }
  }
  controls()
  audio?.resume().catch(() => {})
}
export function leave() {
  dismissWeather()
  world?.pause()
  if (audio?.state === 'running') audio.suspend()
  $('#map').hidden = true
  document.body.classList.remove('away', 'docked', 'night')
}
export const decorateIsland = (id) => world?.decorate(id ?? 0)
actions.guided = (i) => {
  dialog().close()
  actions.fly(i)
}
actions.fly = (i) =>
  world
    ? world.go(+i)
    : document.body.classList.contains('docked') && $('#enter-port').dataset.portIndex === i
      ? $('#enter-port').click()
      : dock(+i)
actions.reset = () => {
  dock(null)
  world?.reset(true)
  document.body.classList.remove('away')
}
actions.audio = async () => {
  if (audio) {
    await audio.close()
    audio = null
  } else {
    const ctx = (audio = new AudioContext()),
      b = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate),
      arr = b.getChannelData(0)
    for (let i = 0; i < arr.length; i++) arr[i] = Math.random() * 2 - 1
    const noise = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain()
    noise.buffer = b
    noise.loop = true
    filter.frequency.value = 560
    gain.gain.value = 0.065
    noise.connect(filter).connect(gain).connect(ctx.destination)
    noise.start()
    await ctx.resume()
  }
  controls()
}
actions.pilot = () => {
  popup(
    '飞行指南',
    world
      ? `<p>点岛屿自动飞往目的地。靠近后，再点岛屿或岛上的“进入”标签即可打开对应页面。也可通过顶部导航直接访问。内页点“返回首页”继续原地飞行，点“回到起点”才会复位。</p>
 <p>在作品、活动、项目、社团介绍和我的小岛停靠后，点「近看居民」观察岛上的日常。点「返回飞艇」或按 Esc 回到刚才的停靠位置。</p>
 <p>左侧的个人岛可更换布置，远处的灵感岛可以抽创作题，圆顶岛通往创作平台。</p><div class="btns">${ports
   .slice(4)
   .map((p, k) => btn('guided:' + (k + 4), p[1], 'btn small outline'))
   .join(
     '',
   )}</div><p>W / S 前进与后退，A / D 平缓转向<br>Shift 加速，Enter 停靠最近的岛屿<br>拖动环视，滚轮缩放，Esc 返回出发点</p>
 <p>左下角的天气图标可以搭配时段、天气和季节。按 Esc 收起选项。</p>
 <label>飞行速度 <select id="rate">${[0.6, 1, 1.35].map((n, i) => '<option value="' + n + '" ' + (st.rate === n ? 'selected' : '') + '>' + ['慢速', '舒缓', '标准'][i] + '</option>').join('')}</select></label>
 <label><input id="still" type="checkbox" ${st.still ? 'checked' : ''}> 减少动态，跳过自动飞行</label>`
      : '<p>浏览器暂不支持实时 3D。可使用岛屿标签和顶部导航浏览，启用 WebGL 2 后可驾驶飞艇。</p>',
  )
  if (world) {
    $('#rate').onchange = (e) => save('rate', (st.rate = +e.target.value))
    $('#still').onchange = (e) => {
      save('still', (st.still = e.target.checked))
      $('#map').classList.toggle('reduced', st.still)
    }
  }
}
