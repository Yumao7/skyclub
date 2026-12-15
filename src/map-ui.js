import { ic, st } from './ui'
import { lightPins } from './pin-light'

export const rim = '<canvas class="pin-rim" aria-hidden="true"></canvas>'

export function portButton([, name, x, y, icon], i) {
  return `<button type="button" data-port="${i}" aria-label="飞往${name}" data-title="${name}" data-do="fly:${i}" class="pin" style="left:${x}%;top:${y}%;--row:${i};--column:${i % 4}"><span class="port-icon">${ic(icon, 18, 1.85)}</span>${name}${ic('next', 15, 2)}${rim}</button>`
}

// Draw only the silhouette. A separate, inert layer survives the marker disappearing
// on take-off without duplicating text, ids, focus targets or 3D scene objects.
function echo(el) {
  if (
    !el?.animate ||
    st.still ||
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !el?.getClientRects().length
  )
    return
  const box = el.getBoundingClientRect()
  const image = document.createElement('div')
  image.className = 'glass-echo'
  image.setAttribute('aria-hidden', 'true')
  Object.assign(image.style, {
    left: box.left + 'px',
    top: box.top + 'px',
    width: box.width + 'px',
    height: box.height + 'px',
    borderRadius: getComputedStyle(el).borderRadius,
  })
  document.body.appendChild(image)
  image
    .animate(
      [
        { transform: 'translateY(0)', opacity: 0.8 },
        { transform: 'translateY(7px)', opacity: 0.38, offset: 0.42 },
        { transform: 'translateY(16px)', opacity: 0 },
      ],
      { duration: 560, easing: 'cubic-bezier(.24,.62,.45,1)', fill: 'forwards' },
    )
    .finished.then(
      () => image.remove(),
      () => image.remove(),
    )
}

export function setupMapUI(root, ports) {
  lightPins(root)
  const pins = [...root.querySelectorAll('[data-port]')]
  const byPage = new Map(ports.map(([key], i) => [key, i]))
  let current
  function mark(index) {
    const pin = pins[index]
    if (pin === current) return
    current?.classList.remove('traced')
    current = st.active && pin && !pin.hidden ? pin : undefined
    current?.classList.add('traced')
  }
  const links = '#head nav a, #head .platform-link, #head .account'
  function inspect(el) {
    const page = el.classList.contains('platform-link')
      ? 'platform'
      : el.classList.contains('account')
        ? 'profile'
        : el.getAttribute('href')?.slice(2)
    mark(byPage.get(page))
  }
  const clear = () => mark(-1)
  document.addEventListener('pointerover', (e) => {
    if (!st.active || e.pointerType === 'touch') return
    const link = e.target.closest(links)
    if (link && !link.contains(e.relatedTarget)) inspect(link)
  })
  document.addEventListener('pointerout', (e) => {
    const link = e.target.closest(links)
    if (link && !link.contains(e.relatedTarget)) clear()
  })
  document.addEventListener('focusin', (e) => {
    const link = e.target.closest(links)
    if (link?.matches(':focus-visible')) inspect(link)
  })
  document.addEventListener('focusout', clear)
  document.addEventListener(
    'click',
    (e) => {
      if (!st.active) return
      const el = e.target.closest(links + ', .controls button, #climate button, #enter-port, .assist.hint')
      if (el) echo(el)
      else if (document.body.classList.contains('compat')) echo(e.target.closest('[data-port]'))
      clear()
    },
    true,
  )
  window.addEventListener('blur', clear)
  window.addEventListener('hashchange', clear)
  return { mark, depart: (index) => echo(pins[index]) }
}
