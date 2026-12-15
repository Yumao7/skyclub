import { clearings } from '../profile-decor.js'
import * as T from 'three'
import { TAU, seed } from './geometry'
const { cos, sin, abs, pow, PI, sqrt } = Math
const palette = {}
export function materials(src, sky) {
  const loader = new T.TextureLoader()
  function surface(name, bumpScale, settings = {}) {
    const map = loader.load(src(name + '.webp'))
    map.colorSpace = T.SRGBColorSpace
    map.wrapS = map.wrapT = T.MirroredRepeatWrapping
    map.anisotropy = 4
    return sky.fade(
      new T.MeshStandardMaterial({
        name,
        map,
        bumpMap: bumpScale ? map : null,
        bumpScale,
        roughness: 0.92,
        vertexColors: true,
        ...settings,
      }),
    )
  }
  Object.assign(palette, {
    stone: surface('cliff', 0.39),
    moss: surface('grass', 0.115),
    fabric: surface('silk', 0.035, { roughness: 0.67 }),
    ivory: sky.fade(new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: 0.86 })),
    leaf: surface('leaves', 0, { alphaTest: 0.51, side: T.DoubleSide, alphaToCoverage: true }),
  })
}
// Connected surfaces share normals and UVs, including at the closing meridian.
function grid(root, material, n, m, sample, loop = false) {
  const p = [],
    uv = [],
    indices = [],
    rgb = []
  for (let j = 0; j <= m; j++)
    for (let i = 0; i <= n; i++) {
      const [x, y, z, u, v, c, f = 1] = sample(i / n, j / m)
      p.push(x, y, z)
      uv.push(u, v)
      rgb.push(c.r * f, c.g * f, c.b * f)
      const k = j * (n + 1) + i
      if (i < n && j < m) indices.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1)
    }
  const geo = new T.BufferGeometry()
  geo.setIndex(indices)
  for (const [key, arr] of Object.entries({ position: p, uv, color: rgb }))
    geo.setAttribute(key, new T.Float32BufferAttribute(arr, key === 'uv' ? 2 : 3))
  geo.computeVertexNormals()
  if (loop) {
    const normal = geo.attributes.normal
    for (let i = 0; i <= m; i++) {
      const a = i * (n + 1),
        v = new T.Vector3()
          .fromBufferAttribute(normal, a)
          .add(new T.Vector3().fromBufferAttribute(normal, a + n))
          .normalize()
      normal.setXYZ(a, v.x, v.y, v.z)
      normal.setXYZ(a + n, v.x, v.y, v.z)
    }
  }
  const mesh = new T.Mesh(geo, material)
  mesh.castShadow = mesh.receiveShadow = true
  root.add(mesh)
  return mesh
}
export function hull(root, tug) {
  // Go from bow to stern to give the outside of the gores outward normals.
  const edges = tug ? [1, 0.85, 0.42, 0.39, -0.36, -0.39, -0.81, -1] : [1, -0.03, -0.069, -0.216, -0.255, -1]
  const colors = (
    tug
      ? [0xda301c, 0xffedcf, 0xbf8244, 0xffedcf, 0xbf8244, 0xffedcf, 0xc52a13]
      : [0xffeee3, 0xfff1ce, 0xffebdc, 0xfff1ce, 0xf7dfd5]
  ).map((c) => new T.Color(c))
  for (let j = 0; j < edges.length - 1; j++) {
    const start = Math.asin(edges[j]),
      arc = Math.asin(edges[j + 1]) - start
    grid(
      root,
      tug || j % 2 ? palette.ivory : palette.fabric,
      tug ? 48 : 224,
      Math.ceil(abs(arc) * 27) + 1,
      (u, v) => {
        const t = sin(start + arc * v),
          a = -u * TAU
        const seam = pow(0.5 + 0.5 * cos(a * 16), 12)
        const r =
          1.59 *
          pow(Math.max(0, cos(t * PI * 0.5)), 0.602) *
          (1 + 0.085 * t) *
          (1 - 0.003 * seam + 0.002 * sin(53 * a) * pow(abs(t), 9))
        return [
          r * cos(a),
          r * sin(a),
          2.98 * t,
          u * 2,
          t * 0.67,
          colors[j],
          (1 - 0.2 * seam) *
            (0.79 + 0.21 * sin(a)) *
            (0.97 + 0.03 * cos(t * 98)) *
            (1 - 0.18 * pow(abs(t), 14)),
        ]
      },
      true,
    )
  }
}
const ivory = new T.Color(0xfff4dc)
export function canvasSail(b, point) {
  grid(b.root, palette.ivory, 32, 58, (u, v) => [
    ...point(v * 20, u * 9),
    u,
    v,
    ivory,
    0.98 - 0.08 * pow(0.5 + 0.5 * cos(TAU * 7 * v), 8),
  ])
  for (const j of [0, 9]) {
    for (let i = 0; i < 20; i++) b.rod(0xe1c699, point(i, j), point(i + 1, j), 0.024)
  }
}
// Bent, crossed sprays of needles produce a full crown from every camera angle.
export function sprig(b, x, y, z, width, height, rotation, brightness = 1) {
  const a = (b.leaves ??= { position: [], normal: [], uv: [], color: [] })
  for (let i = 0; i < 3; i++) {
    const angle = rotation + (i * PI) / 3
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 0],
      [1, 1],
      [0, 1],
    ]) {
      const w = (u - 0.5) * width,
        offset = (v - 0.5) * width * 0.22
      a.position.push(
        x + cos(angle) * w - sin(angle) * offset,
        y + (v - 0.5) * height,
        z + sin(angle) * w + cos(angle) * offset,
      )
      a.normal.push(-sin(angle) * 0.42, 0.905, cos(angle) * 0.42)
      a.uv.push(u, v)
      const f = brightness * (0.76 + 0.24 * v)
      a.color.push(f * 0.92, f * 0.93, f * 0.97)
    }
  }
}
export function grow(b) {
  const geo = new T.BufferGeometry()
  for (const [key, arr] of Object.entries(b.leaves))
    geo.setAttribute(key, new T.Float32BufferAttribute(arr, key === 'uv' ? 2 : 3))
  const crown = new T.Mesh(geo, palette.leaf)
  crown.castShadow = crown.receiveShadow = true
  b.root.add(crown)
}
// Depth, cross-section, taper, lean, erosion, stone and vegetation palette, UV density.
// A stable seed makes the coastline reproducible when returning to the map.
const shores = [
  [13.45, 1, 0.75, 0.37, 0.83, 0xc2d0df, 0xd0ecae, 6], // granite
  [8.6, 1.14, 1.13, -1.36, 0.83, 0xd4cfbe, 0xf7dc8c, 4], // upper shelf
  [14.9, 1.08, 0.82, -3.27, 1.01, 0xf0d7b0, 0xf5e095, 8], // sunlit limestone
  [9.6, 1.12, 0.49, 2.2, 0.69, 0xffe2be, 0xfbd59b, 4],
  [18.1, 1.14, 0.37, -3.8, 0.96, 0xe3dacd, 0xfff4bc, 6],
  [19.2, 0.78, 0.84, 1.6, 0.79, 0xb2bfd4, 0xdde2ba, 8],
  [7.8, 1.25, 0.42, 2.6, 0.63, 0xd3bea2, 0xc3e6d4, 4],
]
export function terrain(b, type, small) {
  const R = seed(16782 + type * 197),
    phase = R() * TAU,
    n = small ? 56 : 184
  const [depth, stretch, taper, lean, wear, stone, grass, tiles] = shores[type]
  const f = 3 + Math.floor(R() * 4),
    bias = R() * TAU,
    ridges = 7 + Math.floor(R() * 7)
  const edge = (a) =>
    9.48 * (1 + (stretch - 1) * cos(a) ** 2) +
    wear *
      (0.69 * sin(f * a + phase) + 0.45 * cos(7 * a + bias) + 0.28 * sin(12 * a + phase) + 0.14 * cos(28 * a))
  const rock = new T.Color(stone),
    turf = new T.Color(grass)
  const lip = (a) => 0.19 * sin(5 * a + phase) + 0.12 * cos(a * 13 + bias) + 0.06 * sin(31 * a)
  const hill = (x, z, cx, cz, w, d) => Math.exp(-(((x - cx) / w) ** 2 + ((z - cz) / d) ** 2))
  const rise = [
    (x, z) => 1.22 * hill(x, z, 5, -3, 3.2, 4) + 0.66 * hill(x, z, -6, -1, 2.57, 4),
    (x, z) => 1.72 * hill(x, z, -5, -1, 3.8, 5.9) + 0.58 * hill(x, z, 2, 1, 6, 6),
    (x, z) => 2.1 * hill(x, z, 6, -1, 4.1, 5.4) + 0.35 * hill(x, z, 4, 5, 2, 5),
    (x, z) => 0.81 * hill(x, z, -5, 0, 4, 5),
    (x, z) => 0.66 * hill(x, z, 3, -2, 4, 5) + 0.33 * hill(x, z, -4, 4, 3, 4),
    (x, z) => 0.54 * hill(x, z, -1, -1, 3, 4),
    (x, z) => 0.58 * hill(x, z, 5, 1, 3, 3),
  ][type]
  const height = (a, q) =>
    q * q * (lip(a) + 0.33 * sin(4 * a + phase) * sin(7 * q) + 0.21 * sin(a * 8 + 2 * q + bias)) -
    0.39 * pow(q, 25) +
    rise(cos(a) * q * edge(a), sin(a) * q * edge(a))
  b.coast = { edge, height, depth }
  grid(
    b.root,
    palette.stone,
    n,
    small ? 32 : 76,
    (u, t) => {
      const a = u * TAU,
        h = t * depth
      const ribs =
        sin(ridges * a + phase + h * 0.16) +
        0.57 * cos((ridges + 8) * a - 0.23 * h + bias) +
        0.44 * sin(38 * a + h * 0.49 + sin(6 * a))
      const shelf = sin((1.31 + type * 0.32) * h + 0.67 * ribs + phase) + 0.41 * sin(5.74 * h + 0.7 * ribs)
      const wall =
        wear *
        (0.74 * ribs +
          0.42 * shelf +
          0.14 * sin(61 * a + h * 0.68) +
          0.11 * sin(9 * h - 27 * a) +
          0.45 * cos(4 * a + h * 0.39))
      const w = Math.min(1, t * 22)
      const erosion = 0.096 * sin(t * PI * (2.2 + type * 0.23) + phase) + 0.066 * cos(5 * a + h * 0.62 + bias)
      const r = (edge(a) - 0.24 + w * wall) * pow(1 - t, taper) * (1 + w * erosion)
      const y = -h + (height(a, 1) + 0.16 + w * (0.51 * sin(6 * a + h * 0.6) + wall * 0.36)) * (1 - t)
      const streak = 0.94 + 0.11 * sin(12 * t + 2 * phase + wall * 0.39)
      return [
        r * cos(a) + t * lean,
        y,
        r * sin(a) + sin(phase) * 2 * t,
        u * tiles + 0.022 * ribs + phase,
        t * (1.01 + 0.12 * type) + 0.033 * shelf + bias,
        rock,
        streak * (0.89 + 0.16 * ribs + 0.11 * shelf) * (1 - 0.45 * t) * (0.53 + 0.47 * w),
      ]
    },
    true,
  )
  grid(
    b.root,
    palette.moss,
    n,
    small ? 10 : 32,
    (u, t) => {
      const a = u * TAU,
        r = t * edge(a),
        x = r * cos(a),
        z = r * sin(a)
      return [
        x,
        height(a, t),
        z,
        x * (0.08 + tiles * 0.006) + phase,
        z * (0.09 + tiles * 0.005) + bias,
        turf,
        (1 - 0.41 * pow(t, 20)) * (1 + 0.18 * sin(5 * a + 3 * t)),
      ]
    },
    true,
  )
  if (small) return
  // Jagged rock buttresses anchor the grass lip. Clumps are batched in one draw.
  const blocks = { position: [], uv: [], color: [] }
  const unit = new T.IcosahedronGeometry(1, 1)
  const attr = unit.attributes
  const cluster = type === 4 ? 31 : type === 3 ? 12 : 23
  for (let j = 0; j < cluster; j++) {
    const a = (TAU * (j + R() * 0.56)) / cluster
    const big = (1 + R() * 0.98) * wear
    const limit = type === 1 ? 3 : 5
    for (let k = 0; k < limit; k++) {
      const h = k * 0.115 + R() * 0.06
      const scale = (0.98 - 0.88 * h) * big * (1 + R() * 0.48)
      const r = (edge(a) - 0.88) * pow(1 - h, taper)
      const x = r * cos(a) + h * lean,
        y = height(a, 1) - scale * 0.97 - h * depth,
        z = r * sin(a)
      const c = rock.clone().multiplyScalar(0.6 + 0.34 * R())
      const tall = (1.04 + R() * 0.85) * (type === 1 ? 0.68 : 1)
      const angle = R() * TAU
      for (let i = 0; i < attr.position.count; i++) {
        const px = attr.position.getX(i),
          py = attr.position.getY(i),
          pz = attr.position.getZ(i)
        const s = scale * (0.89 + 0.1 * sin(5 * px + angle) * cos(4 * py + pz) + 0.09 * sin(8 * pz + angle))
        blocks.position.push(
          x + s * (px + 0.27 * py * cos(a)),
          y + py * tall * s,
          z + s * (pz + 0.27 * py * sin(a)),
        )
        blocks.uv.push(attr.uv.getX(i) * 0.78 + angle, attr.uv.getY(i) * 0.71 + phase)
        const f = 0.81 + 0.21 * py
        blocks.color.push(c.r * f, c.g * f, c.b * f)
      }
    }
  }
  unit.dispose()
  const cliff = new T.BufferGeometry()
  for (const [key, arr] of Object.entries(blocks))
    cliff.setAttribute(key, new T.Float32BufferAttribute(arr, key === 'uv' ? 2 : 3))
  cliff.computeVertexNormals()
  const outcrops = new T.Mesh(cliff, palette.stone)
  outcrops.receiveShadow = outcrops.castShadow = true
  b.root.add(outcrops)
  const sand = new T.Color(0xeacfa3)
  grid(b.root, palette.stone, 8, 55, (u, t) => {
    const z = 8.31 - 7 * t,
      x = 0.89 * sin(t * 5.47) + (u - 0.5) * (1.93 + 0.34 * sin(15 * t))
    const a = Math.atan2(z, x)
    return [
      x,
      height(a, sqrt(z * z + x * x) / edge(a)) + 0.067 - 0.105 * pow(2 * u - 1, 4),
      z,
      0.26 * u,
      0.96 * t,
      sand,
      1.54,
    ]
  })
  for (let j = 0; j < [360, 252, 224, 410, 390][type]; j++) {
    const a = TAU * R(),
      t = 0.42 + 0.57 * sqrt(R()),
      r = t * edge(a),
      x = r * cos(a),
      z = r * sin(a)
    if (z > 0 && abs(x - 0.89 * sin((8.31 - z) * 0.78)) < 1.29) continue
    // Keep the front steps and the trail between the bench and the jetty clear.
    // Consume the same random sequence, so other stones and shrubs keep their positions.
    const onTrail = type === 4 && x > -5.4 && x < 1.95 && Math.abs(z - 7.06 - x * 0.534) < 1.41
    // Reserve both personal-island display positions, including overhanging stones.
    const onDisplay = type === 4 && clearings.some(([cx, cz]) =>
      abs(x - cx) < 3.35 && abs(z - cz) < 2.5
    )
    const onSteps = type === 3 && Math.hypot(x - 2.65, z - 4.85) < 1.84
    const y = height(a, t) - (onTrail || onDisplay || onSteps ? 1.12 : 0),
      s = 0.24 + (0.55 + 0.12 * cos(type)) * R()
    sprig(b, x, y + 0.08 * s, z, s * 1.47, s * 0.73, a, 1 + R() * 0.45)
    if (j % 8 === 0) {
      const radius = 0.21 + 0.65 * R()
      b.ball(
        new T.Color(stone).multiplyScalar(0.36 + 0.19 * R()),
        x,
        y - 0.08,
        z,
        radius,
        0.64 * radius,
        0.83 * radius,
        2,
        [R(), R(), R()],
      )
    }
    if (j % [4, 8, 7, 3, 6][type] === 0)
      b.ball(
        j % 3 ? 0xfff5d9 : [0xd7caec, 0xffcd74, 0xffd878, 0xff9976, 0xfbd89c][type],
        x,
        y + s * 0.32,
        z,
        0.069,
        0.07,
        0.069,
        1,
      )
    if (j % 12 === 0) {
      const steps = 5 + R() * 13
      for (let i = 0; i < steps; i++) {
        const d = edge(a) + 0.08 - i * 0.088
        sprig(b, d * cos(a), height(a, 1) - i * 0.152, d * sin(a), 0.88 - i * 0.037, 0.47, a, 1 - i * 0.025)
      }
    }
  }
}
