import * as T from 'three'
import { piece, white, ink } from './figure'
import { group } from './geometry'
import { enamel } from './fur'
const { sin, cos, abs } = Math

function curls(b) {
  // The two antennae curl in different directions. Only the right one has
  // the second, heart-shaped loop.
  const pink = 0xff765f
  b.line(
    pink,
    0.099,
    [-0.342, 0.582, 0],
    [-0.453, 0.88, 0.018],
    [-0.685, 1.049, 0.091],
    [-0.958, 0.999, 0.122],
    [-1.056, 0.793, 0.14],
    [-0.967, 0.632, 0.159],
    [-0.811, 0.663, 0.171],
  )
  b.egg(pink, -0.812, 0.665, 0.171, 0.101)
  b.line(
    pink,
    0.093,
    [0.36, 0.561, 0.038],
    [0.448, 0.906, 0.119],
    [0.622, 1.151, 0.138],
    [0.797, 1.153, 0.154],
    [0.871, 1.019, 0.138],
    [0.833, 0.854, 0.155],
    [0.939, 0.921, 0.168],
    [1.075, 0.898, 0.191],
    [1.138, 0.737, 0.182],
    [1.011, 0.591, 0.178],
    [0.892, 0.606, 0.182],
  )
  b.egg(pink, 0.89, 0.606, 0.182, 0.092)
  for (const k of [-1, 1]) {
    for (const dir of [-1, 1]) {
      b.egg(0xe22324, k * 0.391 + dir * 0.097, 0.673, 0.317, 0.108, 0.07, 0.082, dir * 0.52)
      b.egg(0xb81112, k * 0.391 + dir * 0.088, 0.582, 0.314, 0.103, 0.055, 0.065, -dir * 0.5)
    }
    b.egg(0xc8170e, k * 0.391, 0.628, 0.378, 0.066)
  }
  for (let i = 0; i < 4; i++)
    b.plume(
      [
        [-0.16, 0.491, 0.468],
        [-0.028 + i * 0.103, 0.632 - 0.028 * i, 0.576],
        [0.128 + i * 0.112, 0.379 + 0.048 * i, 0.742 - 0.031 * i],
      ],
      0.115,
      0.085,
      [0xffae90, 0xff977b, 0xff805e],
    )
  b.plume(
    [
      [-0.28, 0.53, 0.217],
      [-0.045, 0.691, 0.305],
      [0.168, 0.857, 0.269],
    ],
    0.102,
    0.107,
    [0xff9c82, 0xffb79a],
  )
}

function rainbow(b) {
  // Staggered swept locks, with warm roots and saturated paint-dipped ends.
  const pink = [0xffdc42, 0xffae15, 0xff6c45, 0xff29a2, 0xae1ede, 0x7523c3]
  const yellow = [0xffed6b, 0xffb21d, 0xff7c14]
  const root = [-0.042, 0.646, 0.385]
  function tuft(path, w, colors = pink, d = 0.259) {
    b.plume([root, ...path], w, d, colors)
  }
  tuft(
    [
      [-0.637, 0.355, 0.282],
      [-1.006, -0.15, 0.142],
      [-1.108, -0.14, 0.158],
    ],
    0.214,
  )
  tuft(
    [
      [-0.624, 0.425, 0.379],
      [-0.989, 0.241, 0.266],
      [-1.133, 0.287, 0.293],
    ],
    0.23,
  )
  tuft(
    [
      [-0.537, 0.632, 0.161],
      [-1.034, 0.665, 0.147],
      [-1.244, 0.531, 0.172],
      [-1.203, 0.461, 0.185],
    ],
    0.24,
  )
  tuft(
    [
      [-0.421, 0.768, 0.198],
      [-0.697, 0.926, 0.142],
    ],
    0.136,
  )
  tuft(
    [
      [0.645, 0.305, 0.138],
      [0.937, -0.201, 0.129],
      [1.122, -0.258, 0.184],
    ],
    0.223,
  )
  tuft(
    [
      [0.645, 0.374, 0.177],
      [1.098, 0.016, 0.22],
      [1.287, 0.053, 0.218],
      [1.264, 0.14, 0.236],
    ],
    0.221,
    [...pink, 0xffb328],
  )
  tuft(
    [
      [0.59, 0.487, 0.16],
      [0.957, 0.352, 0.144],
      [1.153, 0.397, 0.139],
    ],
    0.19,
  )
  tuft(
    [
      [0.545, 0.581, 0.22],
      [1.052, 0.485, 0.304],
      [1.313, 0.544, 0.317],
      [1.338, 0.681, 0.299],
    ],
    0.284,
  )
  tuft(
    [
      [0.26, 0.818, 0.232],
      [0.524, 1.024, 0.168],
    ],
    0.151,
    yellow,
  )
  tuft(
    [
      [0.027, 1.016, 0.123],
      [-0.161, 1.374, 0.096],
      [-0.359, 1.437, 0.153],
      [-0.468, 1.339, 0.201],
    ],
    0.294,
    [0xffda38, 0xffbd24, 0xff733a, 0xff2cb1, 0xff4e83, 0xffc130],
    0.295,
  )
  tuft(
    [
      [-0.411, 0.44, 0.507],
      [-0.926, -0.005, 0.449],
      [-1.099, 0.017, 0.282],
    ],
    0.152,
    yellow,
    0.143,
  )
  tuft(
    [
      [0.391, 0.369, 0.601],
      [0.728, 0.006, 0.596],
      [0.741, -0.087, 0.53],
    ],
    0.157,
    yellow,
    0.147,
  )
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.48) * 0.186
    tuft(
      [
        [x * 0.649, 0.524, 0.609],
        [x, 0.304 - 0.081 * sin(j * 1.32), 0.731 - 0.104 * abs(x)],
      ],
      0.098,
      [0xffe368, 0xffc025, 0xff9129],
      0.092,
    )
  }
  b.star(0xf48611, -0.581, 0.403, 0.785, 0.296)
  b.star(0xffcf19, -0.581, 0.408, 0.813, 0.255)
  b.egg(white, -0.631, 0.472, 0.862, 0.067, 0.019, 0.017, 0.313)
}
function chips(b) {
  const crystal = (bottom, tip, w, d, c) => {
    const side = [tip[1] - bottom[1], bottom[0] - tip[0]]
    const len = Math.hypot(...side)
    const point = (t, a = 0, z = 0) => [
      bottom[0] + (tip[0] - bottom[0]) * t + (side[0] * a * w) / len,
      bottom[1] + (tip[1] - bottom[1]) * t + (side[1] * a * w) / len,
      bottom[2] + (tip[2] - bottom[2]) * t + z * d,
    ]
    const shape = [
      [-1, 0],
      [-0.64, 0.95],
      [0.67, 1],
      [1, 0.18],
      [0.68, -0.75],
      [-0.73, -0.8],
    ]
    const base = shape.map(([a, z]) => point(0, a, z))
    const top = shape.map(([a, z]) => point(0.94 - a * 0.058, a, z))
    const bright = [0x1139af, c, 0x095bec, 0x071e85, 0x0f36bd, 0x2344bc]
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6
      b.tri(bright[i], base[i], base[j], top[i])
      b.tri(bright[i], top[i], base[j], top[j])
      b.tri(i === 0 ? 0x8fc7ff : i < 3 ? 0x528bff : 0x2957be, top[i], top[j], point(1.025, -0.37, -0.33))
    }
    return point
  }
  for (const [x, y, w] of [
    [-1.42, 0.368, 0.155],
    [-1.29, 0.688, 0.17],
    [-1.024, 0.938, 0.173],
    [-0.924, 1.183, 0.19],
    [0.827, 1.087, 0.181],
    [1.141, 0.672, 0.149],
  ]) {
    crystal([x * 0.411, 0.237, -0.337], [x, y, -0.175], w, 0.188, 0x1641d2)
  }
  const main = crystal([-0.186, 0.428, 0.09], [-0.632, 1.607, 0.096], 0.234, 0.219, 0x164bdf)
  const right = crystal([0.334, 0.259, 0.018], [0.784, 1.288, 0.207], 0.173, 0.164, 0x135af7)
  crystal([0.083, 0.399, -0.093], [-0.044, 1.402, 0.012], 0.142, 0.159, 0x1c50df)
  crystal([-0.315, 0.219, 0.146], [-0.946, 1.201, 0.21], 0.189, 0.193, 0x173ed4)
  const circuit = 0x24fdff
  b.line(circuit, 0.035, main(0.164, 0, 1.1), main(0.57, 0, 1.1), main(0.57, 0.78, 1.1))
  b.rod(circuit, right(0.073, -0.144, 1.119), right(0.782, -0.144, 1.119), 0.023)
  b.rod(circuit, right(0.229, 0.377, 1.095), right(0.514, 0.377, 1.095), 0.018)
  for (const [x, y, dx] of [
    [-1.037, 0.609, -0.237],
    [-0.376, 1.064, 0.122],
    [0.159, 1.034, 0.091],
    [0.856, 0.347, 0.244],
    [0.089, 1.212, -0.159],
  ]) {
    const end = y + 0.473
    b.rod(0x06cee8, [x * 0.739, y - 0.299, -0.162], [x, y, -0.14], 0.017)
    b.rod(0x03c2e9, [x, y, -0.14], [x, y + 0.192, -0.14], 0.017)
    b.rod(0x03c2e9, [x, y + 0.192, -0.14], [x + dx, y + 0.277, -0.14], 0.017)
    b.rod(0x03c2e9, [x + dx, y + 0.277, -0.14], [x + dx, end, -0.14], 0.017)
    if (y > 1.2) b.box(circuit, x + dx, end, -0.14, 0.091, 0.091, 0.059)
    else b.ring(0x00c4ef, x + dx, end, -0.14, 0.066, 0.023)
  }
  for (let i = -4; i <= 4; i++)
    b.plume(
      [
        [i * 0.142, 0.227, 0.282],
        [i * 0.188, 0.593, 0.522],
        [i * 0.221 - 0.113, 0.826 + 0.112 * sin(i * 5 + 1), 0.399],
      ],
      0.148,
      0.139,
      [0x72c8ff, 0x4394ff, 0x1375ed],
    )
  for (const k of [-1, 1]) {
    const outline = [
      [0.11, 0.161, 0.912],
      [0.696, 0.292, 0.761],
      [0.808, 0.131, 0.708],
      [0.76, -0.155, 0.709],
      [0.249, -0.232, 0.896],
      [0.122, -0.108, 0.918],
      [0.11, 0.161, 0.912],
    ]
    const path = outline.map(([x, y, z]) => [x * k, y, z])
    b.line(0x0c2b55, 0.04, ...path)
    b.line(0x00e8ff, 0.014, ...path.map(([x, y, z]) => [x, y, z + 0.037]))
    b.line(0x0a2457, 0.034, [k * 0.814, 0.047, 0.705], [k * 1.002, 0.02, 0.192], [k * 0.972, 0.015, -0.248])
    b.egg(0x77eaff, k * 0.432, 0.39, 0.69, 0.096, 0.041, 0.057, -k * 0.266)
  }
  b.line(0x073858, 0.03, [-0.117, 0.056, 0.908], [0, 0.117, 0.912], [0.117, 0.056, 0.908])
  b.line(circuit, 0.012, [-0.114, 0.062, 0.932], [0, 0.138, 0.938], [0.114, 0.062, 0.932])
}
function jungle(b) {
  b.silk = false
  // The brim rises over the right eye and dips over the left ear.
  const leaf = (points, w, c) => b.plume(points, w, 0.071, [0x3e6025, c, 0xc1dc43])
  leaf(
    [
      [-0.27, 0.603, -0.416],
      [-0.902, 0.886, -0.352],
      [-1.386, 0.792, -0.306],
    ],
    0.188,
    0x16764e,
  )
  leaf(
    [
      [-0.092, 0.576, -0.487],
      [-0.738, 1.084, -0.411],
      [-1.261, 1.029, -0.401],
    ],
    0.215,
    0x76c533,
  )
  leaf(
    [
      [0.031, 0.696, -0.388],
      [-0.447, 1.254, -0.342],
      [-0.961, 1.21, -0.345],
    ],
    0.197,
    0x248450,
  )
  leaf(
    [
      [0.134, 0.643, -0.206],
      [-0.23, 1.242, -0.233],
      [-0.86, 1.278, -0.241],
    ],
    0.189,
    0x93cb42,
  )
  leaf(
    [
      [0.204, 0.647, -0.273],
      [0.053, 1.252, -0.269],
      [-0.431, 1.595, -0.235],
    ],
    0.159,
    0xa2ca36,
  )
  b.egg(0x758733, 0, 0.728, 0, 0.928, 0.434, 0.878, 0.127)
  b.cyl(0x485226, 0, 0.76, 0, 0.936, 0.96, 0.139, 42, [0, 0, 0.127])
  const brim = new T.TorusGeometry(1, 0.302, 20, 70)
  const p = brim.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getY(i)
    p.setXYZ(i, x, 0.636 + 0.134 * x + 0.08 * sin(3 * x) + 0.095 * z + p.getZ(i) * 0.161, z * 0.866)
  }
  brim.computeVertexNormals()
  b.add(brim, 0x748733, [0, 0, 0])
  b.box(0xffdf9c, -0.341, 0.726, 0.919, 0.248, 0.222, 0.076, [0, -0.22, 0.178])
  b.egg(0x63841c, -0.366, 0.739, 0.969, 0.057, 0.088, 0.023, -0.42)
  for (const k of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = k * (0.683 + j * 0.079)
      leaf(
        [
          [x, 0.703, 0.531],
          [x + 0.13 * k, 0.894 - j * 0.071, 0.516],
          [x + k * (0.123 + j * 0.126), 1.174 - j * 0.18, 0.471],
        ],
        0.089,
        0x9bbe32,
      )
    }
  }
  b.silk = true
  for (let i = -2; i < 3; i++)
    b.plume(
      [
        [i * 0.154, 0.546, 0.466],
        [i * 0.236, 0.481, 0.596],
        [i * 0.319 + 0.082, 0.319 + 0.04 * sin(i * 4), 0.654],
      ],
      0.127,
      0.134,
      [0x93d150, 0xcbfb8d, 0xb2e374],
    )
}
function quiff(b) {
  const violet = [0x6b1b99, 0xb74ddb, 0x8a2ab9, 0xda75f8]
  const cool = [0x9351db, 0xd598ff, 0x63ecff, 0x38dfdb, 0x2ecdd8]
  const root = [-0.298, 0.569, 0.445]
  // The high purple crest and a separate S-shaped, turquoise-tipped forelock.
  b.plume(
    [root, [-0.856, 0.793, 0.112], [-0.997, 1.211, 0.056], [-0.647, 1.534, 0.049], [-0.209, 1.633, 0.05]],
    0.227,
    0.378,
    violet,
  )
  b.plume(
    [root, [-0.687, 0.894, 0.216], [-0.595, 1.316, 0.224], [-0.212, 1.616, 0.228], [0.15, 1.628, 0.184]],
    0.302,
    0.333,
    violet,
  )
  b.plume(
    [root, [-0.532, 1.012, 0.443], [-0.313, 1.396, 0.409], [0.121, 1.637, 0.268]],
    0.153,
    0.148,
    [0x9a3bc1, 0xb84bd9, 0xd870f5],
  )
  b.plume(
    [root, [-0.018, 1.024, 0.117], [0.438, 1.121, 0.166], [0.795, 0.726, 0.208], [1.093, 0.479, 0.293]],
    0.311,
    0.406,
    violet,
  )
  for (let j = 0; j < 3; j++) {
    const d = 0.162 * j
    b.plume(
      [
        root,
        [-0.073, 0.766 + d, 0.687 - d],
        [0.34, 0.701 + d, 0.803 - d],
        [0.768, 0.169 + d, 0.709 - d],
        [1.133, 0.044 + d, 0.443 - d * 0.81],
        [1.321 - 0.076 * j, 0.134 + d, 0.293 - d * 0.7],
      ],
      0.174,
      0.166,
      cool,
    )
  }
  for (let i = 0; i < 4; i++) {
    const s = i * 0.227
    b.plume(
      [
        root,
        [-0.716, 0.571 - s * 0.55, 0.426],
        [-1.091, 0.434 - s, 0.28],
        [-1.189 + 0.061 * i, 0.229 - s, 0.241],
      ],
      0.135,
      0.176,
      violet,
    )
  }
}

const crowns = { dreamer: rainbow, builder: chips, connector: curls, explorer: jungle, creator: quiff }
const irises = {
  dreamer: 0x8020c7,
  builder: 0x162d72,
  connector: 0x68200e,
  explorer: 0x133919,
  creator: 0x48205d,
}
const cheeks = {
  dreamer: 0xff7482,
  builder: 0x37c8ff,
  connector: 0xff5553,
  explorer: 0x70b346,
  creator: 0xe479f2,
}
export function face({ head, skin }, id) {
  const strict = id === 'builder' || id === 'creator',
    smiles = id === 'dreamer' || id === 'connector'
  const eyes = [],
    lips = group(head, 0, -0.203, 0.809)
  const dimensions = {
    connector: [1.021, 0.991, 1.021, 2.824],
    dreamer: [0.956, 0.972, 0.979, 2.764],
    builder: [0.966, 0.898, 0.936, 2.669],
    creator: [0.966, 0.948, 0.963, 2.799],
    explorer: [0.914, 0.964, 0.955, 2.647],
  }[id]
  head.scale.set(...dimensions.slice(0, 3))
  head.position.y = dimensions[3]
  piece(head, (b) => {
    const bean = new T.SphereGeometry(1, 52, 36)
    const p = bean.attributes.position
    for (let j = 0; j < p.count; j++) {
      const y = p.getY(j)
      p.setXYZ(j, p.getX(j) * (1 - 0.175 * y), y, p.getZ(j) * (1 - 0.064 * y))
    }
    bean.computeVertexNormals()
    b.cover(0.107, () => b.add(bean, skin, [0, 0, 0], [1.016, 0.802, 0.795]), 'face', 12700)
    for (const k of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const a = j * 0.205 - 0.399
        b.plume(
          [
            [k * 0.62, a + 0.06, 0.017],
            [k * (0.914 - 0.49 * a * a), a, 0.035],
            [k * (1.067 - 0.841 * a * a + 0.038 * sin(j * 5)), a - 0.158, 0.083],
            [k * (1.173 - 0.963 * a * a + 0.033 * sin(j * 5)), a - 0.126 + 0.039 * cos(j * 8), 0.087],
          ],
          0.142,
          0.211,
          [skin, skin, skin],
          0.082,
        )
      }
      b.egg(cheeks[id], k * 0.667, -0.257, 0.622, 0.126, 0.07, 0.028, k * 0.21, k * 0.6)
      if (strict && id !== 'builder')
        b.line(ink, 0.027, [k * 0.178, 0.015, 0.887], [k * 0.398, 0.047, 0.852], [k * 0.687, 0.14, 0.714])
      if (id === 'dreamer' && k === 1) {
        b.line(
          ink,
          0.038,
          [0.231, -0.051, 0.827],
          [0.419, 0.01, 0.783],
          [0.592, -0.041, 0.691],
          [0.641, 0.017, 0.687],
        )
        continue
      }
      if (id === 'connector') b.egg(0xf27961, k * 0.411, 0.321, 0.65, 0.096, 0.037, 0.032, -k * 0.434)
      const eye = piece(
        head,
        (e) => {
          e.finishType = enamel
          e.egg(white, 0, 0, 0, 0.217, 0.223, 0.074)
          e.egg(irises[id], -k * 0.021, -0.005, 0.053, 0.17, 0.192, 0.049)
          e.egg(id === 'explorer' ? 0x071e15 : ink, -k * 0.024, 0.028, 0.086, 0.132, 0.144, 0.028)
          if (id === 'dreamer') e.star(white, -0.018, 0.001, 0.114, 0.115)
          else e.egg(white, -0.07, 0.086, 0.109, 0.044, 0.044, 0.018)
          e.egg(white, 0.052, 0.043, 0.118, 0.018)
        },
        k * 0.424,
        -0.033,
        0.726,
        k * 0.35,
      )
      if (id === 'creator') {
        eye.scale.set(1.054, 0.77, 0.961)
        eye.position.y = -0.091
        eye.rotation.z = k * 0.233
      }
      if (id === 'builder') eye.scale.set(1.163, 0.817, 1)
      eyes.push([eye, eye.scale.y])
    }
    if (id === 'explorer') b.egg(0x193419, 0, -0.146, 0.807, 0.066, 0.056, 0.045)
    if (strict) b.line(ink, 0.016, [-0.065, -0.167, 0.818], [0, -0.143, 0.827], [0.065, -0.167, 0.818])
    b.silk = true
    crowns[id](b)
  })
  if (smiles)
    piece(lips, (b) => {
      const w = id === 'connector' ? 0.174 : 0.119
      b.egg(0x6b1124, 0, 0, 0, w, w * 0.974, 0.041)
      b.egg(0xff595f, 0, -0.062, 0.025, w * 0.711, w * 0.49, 0.023)
      if (id === 'connector') b.egg(white, 0, 0.108, 0.03, 0.112, 0.024, 0.018)
    })
  return (t) => {
    const cycle = (t + id.length * 0.371) % 4.38
    const blink = Math.max(0.053, Math.min(1, Math.abs(cycle - 1.16) * 10.8))
    for (const [e, y] of eyes) e.scale.y = blink * y
    if (id === 'connector') lips.scale.y = 0.81 + 0.197 * sin(t * 11) + 0.189 * cos(t * 5)
  }
}
