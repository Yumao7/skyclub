import { $, ic, actions, st, save } from './ui'

const sections = [
  [
    'night',
    '时段',
    [
      ['day', '白天', 'sun'],
      ['night', '夜晚', 'moon'],
    ],
  ],
  [
    'weather',
    '天气',
    [
      ['clear', '晴空', 'clearSky'],
      ['rain', '细雨', 'rain'],
      ['snow', '飘雪', 'snow'],
    ],
  ],
  [
    'season',
    '季节',
    [
      ['green', '常青', 'sprout'],
      ['autumn', '金秋', 'fall'],
      ['winter', '冬日', 'peak'],
    ],
  ],
]
for (const [key, , items] of sections.slice(1)) {
  if (!items.some(([value]) => st[key] === value)) st[key] = items[0][0]
}
const selected = (key) => (key === 'night' ? (st.night ? 'night' : 'day') : st[key])
export const weatherPanel = `<section id="climate" aria-label="天空与季节" hidden>
 ${sections
   .map(
     ([key, name, items]) => `<div class="climate-row" role="group" aria-label="${name}">
  ${items.map(([val, text, icon]) => `<button type="button" class="sky-${val}" data-do="climate:${key}:${val}" aria-label="${text}" aria-pressed="false">${ic(icon, 23, 1.75)}</button>`).join('')}
 </div>`,
   )
   .join('')}
</section>`
export function weatherButton() {
  const icon =
    st.weather === 'clear'
      ? st.night
        ? 'sun'
        : st.season === 'autumn'
          ? 'fall'
          : st.season === 'winter'
            ? 'peak'
            : 'moon'
      : st.weather
  const current = sections.map(([key, , items]) => items.find(([v]) => selected(key) === v)[1]).join(' · ')
  return `<button type="button" data-do="weather" id="weather" aria-label="天气与季节，${current}" data-summary="${current}" aria-expanded="false" aria-controls="climate">${ic(icon, 21)}</button>`
}
export const isChoosing = () => $('#climate')?.hidden === false
export function dismissWeather(restoreFocus = false) {
  if (!isChoosing()) return
  $('#climate').hidden = true
  $('#weather').setAttribute('aria-expanded', 'false')
  if (restoreFocus) $('#weather').focus({ preventScroll: true })
}
function syncChoices() {
  for (const b of document.querySelectorAll('#climate button')) {
    const [, key, val] = b.dataset.do.split(':')
    b.setAttribute('aria-pressed', String(selected(key) === val))
  }
}
export function initWeather(update) {
  const panel = $('#climate')
  function paint() {
    document.body.classList.toggle('night', st.night)
    $('#map').dataset.weather = st.weather
    $('#map').dataset.season = st.season
    syncChoices()
  }
  paint()
  actions.weather = () => {
    if (isChoosing()) return dismissWeather()
    panel.hidden = false
    $('#weather').setAttribute('aria-expanded', 'true')
    if ($('#weather').matches(':focus-visible')) $('[aria-pressed="true"]', panel).focus()
  }
  actions.climate = (key, val) => {
    if (!sections.some(([k, , items]) => k === key && items.some(([v]) => v === val))) return
    st[key] = key === 'night' ? val === 'night' : val
    save(key, st[key])
    paint()
    const b = $('#weather')
    const preview = document.createElement('div')
    preview.innerHTML = weatherButton()
    const icon = preview.firstElementChild
    b.innerHTML = icon.innerHTML
    b.dataset.summary = icon.dataset.summary
    b.setAttribute('aria-label', icon.getAttribute('aria-label'))
    update()
  }
  const outside = (e) => {
    if (!isChoosing() || e.target.closest('#climate,#weather')) return
    if (e.type === 'pointerdown' && e.target.id === 'scene') e.preventDefault()
    dismissWeather()
  }
  document.addEventListener('pointerdown', outside, true)
  document.addEventListener('focusin', outside)
  document.addEventListener(
    'keydown',
    (e) => {
      if (isChoosing() && e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        dismissWeather(true)
      }
    },
    true,
  )
}
