import * as T from 'three'
import { group, v, TAU } from './geometry'
import { figure, piece, white, gold, ink, cocoa } from './figure'
import { face } from './faces'
import { groom } from './fur'

const { sin, cos, abs, PI } = Math
const { smoothstep, clamp, lerp } = T.MathUtils
const up = v(0, 1, 0)
const beam = 0x9b552e,
  cyan = 0x1deeff
// Scale each character and its props around the feet, in island space.
const residentScale = 0.5
const locations = [
  ['dreamer', 0.82, 4.62, -0.062, 1.0, 0.27],
  ['connector', -2.5, 3.72, 0.42, 0.96, 0.46],
  ['builder', 2.069, 3.134, -0.126, 1.0, 0.133],
  ['creator', 2.82, 4.08, -0.43, 1.03, -0.27],
  ['explorer', -1.68, 6.25, -0.82, 1.03, -0.82],
]
function floor(coast, x, z) {
  const a = Math.atan2(z, x)
  return coast.height(a, Math.hypot(x, z) / coast.edge(a))
}
function shadow(root, coast, scale) {
  const width = 4.58 * scale,
    depth = 2.89 * scale
  const geom = new T.PlaneGeometry(width, depth, 12, 10)
  const pos = geom.attributes.position,
    uv = geom.attributes.uv
  const color = []
  for (let j = 0; j < uv.count; j++) {
    const r = Math.hypot(uv.getX(j) - 0.5, uv.getY(j) - 0.5) * 2
    color.push(0.043, 0.019, 0.013, 0.74 * (1 - smoothstep(r, 0.18, 1)))
  }
  geom.setAttribute('color', new T.Float32BufferAttribute(color, 4))
  const patch = new T.Mesh(
    geom,
    new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }),
  )
  root.add(patch)
  patch.raycast = () => {}
  return (x, z) => {
    patch.position.set(x, 0, z)
    for (let j = 0; j < pos.count; j++) {
      const dx = (uv.getX(j) - 0.5) * width,
        dz = (0.5 - uv.getY(j)) * depth
      pos.setXYZ(j, dx, floor(coast, x + dx, z + dz) + 0.093, dz)
    }
    pos.needsUpdate = true
    geom.computeBoundingSphere()
  }
}

// The painted strokes and the tip of the brush follow the same curve.
// Only upload a new canvas when a visible stroke has changed.
function painting(easel) {
  const page = document.createElement('canvas')
  page.width = 256
  page.height = 192
  const ctx = page.getContext('2d')
  const map = new T.CanvasTexture(page)
  map.colorSpace = T.SRGBColorSpace
  const canvas = new T.Mesh(
    new T.PlaneGeometry(1.76, 1.32),
    new T.MeshStandardMaterial({ map, roughness: 1, emissive: 0x262220, emissiveMap: map }),
  )
  canvas.position.set(0, 1.76, 0.123)
  easel.add(canvas)
  const paint = ['#ffca53', '#f87c56', '#e65884', '#985faa', '#525293', '#2d507e', '#268786', '#3ba8aa']
  function point(t, i) {
    return [48 + 167 * (i % 2 ? 1 - t : t), 49 + 14 * i + 15 * sin(t * 3.9 + i * 0.62) - 34 * sin(PI * t)]
  }
  let last = -1
  return (t) => {
    const cycle = (t * 0.72 + 3.55) % 10
    const index = Math.min(7, Math.floor(cycle)),
      p = clamp(cycle - index, 0, 1)
    const step = Math.floor(Math.min(8, cycle) * 18)
    if (last !== step) {
      last = step
      ctx.fillStyle = '#fff3d8'
      ctx.fillRect(0, 0, 256, 192)
      ctx.fillStyle = '#ffb537'
      ctx.beginPath()
      ctx.arc(74, 49, 23, 0, TAU)
      ctx.fill()
      ctx.lineCap = 'round'
      for (let i = 0; i <= index; i++) {
        ctx.strokeStyle = paint[i]
        ctx.lineWidth = 22
        ctx.beginPath()
        for (let k = 0; k <= 24; k++) ctx.lineTo(...point((k / 24) * (i === index ? p : 1), i))
        ctx.stroke()
      }
      map.needsUpdate = true
    }
    const [x, y] = point(p, index)
    const rest = smoothstep(cycle, 8, 8.9) * (1 - smoothstep(cycle, 9, 10))
    return v(((x - 128) * 1.76) / 256, 1.76 + ((96 - y) * 1.32) / 192, 0.14 + 0.32 * rest)
  }
}
function paint({ root, head, body, arms: [left, right] }) {
  const easel = piece(
    root,
    (b) => {
      for (const k of [-1, 1]) {
        b.rod(beam, [k * 0.668, -0.22, 0], [k * 0.212, 2.561, 0], 0.06)
        b.box(cocoa, k * 0.924, 1.76, 0.075, 0.078, 1.43, 0.105)
        b.box(beam, 0, 1.76 + k * 0.685, 0.075, 1.886, 0.078, 0.117)
      }
      b.rod(beam, [0, -0.22, -0.781], [0, 2.516, -0.032], 0.06)
      b.box(white, 0, 1.76, 0.034, 1.805, 1.354, 0.163)
      b.box(beam, 0, 1.029, 0.118, 2.01, 0.084, 0.272)
      b.box(gold, 0, 2.442, 0.135, 0.303, 0.141, 0.119)
    },
    -1.938,
    0,
    -0.023,
    0.842,
  )
  const stroke = painting(easel)
  const brush = piece(left.hand, (b) => {
    b.rod(cocoa, [0, -0.31, 0], [0, 0.505, 0], 0.046, 0.054, 12)
    b.cyl(0xb7b4cf, 0, 0.384, 0, 0.074, 0.068, 0.173, 14)
    b.egg(0x633329, 0, 0.542, 0, 0.107, 0.144, 0.104)
    b.silk = true
    b.plume(
      [
        [0, 0.467, 0],
        [0, 0.657, 0],
        [0, 0.837, 0],
      ],
      0.128,
      0.119,
      [0x128eff, 0xff249e, gold],
    )
  })
  const palette = piece(
    right.hand,
    (b) => {
      b.egg(0xd58a33, 0, 0, 0, 0.502, 0.338, 0.064)
      b.egg(white, 0, 0.024, 0.012, 0.488, 0.319, 0.065)
      for (const [j, c] of [0xff4095, 0x1d9cff, 0xffb000, 0x8a33ed, 0x12d7c0].entries())
        b.egg(c, 0.332 * cos(j * 1.12), 0.205 * sin(j * 1.12), 0.075, 0.079, 0.066, 0.044)
      b.egg(0x9c543b, 0.205, -0.116, 0.076, 0.067, 0.049, 0.012)
    },
    -0.039,
    0.154,
    0.169,
  )
  palette.rotation.set(-0.619, 0, 0.26)
  return (t) => {
    const tip = stroke(t).applyQuaternion(easel.quaternion).add(easel.position)
    tip.y -= body.position.y
    const wrist = v(-0.848 + 0.117 * sin(2.3 * t), 1.439 + 0.177 * cos(t * 2.1), 0.622)
    const direction = tip.clone().sub(wrist).normalize()
    wrist.copy(tip).addScaledVector(direction, -0.816)
    left.reach(wrist.x, wrist.y, wrist.z, 0.175)
    brush.quaternion.setFromUnitVectors(up, direction)
    right.reach(0.809, 1.31 + 0.055 * sin(t * 2.18), 0.649)
    head.rotation.y = -0.27 + 0.115 * sin(t * 2.17) + 0.242 * Math.pow(Math.max(0, cos(t * 0.756)), 9)
    head.rotation.z = 0.065 * cos(t * 2.61)
    head.rotation.x = 0.105 + 0.068 * sin(t * 0.87)
  }
}
function greet({ head, arms: [left, right] }) {
  const mic = piece(left.hand, (b) => {
    b.cyl(ink, 0, 0.021, 0, 0.088, 0.065, 0.641, 16)
    b.egg(0x332736, 0, 0.392, 0, 0.171, 0.196, 0.169)
    for (const j of [-1, 0, 1])
      b.ring(0x534451, 0, 0.386 + 0.067 * j, 0, j ? 0.158 : 0.169, 0.011, [PI / 2, 0, 0])
    b.cyl(gold, 0, 0.213, 0, 0.102, 0.095, 0.044, 16)
  })
  piece(right.hand, (b) => {
    for (let i = -1; i <= 1; i++)
      b.egg(0xffb298, i * 0.113, 0.209, 0, 0.062, 0.154 - 0.022 * abs(i), 0.085, -i * 0.22)
  })
  return (t) => {
    const wave = 0.52 + 0.48 * cos(t * 1.38)
    const a = sin(t * 6) * wave
    left.reach(-0.571, 1.924 + 0.045 * sin(5.12 * t), 0.948)
    mic.rotation.z = -0.369 + 0.071 * sin(4 * t)
    right.reach(1.273 + 0.214 * a, 1.93 + 0.267 * wave - 0.058 * a * a, 0.386, 0.372)
    right.hand.rotation.z = -0.373 - 0.427 * a
    head.rotation.set(0.028 * sin(4 * t), -0.075 + 0.203 * sin(1.24 * t), 0.064 * cos(2.76 * t))
  }
}

function build({ root, head, arms: [left, right], body }) {
  // A bent gunwale section lashed to the bow of the existing sailboat.
  const bolt = v(-1.124, 0.736, 0.669)
  const rail = piece(root, (b) => {
    const end = bolt.clone()
    for (let i = 0; i < 4; i++) {
      const y = 0.43 + i * 0.102
      b.line(
        i % 2 ? 0xc17b43 : 0x985129,
        0.061,
        [end.x, y, end.z],
        [-1.685, y, 0.544],
        [-2.609, y, 0.062],
        [-3.693, y, -0.155],
      )
    }
    for (let i = 0; i < 3; i++) {
      const x = end.x - i * 0.742,
        z = [0.651, 0.479, 0.058][i]
      b.box(0x573932, x, 0.343, z, 0.133, 1.056, 0.171)
      b.egg(gold, x, 0.71, z + 0.094, 0.056)
      b.rod(beam, [x, 0.478, z], [x, 0.42, z - 1.363], 0.078)
    }
    b.cyl(0xe5ac61, end.x, 0.816, end.z, 0.047, 0.047, 0.189, 10)
    b.cyl(0xffe0a7, end.x, 0.913, end.z, 0.097, 0.097, 0.036, 12)
  })
  const mallet = piece(left.hand, (b) => {
    b.rod(beam, [0, -0.218, 0], [0, 0.69, 0], 0.056, 0.049, 12)
    b.cyl(0x323357, 0, 0.607, 0, 0.148, 0.148, 0.415, 12, [0, 0, PI / 2])
    for (const k of [-1, 1]) b.cyl(cyan, 0.158 * k, 0.607, 0, 0.149, 0.149, 0.036, 12, [0, 0, PI / 2])
  })
  const tablet = piece(
    right.hand,
    (b) => {
      b.soft(0x111832, 0, 0, 0, 0.684, 0.777, 0.073, 0.032)
      b.box(0x01466a, 0, 0.004, 0.038, 0.625, 0.705, 0.02)
      for (const k of [-1, 1]) {
        b.box(cyan, k * 0.317, 0, 0.053, 0.024, 0.711, 0.03)
        b.box(cyan, 0, k * 0.35, 0.053, 0.634, 0.025, 0.03)
      }
      b.ring(cyan, -0.084, 0.081, 0.074, 0.109, 0.02)
      b.line(
        cyan,
        0.015,
        [-0.237, -0.154, 0.069],
        [-0.009, -0.147, 0.069],
        [0.098, 0.018, 0.069],
        [0.264, 0.019, 0.069],
      )
      b.box(cyan, 0.121, -0.227, 0.068, 0.221, 0.019, 0.031)
      for (const k of [-1, 1]) {
        b.line(cyan, 0.011, [0.279 * k, 0.239, 0.073], [0.141 * k, 0.239, 0.073], [0.092 * k, 0.173, 0.073])
        b.egg(cyan, 0.279 * k, 0.239, 0.075, 0.022)
        b.egg(cyan, 0.279 * k, -0.235, 0.075, 0.022)
        b.rod(cyan, [-0.204, 0.096 * k, 0.07], [-0.28, 0.096 * k, 0.07], 0.012)
      }
    },
    -0.026,
    0.061,
    0.207,
  )
  tablet.rotation.set(-0.526, -0.161, -0.166)
  return (t) => {
    t += 1.352
    const read = Math.pow(Math.max(0, cos(t * 1.219)), 4)
    const swing = (1 - read) * Math.pow(0.5 + 0.5 * cos(t * 3.657), 2.68)
    const a = 0.357 + 1.214 * swing
    mallet.rotation.z = a
    left.reach(lerp(-1.069, bolt.x + 0.607, swing), lerp(1.595, 1.134, swing) - body.position.y, 0.669, 0.134)
    right.reach(0.785, 1.223 + 0.442 * read, 0.754)
    tablet.rotation.x = -0.559 + 0.303 * read
    head.rotation.set(
      0.091 + 0.19 * swing + 0.089 * read,
      -0.183 + 0.691 * read + 0.04 * sin(1.6 * t),
      -0.045 * swing,
    )
    rail.position.y = -0.016 * swing
  }
}
// A folded tabbed sketchbook stays tucked into the right arm while the other
// hand snips a sheet. The blades share one pivot and rotate in opposite directions.
function craft({ body, head, arms: [left, right] }) {
  const folder = piece(
    body,
    (b) => {
      for (const [i, c] of [0xd94367, 0xfdaf32, 0x456c77].entries()) {
        b.box(0xffe4ba, 0, 0.054 - i * 0.036, 0.084 * i, 0.657, 0.871, 0.082)
        b.box(c, -0.347, 0.042 - i * 0.036, 0.084 * i, 0.035, 0.94, 0.106)
        b.box(c, 0, 0.012 - i * 0.036, 0.048 + 0.084 * i, 0.724, 0.862, 0.041)
      }
      for (const [i, c] of [0xff47a5, 0xffab17, 0xff8334, 0x6bca4a].entries())
        b.box(c, -0.279 + 0.17 * i, 0.514, 0.064, 0.124, 0.176, 0.028, [0, 0, 0.06 * sin(i * 8)])
      b.egg(gold, -0.256, 0.292, 0.246, 0.034)
      b.box(0x7c4526, 0, -0.184, 0.255, 0.724, 0.102, 0.049)
      b.box(gold, 0.129, -0.184, 0.284, 0.114, 0.117, 0.034)
    },
    0.648,
    1.716,
    0.65,
  )
  const paper = piece(folder, (b) => {
    b.box(0xffba58, -0.467, 0.101, 0.062, 0.467, 0.32, 0.009, [0, 0, 0.08])
    b.star(0xfff4bb, -0.533, 0.101, 0.071, 0.131)
  })
  const pivot = group(left.hand, 0.082, 0.236, 0.148)
  const scissors = [-1, 1].map((k) =>
    piece(
      pivot,
      (b) => {
        b.ring(0x371c46, 0.081 * k, -0.237, 0, 0.125, 0.035)
        b.ring(0x81589d, 0.081 * k, -0.237, 0.011, 0.104, 0.014)
        b.rod(0x504362, [0.045 * k, -0.144, 0], [0, 0, 0], 0.036)
        b.egg(0xb3b5c9, 0, 0.218, 0, 0.04, 0.286, 0.022)
        b.egg(white, -0.019, 0.23, 0.014, 0.012, 0.204, 0.013)
        b.egg(0x30203d, 0, 0, 0.043, 0.042)
        b.egg(0xffd391, 0, 0, 0.076, 0.021)
      },
      0,
      0,
      k * 0.026,
    ),
  )
  piece(body, (b) => {
    b.line(
      0x342549,
      0.043,
      [0.305, 1.41, -0.49],
      [0.996, 2.37, -0.46],
      [1.447, 3.473, -0.051],
      [1.171, 3.829, 0.26],
    )
    b.cyl(0x34254d, 1.184, 3.846, 0.274, 0.083, 0.098, 0.215, 21, [0, 0, -0.519])
    b.cyl(0x372e52, 1.095, 3.661, 0.31, 0.12, 0.305, 0.298, 24, [0, 0, -0.52])
    b.cyl(0x55f9ff, 1.016, 3.517, 0.31, 0.279, 0.287, 0.042, 24, [0, 0, -0.52])
    b.egg(0xe8ffff, 1.016, 3.502, 0.31, 0.136, 0.065, 0.151, -0.511)
  })
  return (t) => {
    const tick = t % 6.12
    const cut = smoothstep(tick, 1.09, 2.37) * (1 - smoothstep(tick, 4.13, 5.52))
    const angle = 0.172 + 0.133 * cos(t * 8.16)
    left.reach(-0.879 + 0.646 * cut, 1.592 - 0.093 * cut + 0.043 * sin(t * 2), 0.733 + 0.108 * cut, 0.316)
    pivot.rotation.z = 0.633 - 1.682 * cut
    scissors[0].rotation.z = -angle
    scissors[1].rotation.z = angle
    right.reach(0.591 + 0.207 * cut, 1.524, 0.97, 0.358)
    folder.rotation.z = -0.35 + 0.211 * cut
    folder.rotation.y = -0.12
    folder.position.x = 0.726 + 0.135 * cut
    folder.position.z = 0.633 + 0.138 * cut
    paper.position.x = -0.12 * cut
    head.rotation.set(0.044 + 0.157 * cut, 0.094 * sin(t * 1.21) - 0.08 * cut, 0.046 * cos(t * 2.4))
  }
}

function walk({ root, body, head, feet, arms: [left, right] }, coast, shade) {
  const lens = piece(right.hand, (b) => {
    b.cyl(0x5c2d18, 0, 0.071, 0, 0.064, 0.079, 0.568)
    b.ring(cocoa, 0, 0.62, 0, 0.355, 0.064)
    b.ring(gold, 0, 0.62, 0.044, 0.328, 0.019)
    b.line(white, 0.022, [-0.257, 0.598, 0.076], [-0.204, 0.763, 0.076], [-0.108, 0.857, 0.076])
  })
  const glass = new T.Mesh(
    new T.CircleGeometry(0.318, 26),
    new T.MeshBasicMaterial({
      color: 0x8edfff,
      opacity: 0.37,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  glass.position.y = 0.62
  lens.add(glass)
  piece(left.hand, (b) => {
    b.box(0xc4843e, 0, 0.069, 0.114, 0.473, 0.562, 0.082)
    b.box(0xffdda3, 0, 0.069, 0.166, 0.426, 0.52, 0.036)
    b.egg(0x688829, 0, 0.094, 0.191, 0.073, 0.163, 0.019, -0.559)
    b.line(0x354621, 0.009, [-0.089, -0.064, 0.219], [0, 0.085, 0.219], [0.07, 0.183, 0.219])
  })
  const x0 = -4.1,
    z0 = 4.87,
    x1 = 0.58,
    z1 = 7.37
  const length = Math.hypot(x1 - x0, z1 - z0)
  const heading = Math.atan2(x1 - x0, z1 - z0)
  // Walk the same trail at the original cadence, with shorter steps.
  const scale = root.scale.x
  const cycles = Math.max(1, Math.round(5 / scale))
  const stride = length / (4 * cycles * scale)
  const stop = (5.88 * cycles) / 5,
    legTime = stop + 2.92
  return (t) => {
    const lap = (t + stop + 1.03) % (2 * legTime),
      back = lap >= legTime
    const u = lap % legTime
    const travel = clamp(u / stop, 0, 1),
      phase = travel * TAU * cycles
    const moving = smoothstep(u, 0, 0.36) * (1 - smoothstep(u, stop - 0.36, stop))
    const inspect = smoothstep(u, stop, stop + 0.65) * (1 - smoothstep(u, stop + 1.46, stop + 2.31))
    const fraction = back ? 1 - travel : travel
    const x = lerp(x0, x1, fraction),
      z = lerp(z0, z1, fraction)
    const y = floor(coast, x, z)
    root.position.set(x, y + 0.008, z)
    shade(x, z)
    const glance = -0.77 + 0.19 * sin(t * 1.325)
    const turn = smoothstep(u, stop - 0.25, stop + 0.69),
      depart = smoothstep(u, legTime - 0.81, legTime)
    root.rotation.y = lerp(lerp(heading - (back ? PI : 0), glance, turn), heading - (back ? 0 : PI), depart)
    for (const [j, k] of [-1, 1].entries()) {
      const swing = k * sin(phase) * moving
      const step = ((k * Math.asin(sin(phase)) * stride * 2) / PI) * moving
      const dz = step * 1.01,
        dx = k * 0.425
      const a = root.rotation.y
      const footX = x + scale * (dx * cos(a) + dz * sin(a))
      const footZ = z + scale * (dz * cos(a) - dx * sin(a))
      const delta = (floor(coast, footX, footZ) - y) / scale
      feet[j](dz, Math.max(0, k * cos(phase)) * 0.16 * moving + clamp(delta, -0.15, 0.15), -0.134 * swing)
    }
    body.position.y += 0.053 * abs(cos(phase)) * moving
    head.rotation.set(
      0.064 + 0.172 * inspect,
      -0.52 * (back ? -1 : 1) * moving + 0.141 * sin(t * 1.613),
      0.079 * inspect,
    )
    left.reach(-0.829, 1.377 + 0.108 * moving * cos(phase), 0.537 + 0.232 * sin(phase) * moving)
    right.reach(
      0.946 - 0.401 * inspect,
      1.522 + 0.424 * inspect,
      0.554 + 0.527 * inspect - 0.196 * sin(phase) * moving,
    )
    lens.rotation.z = -0.308 + 0.416 * inspect + 0.054 * sin(phase) * moving
  }
}
const scenes = { dreamer: paint, connector: greet, builder: build, creator: craft, explorer: walk }
export function installResident(port, index, coast) {
  if (!locations[index]) return
  const [id, x, z, angle, relativeSize, view] = locations[index],
    scale = relativeSize * residentScale,
    y = floor(coast, x, z)
  const root = group(port, x, y, z, angle)
  root.name = id
  root.scale.setScalar(scale)
  const shade = shadow(port, coast, scale)
  shade(x, z)
  const doll = figure(root, id)
  for (const [j, k] of [-1, 1].entries()) {
    const dx = k * 0.425 * scale
    const ground = floor(coast, x + dx * cos(angle), z - dx * sin(angle))
    const path = index === 0 && k === -1
    doll.feet[j](0, (ground - y) / scale + (path ? 0.051 : -0.039))
  }
  const blink = face(doll, id)
  const action = scenes[id](doll, coast, shade)
  let last = -1
  port.userData.resident = {
    id,
    view,
    scale,
    coat: groom(root),
    focus: v(
      x - scale * (index === 0 ? 0.812 : index === 2 ? 0.591 : 0),
      y + scale * (index === 2 ? 2.34 : 2.064),
      z,
    ),
    tick(t) {
      if (t === last) return
      last = t
      doll.body.position.y = 0.027 * sin(t * 2.5 + index * 1.74)
      action(t)
      blink(t)
      if (index === 4)
        this.focus.lerpVectors(v(x, y + 1.962 * scale, z), root.position.clone().add(v(0, 2 * scale, 0)), 0.626)
    },
  }
  port.userData.resident.tick(0)
}
