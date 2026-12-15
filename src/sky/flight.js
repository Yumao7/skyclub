import * as T from 'three'
import { v, clay, lamps } from './geometry'
import { island, airship } from './models'
import { materials } from './nature'
import { createClimate } from './climate'
import { clouds } from './clouds'
import { readFlight, rememberFlight } from './position'
import { lightResidents } from './fur'
const { clamp, damp, lerp } = T.MathUtils
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
const ease = (k) => k * k * (3 - 2 * k)
const pitch = 0.114,
  homeDist = 25
const keys = new Set(),
  origin = v(0, 24, 57),
  start = v(),
  pos = v()
const axisX = v(1, 0, 0),
  axisY = v(0, 1, 0)
const skyward = (x, y, depth, aspect) =>
  v((x - 0.5) * depth * 0.76773 * aspect, (0.5 - y) * depth * 0.76773, -depth)
    .applyAxisAngle(axisX, -pitch)
    .add(origin)
export function explore(state, onLand, blocked, src, { mark, depart }) {
  const labels = [...document.querySelectorAll('[data-port]')]
  const canvas = document.querySelector('#scene')
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  if (!renderer.capabilities.isWebGL2) {
    renderer.dispose()
    throw Error('WebGL 2 required')
  }
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(42, 1, 0.33, 480)
  const sky = clouds(renderer, world, cam)
  const weather = createClimate(world, sky, state)
  sky.fade(clay)
  lightResidents(sky)
  materials(src, sky)
  const ambient = new T.HemisphereLight()
  const sun = new T.DirectionalLight()
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { top: 78, bottom: -78, left: -85, right: 85, near: 1, far: 275 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.00022
  sun.shadow.normalBias = 0.035
  sun.position.set(-94, 61, 9)
  const front = new T.DirectionalLight(0xffedcf, 1)
  front.position.set(38, 35, -49)
  const ports = Array.from({ length: 7 }, (_, i) => island(i, src))
  const ship = airship()
  world.add(...ports, ship, ambient, sun, front)
  const tug = airship(true)
  tug.rotation.y = Math.PI / 2
  cam.add(tug)
  world.add(cam)
  const prop = ship.userData.prop
  const beacons = []
  const bloom = new T.DataTexture(
    new Uint8Array(
      Array.from({ length: 32 * 32 }, (_, i) => {
        const d = (((i % 32) - 15.5) ** 2 + (Math.floor(i / 32) - 15.5) ** 2) / 256
        return [255, 195, 85, Math.round(215 * Math.exp(-6 * d))]
      }).flat(),
    ),
    32,
    32,
  )
  bloom.magFilter = T.LinearFilter
  bloom.needsUpdate = true
  function lamp(port, x, y, z, radius) {
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: bloom,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    glow.scale.setScalar(radius)
    glow.position.set(x, y, z)
    beacons.push(glow)
    port.add(glow)
  }
  for (const node of [ports[2], ports[4], ports[5], ports[6]]) {
    for (const k of [-1, 1]) lamp(node, k * 1.07, 0.84, 12.92, 2.6)
  }
  lamp(ports[1], 1.8, 4.83, 0.66, 4.35)
  lamp(ship, 0, -2.2, -0.98, 0.63)
  let airTime = 0,
    windTime = 0,
    dirty = true
  let yaw = 0,
    targetYaw = 0,
    tilt = pitch,
    targetTilt = pitch,
    angle = Math.PI,
    dist = homeDist,
    zoom = homeDist
  let docked = null,
    autopilot = null,
    velocity = 0,
    steer = 0,
    drag = null,
    atHome = true,
    ratio = 1,
    shipHeight = 0.66
  const entry = document.querySelector('#enter-port')
  const look = document.querySelector('#resident-view')
  let visiting = false,
    closeUp = 0
  function visit(next) {
    visiting = next && !!ports[docked]?.userData.resident
    look.setAttribute('aria-pressed', String(visiting))
    look.querySelector('span').textContent = visiting ? '返回飞艇' : '近看居民'
    document.body.classList.toggle('visiting', visiting)
    document.body.classList.toggle('inspecting', visiting || closeUp > 0)
    if (visiting) {
      velocity = steer = 0
      targetYaw = yaw
      targetTilt = tilt
      zoom = dist
      canvas.style.cursor = 'default'
    } else canvas.style.removeProperty('cursor')
    keys.clear()
    drag = null
    dirty = true
  }
  look.onclick = () => visit(!visiting)
  const lines = document.querySelector('#flight')
  const banner = document.querySelector('.dispatch')
  let passage = 0,
    distance = 0,
    offsetX = 0,
    baseTug,
    ready = false,
    layout
  let pinWidth, pinHeight, topLimit, anchors
  const skies = new T.Color()
  const water = []
  for (const node of ports)
    node.traverse((o) => {
      if (o.material?.uniforms?.dusk) water.push(o.material.uniforms.dusk)
    })
  function lighting() {
    const n = weather.night,
      { x: rain, y: snow, z: autumn, w: winter } = sky.climate
    const cold = Math.min(1, winter + 0.63 * snow)
    const dim = 1 - (0.72 * rain + 0.44 * snow) * (1 - 0.48 * n)
    ambient.color
      .set(0xf5f9ff)
      .lerp(skies.set(0xb4d7ef), rain * 0.65 + cold * 0.31)
      .lerp(skies.set(0xa6c5ff), n)
    ambient.groundColor
      .set(0x8792ab)
      .lerp(skies.set(0xd7e4f0), cold * 0.31)
      .lerp(skies.set(0x536796), n)
    ambient.intensity = lerp(1.56, 1.26, n) + (1 - dim) * 0.38 + 0.18 * rain * n
    const glow = Math.max(n, 0.55 * rain, 0.25 * snow)
    for (const obj of beacons) {
      obj.visible = glow > 0.01
      obj.material.opacity = glow
    }
    sun.color
      .set(0xffdfae)
      .lerp(skies.set(0xffc584), autumn)
      .lerp(skies.set(0xdeefff), cold)
      .lerp(skies.set(0x96c3ff), n)
    sun.intensity = lerp(3.23, 2.08, n) * dim
    front.intensity = lerp(1.25, 0.94, n) * (0.56 + 0.44 * dim)
    front.color.set(0xfff1db).lerp(skies.set(0x68a0ff), n)
    lamps.color.set(0xfff2d4).lerp(skies.set(0xffcc65), glow)
    for (const u of water) u.value = n
    dirty = true
  }
  function atmosphere() {
    weather.choose()
    dirty = true
  }
  let width = 0,
    height = 0
  function saveFlight() {
    rememberFlight(
      atHome
        ? null
        : {
            xyz: pos.toArray(),
            angle,
            yaw,
            tilt,
            dist,
            aspect: ratio,
            dock: docked,
            airTime,
            windTime,
            passage,
          },
    )
  }
  function restoreFlight(f) {
    if (!f) return
    angle = f.angle
    yaw = targetYaw = f.yaw
    tilt = targetTilt = f.tilt
    dist = zoom = f.dist
    airTime = f.airTime
    windTime = f.windTime
    passage = f.passage
    pos.fromArray(f.xyz)
    if (f.dock !== null && Math.abs(ratio - f.aspect) > 0.001) pos.copy(berth(f.dock))
    fly()
    dock(f.dock)
  }
  function resize() {
    if (!state.active || (width === innerWidth && height === innerHeight)) return
    width = innerWidth
    height = innerHeight
    const initial = !layout
    const oldAspect = ratio
    ratio = innerWidth / innerHeight
    cam.aspect = ratio
    cam.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(
        1.65,
        devicePixelRatio,
        Math.sqrt((quality < 1 ? 1100000 : 2700000) / (innerWidth * innerHeight)),
      ),
    )
    renderer.setSize(innerWidth, innerHeight, false)
    const tall = ratio < 0.95
    // Normalised map anchors at the default camera. Depth drives real parallax.
    layout = tall
      ? [
          [0.21, 0.544, 0.343, 60],
          [0.346, 0.351, 0.264, 95],
          [0.783, 0.58, 0.38, 51],
          [0.79, 0.373, 0.206, 120],
          [0.049, 0.886, 0.395, 27],
          [0.515, 0.443, 0.132, 129],
          [0.076, 0.398, 0.106, 133],
        ]
      : [
          [0.27, 0.5, 0.153, 63],
          [0.435, 0.434, 0.111, 98],
          [0.893, 0.539, 0.196, 52],
          [0.734, 0.448, 0.063, 118],
          [0.011, 0.634, 0.31, 34],
          [0.566, 0.453, 0.036, 132],
          [0.647, 0.502, 0.045, 116],
        ]
    shipHeight = tall ? (ratio > 0.63 ? 0.71 : 0.735) : 0.655
    start.copy(skyward(0.5, shipHeight, homeDist, ratio))
    ship.scale.setScalar(Math.min(tall ? 1.12 : 1.38, 1.68 * ratio, innerHeight < 550 ? 1.13 : 1.37))
    ports.forEach((obj, i) => {
      const [x, y, w, depth] = layout[i]
      obj.scale.setScalar((Math.min(w * ratio, tall ? 0.229 : i === 4 ? 0.53 : 0.407) * depth * 0.76773) / 20)
      obj.position.copy(skyward(x, y, depth, ratio))
      obj.rotation.y = [-0.09, -0.26, -0.87, -0.22, 1.21, 0.3, -0.14][i]
      obj.userData.base = obj.position.y
    })
    banner.style.transform = 'none'
    const bounds = banner.getBoundingClientRect()
    // Measure once on resize, including when all the pins are hidden at a berth.
    const pin = labels[0]
    const hidden = pin.hidden
    pin.hidden = false
    pinWidth = pin.offsetWidth
    pinHeight = pin.offsetHeight
    pin.hidden = hidden
    topLimit =
      Math.max(
        document.querySelector('#head nav').getBoundingClientRect().bottom,
        bounds.bottom + Math.min(7, height * 0.008),
      ) + 8
    anchors = placeLabels()
    distance = innerWidth + bounds.width + 2.5 * bounds.height
    offsetX = bounds.left + bounds.width + 2.5 * bounds.height
    if (initial) passage = Math.min(0.5, offsetX / distance)
    const tx = (bounds.right + Math.min(bounds.height * 0.95, innerWidth * 0.066)) / innerWidth
    baseTug = v(
      (tx - 0.5) * 0.76773 * ratio * 10,
      (0.5 - (bounds.y + bounds.height * 0.48) / innerHeight) * 0.76773 * 10,
      -10,
    )
    tug.scale.setScalar((bounds.height * 0.76773 * 10) / innerHeight / 3.84)
    sky.resize()
    if (atHome) pos.copy(start)
    else if (docked !== null && Math.abs(oldAspect - ratio) > 0.001) pos.copy(berth(docked))
    else if (autopilot) autopilot.to.copy(autopilot.home ? start : berth(autopilot.index))
    renderer.shadowMap.needsUpdate = true
    dirty = true
  }
  function dock(index) {
    if (docked === index) return
    closeUp = 0
    visit(false)
    look.hidden = !ports[index]?.userData.resident
    mark(-1)
    docked = index
    onLand(index)
    if (index === null) entry.classList.remove('highlight')
  }
  function fly() {
    mark(-1)
    atHome = false
    if (!document.body.classList.contains('away')) document.body.classList.add('away')
  }
  function reset(instant = false) {
    dock(null)
    keys.clear()
    velocity = steer = 0
    autopilot = null
    drag = null
    if (!instant && !atHome && !state.still && Math.abs(yaw) < 0.83 && pos.distanceTo(start) < 68) {
      autopilot = {
        from: pos.clone(),
        to: start.clone(),
        duration: clamp(pos.distanceTo(start) / 8.3, 2.7, 7.8),
        elapsed: 0,
        home: true,
        index: -1,
        yaw,
        tilt,
        dist,
        heading: Math.PI,
      }
      lines.textContent = '正在返航'
      return
    }
    atHome = true
    angle = Math.PI
    yaw = targetYaw = 0
    tilt = targetTilt = pitch
    dist = zoom = homeDist
    document.body.classList.remove('away')
    lines.textContent = '自由驾驶'
    pos.copy(start)
    rememberFlight(null)
    dirty = true
  }
  function berth(index) {
    const obj = ports[index],
      to = obj.position.clone()
    to.y = obj.userData.base - (ratio < 0.95 ? 3.37 : 1.76)
    to.z += obj.scale.x * 11 + 4
    to.x += ([2, 3, 5, 6].includes(index) ? -1 : 1) * Math.min(ratio * (ratio < 0.95 ? 3.21 : 5.8), 10.35)
    return to
  }
  function go(index, instant = state.still) {
    if (blocked() && !instant) return
    if (index === docked) {
      entry.click()
      return
    }
    if (autopilot?.index === index) return
    depart(index)
    mark(-1)
    dock(null)
    keys.clear()
    velocity = steer = 0
    const obj = ports[index]
    if (!obj) return
    const to = berth(index)
    const diff = to.clone().sub(pos)
    autopilot = {
      from: pos.clone(),
      to,
      index,
      yaw,
      tilt,
      dist,
      elapsed: 0,
      duration: clamp(diff.length() / 18, 2.8, 4.8),
      heading: Math.atan2(diff.x, diff.z),
    }
    lines.textContent = '飞往' + labels[index].dataset.title
    fly()
    if (instant) {
      pos.copy(to)
      yaw = targetYaw = 0
      tilt = targetTilt = pitch
      dist = zoom = homeDist
      autopilot = null
      dock(index)
    }
  }
  function pause() {
    saveFlight()
    closeUp = 0
    visit(false)
    keys.clear()
    targetYaw = yaw
    targetTilt = tilt
    zoom = dist
    velocity = steer = 0
    autopilot = null
    drag = null
    lines.textContent = '自由驾驶'
  }
  function resume() {
    resize()
    if (!atHome) fly()
    onLand(docked)
    dirty = true
    prev = performance.now()
    tick(prev)
  }
  window.addEventListener('pagehide', () => {
    if (state.active) saveFlight()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.active) saveFlight()
    prev = performance.now()
  })
  function update(dt) {
    dt *= state.rate
    const has = (a, b) => keys.has(a) || keys.has(b)
    const throttle = Number(has('KeyW', 'ArrowUp')) - 0.58 * Number(has('KeyS', 'ArrowDown'))
    const control = Number(has('KeyA', 'ArrowLeft')) - Number(has('KeyD', 'ArrowRight'))
    if (throttle || control) {
      if (atHome) angle = Math.PI
      autopilot = null
      fly()
      if (lines.textContent !== '自由驾驶') lines.textContent = '自由驾驶'
    }
    if (autopilot) {
      const f = autopilot
      f.elapsed += dt
      const p = clamp(f.elapsed / f.duration, 0, 1),
        k = ease(p)
      pos.lerpVectors(f.from, f.to, k)
      const turnLimit = 0.37 * dt
      angle += clamp(turn(angle, f.heading, 1 - Math.exp(-1.7 * dt)) - angle, -turnLimit, turnLimit)
      // Hold the horizon. Never steer the camera with the hull or bank on turns.
      yaw = targetYaw = lerp(f.yaw, 0, k)
      tilt = targetTilt = lerp(f.tilt, pitch, k)
      dist = zoom = lerp(f.dist, homeDist, k)
      if (p === 1) {
        autopilot = null
        if (f.home) reset(true)
        else dock(f.index)
      }
    } else {
      const max = state.still ? 2.35 : has('ShiftLeft', 'ShiftRight') ? 8 : 4.95
      velocity = damp(velocity, throttle * max, throttle ? 1.6 : 2.35, dt)
      steer = damp(steer, control * (state.still ? 0.22 : 0.42), 3.6, dt)
      angle += steer * dt
      if (!atHome && Math.abs(velocity) > 0.002) {
        // Block only inward movement. Never take over steering or teleport on contact.
        const step = v(Math.sin(angle), 0, Math.cos(angle)).multiplyScalar(velocity * dt)
        for (const island of ports) {
          const outward = pos.clone().sub(island.position)
          outward.y = 0
          const clearance = outward.length() - island.scale.x * 10.85 - 3.3
          const closing = -step.dot(outward.normalize())
          if (closing > 0) {
            const allowed = Math.min(closing, Math.max(0, clearance) * (1 - Math.exp(-2.5 * dt)))
            step.addScaledVector(outward, closing - allowed)
          }
        }
        pos.add(step)
        pos.x = clamp(pos.x, -150, 150)
        pos.z = clamp(pos.z, -103, 60)
        // Hysteresis keeps a stable target while coasting near a shoreline.
        const gap = (p) => Math.hypot(p.position.x - pos.x, p.position.z - pos.z) - 10.85 * p.scale.x
        if (docked !== null && gap(ports[docked]) > 15) dock(null)
        if (docked === null) {
          const nearest = ports.reduce((a, b) => (gap(a) < gap(b) ? a : b))
          const toward = nearest.position.clone().sub(pos).dot(step)
          if (gap(nearest) < 10.6 && toward > 0) dock(ports.indexOf(nearest))
        }
      }
      const cap = (state.still ? 0.18 : 0.35) * dt
      yaw += clamp((targetYaw - yaw) * (1 - Math.exp(-5.5 * dt)), -cap, cap)
      // Avoid rounding drift on a stationary camera after a return from a page.
      if (tilt !== targetTilt) tilt = damp(tilt, targetTilt, 4, dt)
      if (dist !== zoom) dist = damp(dist, zoom, 3, dt)
    }
  }
  const ray = new T.Raycaster(),
    cursor = new T.Vector2()
  function hit(e) {
    cursor.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    ray.setFromCamera(cursor, cam)
    const picked = ray
      .intersectObjects(ports, true)
      .find(({ object }) => object.isMesh && object.visible && object.parent.visible)
    if (!picked) return -1
    let node = picked.object
    while (node.parent && node.parent !== world) node = node.parent
    return ports.indexOf(node)
  }
  canvas.onpointerdown = (e) => {
    if (visiting || closeUp > 0 || blocked() || e.defaultPrevented || e.button !== 0) return
    mark(-1)
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, k: 0, id: e.pointerId }
  }
  let hoverAt = 0
  canvas.onpointerleave = () => {
    entry.classList.remove('highlight')
    mark(-1)
  }
  canvas.onpointermove = (e) => {
    if (visiting || closeUp > 0) return
    if (!drag) {
      if (blocked()) return
      if (e.timeStamp - hoverAt > 75) {
        hoverAt = e.timeStamp
        const i = hit(e)
        if (e.pointerType !== 'touch') mark(i)
        canvas.style.cursor = i >= 0 ? 'pointer' : 'grab'
        entry.classList.toggle('highlight', i >= 0 && i === docked)
      }
      return
    }
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    drag.x = e.clientX
    drag.y = e.clientY
    drag.k += Math.abs(dx) + Math.abs(dy)
    if (drag.k > 6) {
      autopilot = null
      fly()
      if (lines.textContent !== '自由驾驶') lines.textContent = '自由驾驶'
      targetYaw = clamp(targetYaw - dx * 0.00125, yaw - 0.13, yaw + 0.13)
      targetTilt = clamp(targetTilt + dy * 0.00061, 0.035, 0.216)
    }
  }
  canvas.onpointerup = (e) => {
    if (drag && drag.k <= 6) {
      const i = hit(e)
      if (i >= 0) go(i)
    }
    drag = null
  }
  canvas.onpointercancel = () => {
    drag = null
  }
  canvas.onwheel = (e) => {
    if (visiting || closeUp > 0 || blocked() || autopilot) return
    fly()
    zoom = clamp(zoom + clamp(e.deltaY, -120, 120) * 0.0045, 20, 33)
  }
  window.addEventListener('keydown', (e) => {
    if (blocked() || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return
    if (visiting) {
      if (e.key === 'Escape') visit(false)
      return
    }
    if (e.code.startsWith('Arrow')) e.preventDefault()
    if (!e.repeat) keys.add(e.code)
    if (e.key === 'Enter' && !e.repeat && docked !== null && e.target === document.body) {
      entry.click()
      return
    }
    if (e.key === 'Escape') reset(true)
    if (e.key === 'Enter' && !e.repeat && docked === null && e.target === document.body) {
      const best = ports
        .map((_, i) => i)
        .sort((a, b) => pos.distanceTo(ports[a].position) - pos.distanceTo(ports[b].position))[0]
      go(best)
    }
  })
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', () => keys.clear())
  window.addEventListener('resize', resize)
  const v1 = v(),
    offset = v()
  // Local heights of the seven landmarks. Water, tree sway and the floating
  // animation must not move a hit target under a stationary pointer.
  const peaks = [8.05, 6.3, 11.3, 6.4, 9.1, 7.9, 7.4]
  function placeLabels() {
    const portrait = ratio < 0.95
    const gap = !portrait && height <= 550 ? 10 : clamp(height * 0.039, 20, portrait ? 24 : 50)
    const reference = new T.PerspectiveCamera().copy(cam, false)
    reference.position.copy(origin)
    reference.rotation.set(-pitch, 0, 0, 'YXZ')
    reference.updateMatrixWorld()
    const result = ports.map((obj, i) => {
      const point = v(obj.position.x, obj.userData.base + peaks[i] * obj.scale.y, obj.position.z)
      const left = i === 4 ? width * (portrait ? 0.16 : 0.078) : 0
      const spacing = !portrait && i === 5 ? 9 : !portrait && i === 6 ? -5 : 0
      return { point, left, gap: gap + spacing }
    })
    // Reserve rows once for the starting view. Keep these clearances during
    // flight so a tiny turn or a moving banner cannot reshuffle the map.
    const placed = []
    const step = pinHeight + 7
    const edge = pinWidth / 2 + 8
    for (const i of portrait ? [1, 3, 6, 5, 0, 2, 4] : [0, 1, 2, 3, 4, 5, 6]) {
      const a = result[i]
      v1.copy(a.point).project(reference)
      const x = clamp((0.5 + v1.x / 2) * width, Math.max(edge, a.left), width - edge)
      const top = topLimit + pinHeight
      const bottom = i === 4 && portrait ? height - 176 : height - 68
      const landmark = (0.5 - v1.y / 2) * height
      const preferred = clamp(landmark - a.gap, top, bottom)
      const column = placed.filter((p) => Math.abs(x - p.x) < pinWidth + 7)
      const candidates = [preferred, ...column.flatMap((p) => [p.y - step, p.y + step])]
      const y =
        candidates
          .filter((c) => c >= top && c <= bottom && column.every((p) => Math.abs(c - p.y) >= step - 0.01))
          .sort((a, b) => Math.abs(a - preferred) - Math.abs(b - preferred))[0] ?? preferred
      if (y !== preferred || preferred === bottom) a.gap = landmark - y
      placed.push({ x, y })
    }
    return result
  }
  function project() {
    const taken = []
    for (const [i, label] of labels.entries()) {
      const landed = docked === i
      if (autopilot || (docked !== null && !landed)) {
        if (!label.hidden) label.hidden = true
        continue
      }
      const { point, left, gap } = anchors[i]
      v1.copy(point).project(cam)
      const px = (0.5 + v1.x / 2) * width
      const py = (0.5 - v1.y / 2) * height
      const target = landed ? entry : label
      const edge = (landed ? entry.offsetWidth : pinWidth) / 2 + 8
      const h = landed ? entry.offsetHeight : pinHeight
      const x = Math.round(clamp(px, Math.max(edge, left), width - edge))
      const y = Math.round(clamp(py - gap, topLimit + h, height - 68))
      const outside = v1.z > 1 || v1.z < -1 || px < -edge || px > width + edge || py < 0 || py > height + h
      const hide =
        !landed &&
        (outside || taken.some((p) => Math.abs(p.x - x) < pinWidth + 3 && Math.abs(p.y - y) < h + 4))
      if (label.hidden !== (landed || hide)) label.hidden = landed || hide
      if (hide) continue
      taken.push({ x, y })
      if (target.style.left !== x + 'px') target.style.left = x + 'px'
      if (target.style.top !== y + 'px') target.style.top = y + 'px'
      if (landed && !entry.hasAttribute('data-placed')) entry.setAttribute('data-placed', '')
    }
  }
  let prev = performance.now(),
    quality = 1,
    samples = 0,
    slow = 0
  const target = v(),
    vantage = v()
  function observe(dt) {
    const port = ports[docked],
      resident = port?.userData.resident
    if (!resident || (!visiting && closeUp === 0)) return
    closeUp = state.still ? Number(visiting) : clamp(closeUp + ((visiting ? 1 : -1) * dt) / 1.32, 0, 1)
    if (closeUp === 0) document.body.classList.remove('inspecting')
    const k = ease(closeUp)
    const heading = port.rotation.y + resident.view
    const back = Math.max(
      height < 560 ? 11.55 : docked === 2 ? 9.5 : 8.99,
      (docked === 4 ? 7.86 : 6.44) / ratio,
    )
    target
      .copy(resident.focus)
      .multiplyScalar(port.scale.x)
      .applyQuaternion(port.quaternion)
      .add(port.position)
    vantage
      .set(0, 0, back * port.scale.x)
      .applyAxisAngle(axisX, -0.153)
      .applyAxisAngle(axisY, heading)
      .add(target)
    cam.position.lerp(vantage, k)
    cam.rotation.set(-lerp(tilt, 0.153, k), turn(yaw, heading, k), 0, 'YXZ')
    if (closeUp > 0 && closeUp < 1) dirty = true
  }
  function tick(now) {
    const actualDt = (now - prev) / 1000
    const dt = clamp(actualDt, 0, 0.22)
    prev = now
    if (document.hidden || !state.active) return
    if (weather.tick(dt, renderer.domElement.height)) lighting()
    if (blocked() || visiting || closeUp > 0) keys.clear()
    else update(dt)
    if (!state.active) return
    if (!state.still) airTime += dt
    windTime += dt * (state.still ? 0.09 : 0.6)
    for (const [i, p] of ports.entries()) {
      p.position.y = p.userData.base + Math.sin(airTime * 0.27 + i * 4) * 0.1
      if (p.userData.flow) p.userData.flow.value = windTime
      p.userData.resident?.tick(airTime)
    }
    ship.position.copy(pos)
    ship.position.y += Math.sin(airTime * 0.67) * 0.069
    ship.rotation.y = angle
    prop.rotation.z += dt * (state.still ? 1 : autopilot ? 14 : 4 + Math.abs(velocity))
    offset
      .set(0, (shipHeight - 0.5) * 0.76773 * dist, dist)
      .applyAxisAngle(axisX, -tilt)
      .applyAxisAngle(axisY, yaw)
    cam.position.copy(pos).add(offset)
    cam.rotation.set(-tilt, yaw, 0, 'YXZ')
    observe(dt)
    tug.visible = !visiting && closeUp === 0
    if (!state.still && !blocked() && !banner.matches(':hover,:focus-within'))
      passage = (passage + Math.min(actualDt, 1) / 48) % 1
    // Resets only once the trailing edge is beyond the right edge.
    const drift = state.still ? 0 : passage * distance - offsetX
    const bob = Math.sin(airTime * 0.59) * Math.min(5, innerHeight * 0.005)
    banner.style.transform = 'translate3d(' + drift + 'px,' + bob + 'px,0)'
    tug.position.copy(baseTug)
    tug.position.x += (drift * 7.6773) / innerHeight
    tug.position.y -= (bob * 7.6773) / innerHeight
    tug.userData.prop.rotation.z = airTime * 8
    tug.rotation.y = Math.PI / 2 - Math.atan2(tug.position.x, 10) * 0.35
    // Resizing a canvas erases its drawing buffer. Always do it before drawing this frame.
    if (++samples > 5 && samples < 38 && dt > 0.045) slow++
    if (slow > 9 && quality === 1) {
      quality = 0.68
      const dpr = Math.sqrt(1100000 / (innerWidth * innerHeight))
      if (dpr < renderer.getPixelRatio()) renderer.setPixelRatio(dpr)
      sky.resize(quality)
    }
    cam.updateMatrixWorld()
    for (const p of ports) {
      const resident = p.userData.resident
      if (!resident) continue
      v1.copy(resident.focus).multiplyScalar(p.scale.x).applyQuaternion(p.quaternion).add(p.position)
      resident.coat(
        (2 * resident.scale * p.scale.x * renderer.domElement.height) /
          (0.76773 * Math.max(0.3, cam.position.distanceTo(v1))),
        airTime,
      )
    }
    project()
    sky.render(
      windTime,
      weather.night,
      dirty ||
        !!autopilot ||
        Math.abs(velocity) > 0.05 ||
        !!drag ||
        Math.abs(yaw - targetYaw) > 0.001 ||
        Math.abs(zoom - dist) > 0.01,
    )
    dirty = false
    renderer.render(world, cam)
    if (!ready) {
      ready = true
      document.body.classList.add('rendered')
    }
  }
  resize()
  restoreFlight(readFlight(ports.length))
  lighting()
  renderer.setAnimationLoop(tick)
  return {
    go,
    resume,
    reset,
    pause,
    atmosphere,
    decorate: (id) => {
      const info = ports[4].userData
      if (info.style !== id) {
        info.style = id
        info.decorate(id)
        renderer.shadowMap.needsUpdate = true
      }
    },
    exhibit: ports[0].userData.exhibit,
    hold: (key, pressed) => (pressed ? keys.add(key) : keys.delete(key)),
  }
}
