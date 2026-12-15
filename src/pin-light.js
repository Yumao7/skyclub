const turn = 2 * Math.PI
const period = 5000
const span = 0.54

// Measure progress along the edge, not around the centre. Equal angular steps
// would stretch the light across a long straight edge and bunch it at a bend.
export function edgeAngle(progress, width, height) {
  const r = height / 2
  const straight = width - height
  const half = straight + Math.PI * r
  const length = (progress - Math.floor(progress)) * half * 2
  const d = length % half
  const a = (d - straight) / r
  const angle =
    d < straight
      ? Math.atan2(-r, d - straight / 2)
      : Math.atan2(-r * Math.cos(a), straight / 2 + r * Math.sin(a))
  return length < half ? angle : angle + Math.PI
}

// One feathered highlight. The night-time entry has a white background.
const palette = (onWhite) =>
  Array.from({ length: 33 }, (_, i) => {
    const t = i / 32
    const strength = Math.sin(Math.PI * t) ** 2
    const opacity = i === 0 || i === 32 ? 0 : strength ** 0.72
    if (onWhite) return `rgba(64,165,255,${opacity})`
    const blue = (1 - strength) ** 1.5
    return `rgba(${Math.round(255 - 127 * blue)},${Math.round(255 - 55 * blue)},255,${opacity})`
  })

const white = palette(false)
const skyBlue = palette(true)

function prepare(canvas, width, height) {
  const scale = Math.min(2.5, Math.max(2, devicePixelRatio))
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  const ctx = canvas.getContext('2d')
  ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
  ctx.lineWidth = height < 34 ? 1.45 : 1.7
  const edge = new Path2D()
  edge.roundRect(2.5, 2.5, width - 5, height - 5, height / 2)
  const entry = canvas.parentElement.id === 'enter-port'
  const phase = Number(canvas.parentElement.dataset.port || 0) / 7
  return (now) => {
    const ramp = entry && document.body.classList.contains('night') ? skyBlue : white
    const start = now / period + phase - span / 2
    const angle = edgeAngle(start, width - 5, height - 5)
    const light = ctx.createConicGradient(angle, width / 2, height / 2)
    for (let i = 0; i < ramp.length; i++) {
      const p = start + (span * i) / (ramp.length - 1)
      const delta = edgeAngle(p, width - 5, height - 5) - angle
      light.addColorStop(((delta + turn) % turn) / turn, ramp[i])
    }
    ctx.clearRect(0, 0, width, height)
    ctx.strokeStyle = light
    ctx.stroke(edge)
  }
}

export function lightPins(root) {
  if (
    !window.ResizeObserver ||
    !window.Path2D?.prototype.roundRect ||
    !window.CanvasRenderingContext2D?.prototype.createConicGradient
  )
    return
  root.classList.add('lit-pins')
  const visible = new Map()
  let frame
  function paint(now) {
    for (const draw of visible.values()) draw(now)
    frame = visible.size ? requestAnimationFrame(paint) : null
  }
  // Hidden, reduced-motion and off-page canvases have zero layout size.
  const sizes = new ResizeObserver((entries) => {
    for (const {
      target,
      contentRect: { width, height },
    } of entries) {
      if (height > 5 && width >= height) visible.set(target, prepare(target, width, height))
      else visible.delete(target)
    }
    if (!frame && visible.size) paint(performance.now())
  })
  for (const canvas of root.querySelectorAll('.pin-rim')) sizes.observe(canvas)
}
