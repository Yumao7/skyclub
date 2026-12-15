import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { plush, finishSurface, fabric, enamel } from './fur'
import { Batch, group, v, TAU } from './geometry'
const { sin, cos, PI } = Math
const sphere = new T.SphereGeometry(1, 16, 10)
const fine = new T.SphereGeometry(1, 30, 20)
const up = v(0, 1, 0)
export const white = 0xfff9ef,
  ink = 0x251834,
  gold = 0xffad20,
  cocoa = 0x6a392a
const faceShape = new T.SphereGeometry(1, 58, 36)

// Inexpensive rounded parts for the residents. Each rigid part is baked once,
// including its embroidery, buttons and trim. No textures or extra network calls.

// Collapse repeated triangle corners while retaining hard edges, UV seams
// and per-part colours. Do this after sampling the triangle soup for fur.
function indexParts(geometry, sections) {
  const attrs = Object.values(geometry.attributes)
  const idx = [],
    selected = []
  let offset = 0
  for (const [start, indices] of sections) {
    while (offset < start) {
      idx.push(selected.length)
      selected.push(offset++)
    }
    const table = []
    for (const source of indices) {
      if (table[source] === undefined) {
        table[source] = selected.length
        selected.push(offset)
      }
      idx.push(table[source])
      offset++
    }
  }
  while (offset < attrs[0].count) {
    idx.push(selected.length)
    selected.push(offset++)
  }
  for (const [key, attr] of Object.entries(geometry.attributes)) {
    const size = attr.itemSize,
      data = new Float32Array(selected.length * size)
    for (let i = 0; i < selected.length; i++) {
      for (let j = 0; j < size; j++) data[i * size + j] = attr.array[selected[i] * size + j]
    }
    geometry.setAttribute(key, new T.BufferAttribute(data, size))
  }
  geometry.setIndex(idx)
}
export class Detail extends Batch {
  sections = []
  add(g, ...args) {
    if (g.index && !g.userData.keepSeam) this.sections.push([this.pos.length / 3, g.index.array])
    super.add(g, ...args)
  }
  patches = []
  finishType = 0
  cover(length, fn, flow = null, density = 4700) {
    const start = this.pos.length
    fn()
    this.patches.push({ start, end: this.pos.length, length, flow, density })
  }
  soft(c, x, y, z, w, h, d, r, rotation) {
    this.add(new RoundedBoxGeometry(w, h, d, 2, r), c, [x, y, z], [1, 1, 1], rotation)
  }
  egg(c, x, y, z, w, h = w, d = w, rz = 0, ry = 0) {
    this.add(
      w > 1 ? faceShape : w > 0.48 || this.finishType === enamel ? fine : sphere,
      c,
      [x, y, z],
      [w, h, d],
      [0, ry, rz],
      0.1,
    )
  }
  line(c, r, ...pts) {
    const path = new T.CatmullRomCurve3(pts.map((p) => v(...p)))
    this.add(
      new T.TubeGeometry(path, Math.max(6, pts.length * (r > 0.065 ? 5 : 3)), r, r > 0.06 ? 14 : 8),
      c,
      [0, 0, 0],
    )
  }
  // A swept, flattened lock with a curved spine and individually dyed tips.
  plume(points, radius, depth, colors, length = 0) {
    const path = new T.CatmullRomCurve3(points.map((p) => v(...p)))
    const hair = this.silk && !length
    const pos = [],
      rgb = [],
      index = [],
      tangent = [],
      n = hair ? 30 : 16,
      m = hair ? 20 : 12
    const lustre = []
    const dye = colors.map((c) => new T.Color(c))
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        step = hair ? path.getUtoTmapping(t) : t
      const p = path.getPoint(step),
        dir = path.getTangent(step)
      const side = v(-dir.y, dir.x, 0).normalize(),
        out = v().crossVectors(dir, side).normalize()
      const s = Math.max(
        0.003,
        Math.pow(sin(PI * Math.pow(t, 0.79)), hair ? 1.03 : 0.74) * (1.14 - 0.355 * t),
      )
      const k = t * (dye.length - 1),
        j = Math.floor(k)
      const tint = dye[j].clone().lerp(dye[Math.min(j + 1, dye.length - 1)], k - j)
      for (let a = 0; a < m; a++) {
        tangent.push(dir.x, dir.y, dir.z)
        const angle = (TAU * a) / m
        lustre.push(t, a / m)
        const pt = p
          .clone()
          .addScaledVector(side, radius * cos(angle) * s)
          .addScaledVector(out, depth * sin(angle) * s)
        pos.push(pt.x, pt.y, pt.z)
        const f =
          0.86 + 0.125 * sin(angle) + 0.09 * Math.cos(4 * angle + 0.5) + 0.08 * sin(8 * angle - 0.49 * t)
        rgb.push(f * tint.r, f * tint.g, f * tint.b)
        if (i < n) {
          const q = i * m + a,
            r = i * m + ((a + 1) % m)
          index.push(q, r, q + m, r, r + m, q + m)
        }
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setIndex(index)
    g.userData.keepSeam = hair
    g.computeVertexNormals()
    const start = this.rgb.length
    this.add(g, white, [0, 0, 0])
    let k = start
    const tangents = new Float32Array(index.length * 3)
    for (const id of index)
      for (let j = 0; j < 3; j++) {
        tangents[k - start] = tangent[id * 3 + j]
        this.rgb[k++] = rgb[id * 3 + j]
      }
    if (hair) {
      // Keep the angle continuous across the closing meridian.
      const coord = new Float32Array(index.length * 2)
      for (let j = 0; j < index.length; j++) {
        const a = lustre[index[j] * 2 + 1]
        coord[j * 2] = lustre[index[j] * 2]
        coord[j * 2 + 1] = a === 0 && Math.floor(j / 6) % m === m - 1 ? 1 : a
      }
      this.patches.push({ start, end: k, length: 0.071, flow: { tangents, coord }, density: 2600 })
    } else if (length > 0) this.patches.push({ start, end: k, length, flow: { tangents }, density: 6110 })
  }
  star(c, x, y, z, r) {
    const point = (k) =>
      new T.Vector2(
        sin((k * PI) / 5) * r * (k % 2 ? 0.56 : 0.938),
        cos((k * PI) / 5) * r * (k % 2 ? 0.56 : 0.938),
      )
    const shape = new T.Shape()
    const first = point(9).lerp(point(0), 0.5)
    shape.moveTo(first.x, first.y)
    for (let i = 0; i < 10; i++) {
      const a = point(i),
        q = a.clone().lerp(point(i + 1), 0.5)
      shape.quadraticCurveTo(a.x, a.y, q.x, q.y)
    }
    this.add(
      new T.ExtrudeGeometry(shape, {
        depth: 0.007,
        bevelSize: r * 0.06,
        bevelThickness: r * 0.06,
        bevelSegments: 3,
        curveSegments: 5,
      }),
      c,
      [x, y, z],
    )
  }
  finish(root, mat = plush) {
    const mesh = super.finish(root, mat)
    finishSurface(mesh, this.patches, this.finishType)
    indexParts(mesh.geometry, this.sections)
    // The world caches shadows. Moving characters use a terrain-following contact shadow.
    mesh.castShadow = false
    return mesh
  }
}
export function piece(parent, build, x = 0, y = 0, z = 0, turn = 0) {
  const pivot = group(parent, x, y, z, turn),
    b = new Detail()
  build(b)
  b.finish(pivot)
  return pivot
}
const colors = {
  connector: [0xffb298, 0xeb3627, 0x5c342a, 0xef3525, 0xff663f],
  dreamer: [0xffdfc2, 0xfff1d7, 0x8c146f, 0x962385, 0xffac22],
  builder: [0x69baff, 0x263454, 0x202f59, 0x2b3967, 0x00f7ff],
  explorer: [0xbae97c, 0x6a8434, 0x51442c, 0x607830, 0xffc160],
  creator: [0xdca4fc, 0xffe7d0, 0x492458, 0x713797, 0xf9c4f5],
}

// A limb links two local-space joints, with the cuff at the distal end.
function bridge(parent, build) {
  const node = piece(parent, build),
    delta = v()
  return (p, q) => {
    delta.subVectors(q, p)
    node.position.copy(p)
    node.scale.y = delta.length()
    node.quaternion.setFromUnitVectors(up, delta.normalize())
  }
}
function arm(body, k, id) {
  const [skin, shirt, , , trim] = colors[id]
  const cuff = {
    connector: 0xbb241b,
    dreamer: 0xffae1a,
    builder: 0x172241,
    explorer: 0x56672c,
    creator: 0x682889,
  }[id]
  const shoulder = v(0.655 * k, 1.644, 0)
  const sleeve = bridge(body, (b) => {
    b.finishType = fabric
    b.egg(shirt, 0, 0.5, 0, 0.288, 0.908, 0.283)
    b.cyl(shirt, 0, 0.51, 0, 0.238, 0.223, 0.842, 24)
  })
  const lower = bridge(body, (b) => {
    b.finishType = fabric
    b.egg(shirt, 0, 0.39, 0, 0.274, 0.813, 0.273)
    b.cyl(cuff, 0, 0.78, 0, 0.205, 0.235, 0.32, 24)
    for (let i = 0; i < 16; i++) {
      const a = (TAU * i) / 16
      b.rod(cuff, [cos(a) * 0.231, 0.682, sin(a) * 0.231], [cos(a) * 0.205, 0.919, sin(a) * 0.205], 0.009)
    }
    b.cyl(id === 'builder' ? trim : shirt, 0, 0.68, 0, 0.232, 0.235, 0.046, 16)
    if (id === 'creator') for (let n = 1; n < 4; n++) b.cyl(0xf6ccad, 0, n * 0.134, 0, 0.26, 0.26, 0.024, 16)
    if (id === 'dreamer') b.egg(0xff47a3, 0, 0.41, 0.226, 0.11, 0.18, 0.04)
  })
  const hand = piece(body, (b) => {
    b.cover(
      0.023,
      () => {
        b.egg(skin, 0, 0, 0, 0.19, 0.207, 0.163)
        b.egg(skin, -k * 0.119, 0.066, 0.083, 0.105, 0.123, 0.093)
        for (let j = -1; j <= 1; j++)
          b.egg(skin, j * 0.08, 0.115, 0, 0.076, 0.128 - 0.018 * Math.abs(j), 0.112)
      },
      null,
      5500,
    )
  })
  const elbow = v()
  return {
    hand,
    reach(x, y, z, bend = 0.29) {
      hand.position.set(x, y, z)
      elbow.lerpVectors(shoulder, hand.position, 0.49)
      elbow.x += k * bend
      elbow.y -= 0.24
      elbow.z += 0.041
      sleeve(shoulder, elbow)
      lower(elbow, hand.position)
    },
  }
}

function leg(root, k, id) {
  const [, , pants, boot, trim] = colors[id]
  const hip = v(0.336 * k, 0.99, 0),
    ankle = v()
  const link = bridge(root, (b) => {
    b.finishType = fabric
    b.egg(pants, 0, 0.24, 0, 0.366, 0.72, 0.337)
    b.cyl(pants, 0, 0.557, 0, 0.229, 0.301, 0.246, 24)
    b.cyl(white, 0, 0.82, 0, 0.186, 0.196, 0.23, 14)
    b.cyl(trim, 0, 0.816, 0, 0.194, 0.197, 0.067, 14)
  })
  const shoe = piece(
    root,
    (b) => {
      b.egg(boot, 0, 0.255, 0.047, 0.316, 0.239, 0.387)
      b.egg(id === 'builder' ? 0x34426b : white, 0, 0.177, 0.27, 0.302, 0.154, 0.252)
      b.egg(white, 0, 0.104, 0.117, 0.338, 0.097, 0.461)
      b.egg(id === 'builder' ? trim : boot, 0, 0.05, 0.115, 0.327, 0.051, 0.443)
      for (let i = 0; i < 3; i++) {
        const z = 0.346 - i * 0.065,
          y = 0.254 + 0.24 * Math.sqrt(1 - ((z - 0.047) / 0.387) ** 2)
        b.line(
          id === 'builder' ? trim : white,
          0.021,
          [-0.127, y - 0.012, z],
          [0, y + 0.009, z + 0.006],
          [0.127, y - 0.012, z],
        )
      }
      if (id === 'dreamer') b.star(gold, k * 0.26, 0.24, 0.15, 0.12)
    },
    0,
    0,
    0,
    k * 0.16,
  )
  shoe.scale.set(1.135, 1, 1.08)
  return (z = 0, lift = 0, pitch = 0) => {
    shoe.position.set(k * 0.425, lift, z)
    shoe.rotation.x = pitch
    ankle.set(k * 0.425, 0.315 + lift, z)
    link(hip, ankle)
  }
}

function jacket(body, id) {
  const [, shirt, pants, , trim] = colors[id]
  const hem = {
    connector: 0xbd271a,
    dreamer: 0xffd1bc,
    builder: 0x161f42,
    explorer: 0x4d6026,
    creator: 0xffd5b5,
  }[id]
  const coat = piece(body, (b) => {
    b.finishType = fabric
    b.egg(pants, 0, 0.899, 0, 0.652, 0.269, 0.422)
    b.egg(shirt, 0, 1.415, 0, 0.752, 0.693, 0.743)
    const cloth = new T.LatheGeometry(
      [
        [0.61, 0.916],
        [0.771, 0.945],
        [0.798, 1.012],
        [0.801, 1.041],
        [0.776, 1.173],
        [0.748, 1.433],
        [0.732, 1.528],
        [0.748, 1.6],
        [0.717, 1.71],
        [0.654, 1.803],
        [0.552, 1.924],
        [0.285, 2.121],
      ].map(([x, y]) => new T.Vector2(x, y)),
      48,
    )
    b.add(cloth, shirt, [0, 0, 0])
    b.cyl(hem, 0, 0.943, 0, 0.779, 0.764, 0.118, 48)
    for (const height of [0.892, 0.999]) b.ring(hem, 0, height, 0, 0.762, 0.022, [PI / 2, 0, 0])
    b.egg(shirt, 0, 1.993, -0.194, 0.854, 0.349, 0.684)
    for (let j = -13; j <= 13; j++) {
      const a = j * 0.114
      b.rod(hem, [0.768 * sin(a), 0.884, 0.768 * cos(a)], [0.778 * sin(a), 0.99, 0.778 * cos(a)], 0.008)
    }
    if (id === 'creator') {
      b.egg(0x4a235c, 0, 1.981, 0, 0.743, 0.273, 0.742)
      b.cyl(0x4e225d, 0, 1.941, 0, 0.676, 0.621, 0.245, 36)
      for (let j = -8; j <= 8; j++) {
        const a = j * 0.137
        b.rod(
          0x673677,
          [0.684 * sin(a), 1.88, 0.732 * cos(a)],
          [0.681 * sin(a), 2.065, 0.731 * cos(a)],
          0.016,
        )
      }
      b.egg(0x56345d, 0, 1.305, 0.599, 0.617, 0.485, 0.179)
      b.soft(0x48264e, 0, 1.244, 0.667, 1.235, 0.804, 0.224, 0.096)
      b.soft(0x633963, 0, 1.237, 0.712, 1.18, 0.753, 0.174, 0.083)
      b.soft(0x44244c, 0, 1.193, 0.82, 0.784, 0.362, 0.132, 0.055)
      b.soft(0x56305c, 0, 1.203, 0.855, 0.742, 0.316, 0.083, 0.041)
      b.rod(ink, [-0.26, 1.386, 0.83], [-0.345, 1.576, 0.809], 0.029)
      b.rod(gold, [-0.345, 1.576, 0.809], [-0.361, 1.631, 0.798], 0.03)
      for (const k of [-1, 1]) {
        b.line(0xffc69d, 0.124, [0, 1.596, 0.722], [k * 0.252, 1.795, 0.739], [k * 0.552, 2.023, 0.497])
        b.rod(0x55325b, [k * 0.413, 1.56, 0.734], [k * 0.596, 1.939, 0.552], 0.076)
        b.egg(gold, k * 0.424, 1.57, 0.801, 0.041)
      }
      return
    }
    if (id === 'connector') {
      b.soft(white, 0, 1.292, 0.794, 0.331, 0.675, 0.062, 0.021)
      b.rod(0xcd9672, [0, 1.711, 0.836], [0, 1.4, 0.836], 0.014)
      b.egg(0xffdfbb, 0, 1.426, 0.842, 0.039, 0.077, 0.024)
      for (const k of [-1, 1]) {
        b.rod(0x982418, [k * 0.18, 0.91, 0.802], [k * 0.18, 1.705, 0.756], 0.028)
        b.line(
          0xb11c17,
          0.026,
          [k * 0.661, 1.423, 0.384],
          [k * 0.568, 1.297, 0.548],
          [k * 0.487, 1.175, 0.631],
        )
        for (let j = 0; j < 17; j++)
          b.box(0xffc591, k * 0.167, 0.996 + 0.039 * j, 0.838 - 0.003 * j, 0.025, 0.019, 0.011)
        b.egg(0xff9410, 0, 2.024, 0.067, 0.954, 0.264, 0.846, k * 0.216)
        for (let j = 0; j < 3; j++) b.egg(white, k * 0.24, 1.048 + 0.161 * j, 0.747, 0.035)
      }
      b.soft(0xff9616, 0.456, 1.495, 0.728, 0.306, 0.871, 0.144, 0.042, [0, 0, 0.26])
      b.soft(0xffb828, 0.538, 1.201, 0.802, 0.28, 0.063, 0.019, 0.009, [0, 0, 0.26])
      b.line(0xffb322, 0.103, [-0.805, 2.071, 0.411], [0.068, 1.742, 0.809], [0.801, 2.038, 0.411])
      b.line(0xf6890b, 0.049, [-0.805, 2.114, 0.455], [0.078, 1.802, 0.905], [0.798, 2.089, 0.492])
    }
    if (id === 'dreamer') {
      for (const k of [-1, 1]) {
        b.line(0xffdbbc, 0.123, [0, 1.77, 0.7], [k * 0.377, 1.922, 0.652], [k * 0.702, 2.06, 0.333])
        b.line(0xf7b5a0, 0.022, [0, 1.845, 0.784], [k * 0.377, 2, 0.733], [k * 0.687, 2.136, 0.397])
        b.egg(0xffdcba, k * 0.224, 1.874, 0.812, 0.049)
        b.rod(white, [k * 0.282, 1.451, 0.763], [k * 0.219, 1.878, 0.82], 0.029)
        b.egg(0xffb694, k * 0.282, 1.456, 0.763, 0.046, 0.065, 0.041)
      }
      for (const [x, y, r, c] of [
        [-0.47, 1.4, 0.139, 0x129dff],
        [-0.21, 1.135, 0.112, 0xff438b],
        [0.055, 1.362, 0.143, gold],
        [0.41, 1.18, 0.127, 0x117fff],
        [0.494, 1.5, 0.136, 0xdd38f0],
        [-0.5, 1.104, 0.057, 0xffac12],
      ]) {
        const z = Math.sqrt(0.766 ** 2 - x * x) - 0.013
        b.egg(c, x, y, z, r, 1.09 * r, 0.037, 0.33, x * 1.23)
        for (let j = 0; j < 5; j++)
          b.egg(
            c,
            x + r * 1.16 * sin(5 * j),
            y + r * 1.3 * cos(5 * j),
            z - r * x * 1.55 * sin(5 * j),
            r * (0.15 + j * 0.03),
          )
      }
    }
    if (id === 'builder' || id === 'explorer') {
      for (const k of [-1, 1]) {
        b.egg(hem, k * 0.398, 1.969, 0.388, 0.526, 0.187, 0.39, k * 0.38)
        b.line(
          id === 'builder' ? trim : 0x9cbc55,
          0.024,
          [0, 1.788, 0.751],
          [k * 0.413, 2.002, 0.707],
          [k * 0.792, 2.105, 0.49],
        )
        if (id === 'builder') {
          b.line(trim, 0.029, [k * 0.315, 0.926, 0.728], [k * 0.356, 1.156, 0.689], [k * 0.299, 1.416, 0.687])
          b.rod(hem, [k * 0.489, 1.26, 0.595], [k * 0.591, 1.085, 0.507], 0.035)
        }
      }
      b.soft(trim, 0, 1.628, 0.755, 0.083, 0.208, 0.081, 0.031)
      b.egg(0x242233, 0, 1.587, 0.802, 0.019, 0.038, 0.013)
      if (id === 'builder') {
        b.line(0x18223c, 0.023, [-0.29, 1.358, 0.709], [0, 1.338, 0.761], [0.29, 1.358, 0.709])
        b.line(0x151b35, 0.014, [0, 1.384, 0.781], [0, 1.509, 0.756], [0, 1.731, 0.72])
      }
    }
    if (id === 'explorer') {
      b.egg(0x824722, -0.407, 1.518, -0.588, 0.733, 0.658, 0.454)
      b.egg(0x9b5531, -0.478, 1.694, -0.783, 0.654, 0.317, 0.313)
      b.box(0x482619, -0.49, 1.488, -1.064, 0.195, 0.231, 0.064)
      b.egg(gold, -0.49, 1.532, -1.107, 0.064)
      for (let j = 0; j < 2; j++)
        b.rod(
          0xffdda0,
          [-0.575, 1.451, -0.68],
          [-1.32 + j * 0.276, 2.14 + j * 0.205, -0.623],
          0.128,
          0.13,
          12,
        )
      for (const k of [-1, 1]) {
        b.soft(0xde9d64, k * 0.48, 1.225, 0.598, 0.389, 0.482, 0.144, 0.043, [0, k * 0.58, 0])
        b.soft(0xeeb978, k * 0.51, 1.363, 0.665, 0.418, 0.177, 0.107, 0.039, [0, k * 0.58, 0])
        b.egg(0x623828, k * 0.538, 1.293, 0.731, 0.055)
      }
      b.line(
        0x713f27,
        0.072,
        [-0.687, 1.274, 0.45],
        [-0.222, 1.464, 0.794],
        [0.26, 1.731, 0.699],
        [0.573, 1.902, 0.369],
      )
      b.egg(gold, -0.155, 1.342, 0.845, 0.221, 0.221, 0.074)
      b.egg(white, -0.155, 1.342, 0.883, 0.172, 0.172, 0.05)
      b.ring(cocoa, -0.155, 1.342, 0.929, 0.168, 0.018)
      for (let j = 0; j < 12; j++) {
        const a = (TAU * j) / 12
        b.rod(
          cocoa,
          [-0.155 + 0.129 * cos(a), 1.342 + 0.129 * sin(a), 0.947],
          [-0.155 + 0.159 * cos(a), 1.342 + 0.159 * sin(a), 0.947],
          0.006,
        )
      }
      b.tri(0xcc2518, [-0.193, 1.349, 0.947], [-0.076, 1.485, 0.947], [-0.119, 1.329, 0.947])
      b.tri(ink, [-0.119, 1.329, 0.947], [-0.221, 1.196, 0.947], [-0.193, 1.349, 0.947])
      b.egg(gold, -0.155, 1.342, 0.957, 0.024)
      b.soft(0xc6c1ad, 0.178, 1.671, 0.773, 0.168, 0.119, 0.023, 0.01, [0, 0.12, 0.46])
    }
  })
  coat.scale.x = id === 'creator' ? 1.047 : 1.133
}
export function figure(root, id) {
  const body = group(root),
    head = group(body, 0, 2.681, 0)
  jacket(body, id)
  const arms = [-1, 1].map((k) => arm(body, k, id))
  const feet = [-1, 1].map((k) => leg(root, k, id))
  for (const foot of feet) foot()
  return { root, body, head, arms, feet, skin: colors[id][0] }
}
