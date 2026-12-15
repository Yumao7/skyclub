import * as T from 'three'
import { Batch, group, TAU, seed, lamps } from './geometry'

import { terrain, canvasSail, hull, grow, sprig } from './nature'
import { installResident } from './residents'
const { sin, cos, PI } = Math
const red = 0xd43316,
  rope = 0x503728,
  wood = 0x945431,
  cream = 0xffedcc,
  brass = 0xe3a454
const axial = [PI / 2, 0, 0]
export function airship(tug = false) {
  const root = group(),
    b = new Batch()
  hull(root, tug)
  for (let i = 0; i < 4; i++) {
    const fin = new Batch(),
      pivot = group(root)
    pivot.rotation.z = (i * PI) / 2
    const width = i % 2 ? 1.48 : 0.93
    const shape = new T.Shape()
    shape.moveTo(-3.12, 0.04)
    shape.lineTo(-3.2, width - 0.12)
    shape.quadraticCurveTo(-3.23, width, -3.11, width)
    shape.lineTo(-2.42, width * 0.98)
    shape.lineTo(-1.54, 0.87)
    shape.lineTo(-2.44, 0.06)
    shape.closePath()
    fin.add(
      new T.ExtrudeGeometry(shape, { depth: 0.05, bevelSize: 0.027, bevelThickness: 0.03, bevelSegments: 2 }),
      red,
      [-0.025, 0, 0],
      [1, 1, 1],
      [0, -PI / 2, 0],
    )
    fin.finish(pivot)
  }
  b.oval(brass, 0, 0, -2.985, 0.066, 0.066, 0.048)
  b.ring(0x874628, 0, 0, -2.97, 0.12, 0.022)
  for (const x of [-1, 1]) {
    for (const z of [-0.72, -0.24, 0.24, 0.72]) {
      b.rod(brass, [x * 0.423, -2.38, z], [x * 0.423, -2.07, z], 0.016)
      b.box(0x41382e, x * 0.412, -2.24, z, 0.03, 0.221, 0.445)
    }
    b.rod(rope, [x * 0.424, -2.04, -0.92], [x * 0.424, -1.985, 0.92], 0.024)
    for (const z of [-1, 1]) b.rod(rope, [x * 0.85, -1.05, z * 1.4], [x * 0.435, -2.31, z * 0.76], 0.009)
  }
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      for (const end of [0.93, 0.15])
        b.rod(rope, [1.23 * x, -0.67, z * 1.13], [0.436 * x, -2.38, z * end], 0.016)
      b.ball(brass, x * 1.23, -0.68, z * 1.13, 0.048)
      b.rod(wood, [x * 0.41, -2.31, z * 0.93], [x * 0.41, -2.05, z * 0.93], 0.029)
    }
  b.box(wood, 0, -2.45, 0, 0.92, 0.35, 1.94)
  b.oval(0x7b4223, 0, -2.57, 0, 0.459, 0.2, 0.96)
  for (const k of [-1, 1]) {
    b.box(wood, 0.422 * k, -2.06, 0, 0.065, 0.058, 1.9)
    b.box(wood, 0, -2.06, k * 0.94, 0.86, 0.054, 0.07)
  }
  b.box(0x583c2a, 0, -2.22, 0, 0.78, 0.14, 1.76)
  for (const k of [-1, 1]) {
    b.box(0x704326, k * 0.36, -2.43, -0.975, 0.044, 0.33, 0.04)
    b.box(brass, k * 0.25, -2.22, -0.891, 0.026, 0.19, 0.025)
  }
  for (let k = 0; k < 5; k++)
    b.box(k === 0 || k === 4 ? brass : 0x59321a, 0, -2.58 + k * 0.071, -0.975, 0.87, 0.016, 0.015)
  for (const y of [-2.58, -2.44, -2.32]) b.box(y === -2.44 ? rope : brass, 0, y, 0, 0.933, 0.044, 1.88)
  for (let i = -3; i <= 3; i++) b.box(0x663318, 0, -2.45, i * 0.299, 0.94, 0.33, 0.036)
  b.rod(rope, [0, -2.43, -0.89], [0, -2.43, -1.23], 0.085)
  const prop = group(root, 0, -2.43, -1.23),
    blade = new Batch()
  blade.oval(brass, 0, 0, 0, 0.122, 0.122, 0.16)
  for (let k = 0; k < 3; k++) {
    const a = (k * TAU) / 3
    blade.oval(0xc4894c, sin(a) * 0.33, cos(a) * 0.33, 0, 0.075, 0.34, 0.038, [0, 0.27, -a])
  }
  blade.finish(prop)
  b.finish(root)
  root.userData.prop = prop
  return root
}

function pine(b, x, z, s, R, small) {
  const base = [x, -0.24, z],
    mid = [x - 0.22 * s, 2.1 * s, z + 0.14 * s],
    top = [x + 0.14 * s, 3.2 * s, z]
  b.rod(rope, base, [x + 0.07 * s, 1.11 * s, z - 0.08 * s], 0.33 * s, 0.22 * s, 12)
  b.rod(rope, [x + 0.07 * s, 1.07 * s, z - 0.08 * s], mid, 0.23 * s, 0.19 * s, 11)
  b.rod(rope, mid, top, 0.24 * s, 0.13 * s)
  const n = small ? 6 : 12
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      r = i === 0 ? 0 : (1 + R()) * s,
      h = (4.65 - (0.52 * r) / s + R() * 0.37) * s
    const p = [x + cos(a) * r, h, z + sin(a) * r],
      elbow = [x + cos(a) * r * 0.68, h - 0.9 * s, z + sin(a) * r * 0.68]
    b.rod(rope, i % 3 ? top : mid, elbow, 0.14 * s, 0.082 * s, 5)
    b.rod(rope, elbow, p, 0.083 * s, 0.043 * s, 9)
    for (let j = 0; j < (small ? 2 : 7); j++) {
      const q = R() * TAU,
        d = R() * 1.18 * s,
        w = (1.14 + R() * 1.26) * s
      const pt = [p[0] + cos(q) * d, p[1] + s * (R() - 0.28), p[2] + sin(q) * d]
      if (j < 4) b.rod(rope, elbow, pt, 0.046 * s, 0.019 * s)
      sprig(b, ...pt, w, w * 0.58, q, 0.83 + 0.32 * R())
    }
  }
}
function cypress(b, x, z, s) {
  b.cyl(rope, x, s, z, 0.07 * s, 0.2 * s, 2 * s)
  for (let i = 0; i < 19; i++) {
    const w = s * (1.76 - 0.073 * i)
    sprig(b, x, (0.94 + i * 0.24) * s, z, w, s * 2.12, i * 0.23, 0.51 + 0.019 * i)
  }
}
function cottage(b, l) {
  b.box(0xf6e0bd, 0.4, 1.44, 0, 5.8, 3, 4.3)
  for (const k of [-1, 1]) {
    b.tri(0xf6e0bd, [-2.5, 2.92, k * 2.15], [3.3, 2.92, k * 2.15], [0.4, 4.52, k * 2.15])
    b.box(0xa74320, 0.4 + 1.57 * k, 3.66, 0, 3.85, 0.22, 5, [0, 0, -k * 0.5])
    for (let j = 0; j < 6; j++)
      b.box(0x8e391b, 0.4 + (0.24 + j * 0.55) * k, 4.5 - j * 0.3, 0, 0.085, 0.14, 5, [0, 0, -k * 0.5])
    l.box(0xffffff, 1.75 * k + 0.4, 1.74, 2.175, 1.15, 1.29, 0.08)
    b.box(rope, 1.75 * k + 0.4, 1.74, 2.24, 0.09, 1.41, 0.08)
    b.box(rope, 1.75 * k + 0.4, 1.67, 2.24, 1.3, 0.08, 0.08)
  }
  b.box(0xebd3b6, 2.28, 4.28, -0.51, 0.64, 2, 0.7)
  b.box(rope, 2.28, 5.28, -0.51, 0.85, 0.17, 0.81)
  b.box(wood, 0.4, 1.18, 2.16, 1.12, 2.36, 0.08)
}
function lighthouse(b, l) {
  for (let i = 0; i < 4; i++)
    b.cyl(i % 2 ? 0xbb4221 : 0xfff4de, 0, 0.88 + 1.76 * i, 0, 1.64 - i * 0.18, 1.82 - i * 0.18, 1.76, 36)
  b.cyl(rope, 0, 7.03, 0, 1.73, 1.73, 0.21, 32)
  b.cyl(rope, 0, 7.63, 0, 1.06, 1.18, 1.1, 32)
  l.cyl(cream, 0, 8.25, 0, 1.01, 1.01, 1.32, 32)
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10
    b.cyl(rope, cos(a), 8.29, sin(a), 0.064, 0.064, 1.53, 5)
    b.cyl(rope, cos(a) * 1.6, 7.49, sin(a) * 1.6, 0.035, 0.035, 0.84, 5)
  }
  b.ring(rope, 0, 7.9, 0, 1.6, 0.047, axial)
  b.cyl(0xb42c15, 0, 9.48, 0, 0.13, 1.48, 1.16, 36)
  b.cyl(rope, 0, 10.26, 0, 0.06, 0.08, 0.65)
  b.box(rope, 0, 0.93, 1.72, 0.85, 1.81, 0.12)
  b.box(rope, 0, 4.38, 1.36, 0.46, 1, 0.15)
}
function sailboat(b) {
  // Broad curved sails made of horizontal ribs.
  b.rod(wood, [1.4, 0.3, 0], [1.4, 11.9, 0], 0.084, 0.045)
  b.rod(wood, [-5, 1, 0], [1.4, 11.9, 0], 0.026)
  b.oval(0x874722, 0, 0.83, 0, 4.14, 0.85, 1.07)
  b.box(cream, 0, 1, 0, 8.37, 0.16, 1.63)
  for (const k of [1, -1]) {
    const point = (i, j) => {
      const h = i / 20,
        u = j / 9
      return [
        1.4 - k * (0.12 + (k > 0 ? 5.24 : 3.3) * u * (1 - h) + sin(h * PI) * (k > 0 ? 2.1 : 0.53)),
        1.45 + 10 * h + sin(u * PI) * (1 - h) * 0.4,
        (1 - h) * sin(u * PI) * 1.33 + 0.4 * h,
      ]
    }
    canvasSail(b, point)
  }
}
function gallery(root, b, src) {
  const frames = []
  const loader = new T.TextureLoader()
  root.userData.exhibit = (files) =>
    frames.forEach((panel, i) => {
      const file = files[i]
      if (panel.name === file) return
      panel.name = file
      const texture = loader.load(src(file + '.webp'), (map) => {
        const fraction = Math.min(1, ((2 / 3) * map.image.height) / map.image.width)
        map.repeat.x = fraction
        map.offset.x = (1 - fraction) / 2
      })
      texture.colorSpace = T.SRGBColorSpace
      panel.material.map?.dispose()
      panel.material.map = texture
      panel.material.needsUpdate = true
    })
  for (let i = 0; i < 2; i++) {
    const x = (i - 0.5) * 3.54
    b.box(wood, x, 2.96, 0.6, 3.29, 4.7, 0.24)
    b.box(cream, x, 2.96, 0.74, 3, 4.37, 0.08)
    for (let k of [-1, 1]) b.box(rope, x + k, 1.24, 0.45, 0.16, 2.58, 0.16)
    const mesh = new T.Mesh(new T.PlaneGeometry(2.56, 3.84), new T.MeshLambertMaterial())
    frames.push(mesh)
    mesh.position.set(x, 2.96, 0.794)
    root.add(mesh)
  }
}
function cascade(root, b, angle, width, length) {
  const flow = (root.userData.flow ??= { value: 0 })
  const water = new T.Mesh(
    new T.PlaneGeometry(2.19, 16, 18, 44),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms: { clock: flow, dusk: { value: 0 } },
      vertexShader:
        'varying vec2 tex; void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 tex; uniform float clock,dusk;
        float rnd(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
        float noise(vec2 p){
          vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);
          return mix(mix(rnd(i),rnd(i+vec2(1,0)),q.x),mix(rnd(i+vec2(0,1)),rnd(i+1.),q.x),q.y);
        }
        void main(){
          float y=tex.y,f=1.-y;
          float mist=noise(vec2(tex.x*6.-clock*.6,y*14.+clock*1.4));
          float x=tex.x+.019*sin(15.*y+clock*2.7)+.26*f*(mist-.5);
          vec2 uv=vec2(x*22.,(1.-sqrt(f))*9.+clock*4.6);
          float stream=.64*noise(uv)+.36*noise(uv*2.79);
          float rim=1.-smoothstep(.19,.41,abs(x-.5)+.089*mist);
          float fall=smoothstep(.075,.59,y+.18*(mist-.5));
          vec3 base=mix(vec3(.49,.697,.762),vec3(.924,.977,1.),smoothstep(.14,.83,stream)+f*.34);
          vec3 c=mix(base,base*vec3(.15,.28,.45),dusk);
          gl_FragColor=vec4(c,fall*rim*(.51+.58*stream));
        }`,
    }),
  )
  const pos = water.geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const t = (8 - pos.getY(i)) / 16
    pos.setZ(i, 3.32 * Math.sqrt(t))
    pos.setX(i, pos.getX(i) * (1 + t * 1.77))
  }
  water.geometry.computeVertexNormals()
  const r = b.coast.edge(angle)
  water.scale.set(width, length / 16, 1)
  water.rotation.y = PI / 2 - angle
  water.position.set(r * cos(angle), b.coast.height(angle, 1) + 0.31 - length / 2, r * sin(angle))
  root.add(water)
}

function retreat(root) {
  const meadow = group(root),
    camp = group(root),
    lookout = group(root)
  const bench = new Batch(),
    tent = new Batch(),
    lights = new Batch(),
    glass = new Batch()
  for (const k of [-1, 1]) {
    bench.box(rope, k * 1.6, 0.48, 3, 0.21, 0.96, 0.94)
    bench.box(rope, k * 1.6, 1.07, 2.61, 0.18, 1.44, 0.17)
    bench.box(wood, 0, 1.42 + k * 0.19, 2.61, 4.05, 0.31, 0.1)
    bench.box(wood, 0, 0.94, 3.09 + k * 0.21, 4.05, 0.11, 0.4)
    tent.box(cream, 1 + k * 1.34, 1.71, 2.83, 4.45, 0.081, 4.4, [0, 0, -k * 0.91])
    tent.rod(wood, [1 + k * 2.91, 0.09, 5.06], [1 - k * 0.32, 3.91, 5.06], 0.065)
    tent.rod(rope, [k * 4.65, 0, 4], [k * 4.65, 4.48, 4], 0.078)
  }
  tent.tri(0x9a5c2e, [-1.62, 0.05, 4.91], [1, 3.41, 4.91], [3.62, 0.05, 4.91])
  tent.tri(rope, [0.13, 0.06, 4.94], [1, 3.29, 4.94], [1.87, 0.06, 4.94])
  for (let i = 0; i < 14; i++) {
    const p = (t) => [-4.65 + t * 9.3, 4.43 - 0.72 * sin(PI * t), 4]
    tent.rod(rope, p(i / 14), p((i + 1) / 14), 0.023)
    lights.ball(cream, ...p(i / 14), 0.098)
  }
  for (let i = 0; i < 3; i++) {
    glass.rod(wood, [1 + cos((i * TAU) / 3) * 1.63, 0.02, 3 + sin((i * TAU) / 3) * 1.63], [1, 2.98, 3], 0.1)
  }
  glass.rod(rope, [1, 2.96, 1.4], [1, 4.13, 5.43], 0.38, 0.53, 32)
  glass.rod(brass, [1, 4.09, 5.27], [1, 4.16, 5.58], 0.58, 0.58, 32)
  glass.rod(0x28425d, [1, 4.16, 5.58], [1, 4.17, 5.6], 0.46, 0.46, 32)
  for (const obj of [meadow, camp, lookout]) obj.rotation.y = -0.78
  bench.finish(meadow)
  tent.finish(camp)
  lights.finish(camp, lamps)
  glass.finish(lookout)
  root.userData.decorate = (id) =>
    [meadow, camp, lookout].forEach((node, i) => {
      node.visible = id === i
    })
  root.userData.decorate(0)
}

function inspiration(b) {
  // Brass meridians around the celestial globe.
  b.cyl(rope, 0, 1, 1, 0.46, 0.75, 2, 20)
  b.cyl(brass, 0, 2, 1, 1.25, 1.25, 0.24, 32)
  for (let k = 0; k < 3; k++) b.ring(brass, 0, 4.41, 1, 2.48, 0.108, [0.4, (k * PI) / 3, 0.23])
  b.oval(0x32506b, 0, 4.41, 1, 1.25, 1.25, 1.25)
  b.rod(brass, [-1.29, 0.93, 1], [1.29, 7.87, 1], 0.074)
}
function studio(b, l) {
  b.cyl(cream, 0, 1.6, 0, 3.1, 3.6, 3.26, 36)
  b.cyl(rope, 0, 3.27, 0, 3.27, 3.27, 0.29, 36)
  l.cyl(cream, 0, 3.96, 0, 2.78, 2.78, 1.17, 32)
  b.oval(0x36516c, 0, 4.46, 0, 3.23, 2.86, 3.23)
  for (let j = 0; j < 12; j++) {
    const a = (j * TAU) / 12
    b.cyl(rope, 2.84 * cos(a), 3.99, 2.84 * sin(a), 0.089, 0.089, 1.52)
  }
  b.box(rope, 0, 1.21, 3.38, 1.39, 2.53, 0.16)
}
export function island(type, src) {
  const root = group(),
    b = new Batch(),
    l = new Batch(),
    R = seed(453 + type),
    small = type >= 5
  b.root = root
  terrain(b, type, small)
  if (type === 0) {
    cascade(root, b, 1.16, 1.13, 16.8)
    cascade(root, b, 0.86, 0.27, 10.24)
    gallery(root, b, src)
    pine(b, 4, -2, 1.46, R)
    cypress(b, -5, 0, 1.26)
    cypress(b, -6, 1, 0.95)
  }
  if (type === 1) {
    const tower = group(root, 1.8, 0.43, 0),
      walls = new Batch(),
      glow = new Batch()
    lighthouse(walls, glow)
    walls.finish(tower)
    glow.finish(tower, lamps)
    tower.scale.setScalar(0.53)
    cypress(b, 4.9, -2, 0.63)
    cypress(b, 5.91, -2.51, 0.48)
    cypress(b, 6.9, -1.51, 0.34)
    pine(b, -5, -2, 0.45, R)
  }
  if (type === 2) {
    const vessel = group(root, -2.19, 0.04, 1.94, 0.16)
    const rig = new Batch()
    rig.root = vessel
    sailboat(rig)
    rig.finish(vessel)
    vessel.scale.setScalar(0.91)
    pine(b, 5.26, -1.55, 1.47, R)
    cypress(b, 7.31, -0.64, 1.23)
    cypress(b, 7.89, 1.11, 1.01)
  }
  if (type === 3) {
    cottage(b, l)
    cypress(b, -4.72, 0, 0.62)
    cypress(b, 5.23, -1, 1.02)
  }
  if (type === 4) {
    pine(b, 3.5, -1.57, 1.72, R)
    retreat(root)
    cascade(root, b, 1.86, 0.69, 14)
  }
  if (type === 5) {
    inspiration(b)
    pine(b, -4, -1, 1.18, R, true)
    cascade(root, b, 2.35, 0.74, 20)
  }
  if (type === 6) {
    studio(b, l)
    cypress(b, 4.38, -1, 0.84)
    cypress(b, -5, -1, 1.16)
  }
  if ([2, 4, 5, 6].includes(type)) {
    for (const k of [-1, 1]) {
      b.rod(rope, [k * 0.89, -0.06, 7.9], [k * 0.89, -0.06, 13.23], 0.135)
      b.rod(wood, [k * 0.91, -2.38, 8.47], [k * 0.91, 0.05, 12.9], 0.098)
      b.rod(rope, [k * 0.91, -2.48, 8.47], [k * 0.91, 0.05, 8.47], 0.129)
    }
    for (let i = 0; i < 13; i++) b.box(i % 2 ? wood : 0xb2743e, 0, 0.14, 8 + i * 0.42, 2.28, 0.19, 0.395)
    for (let k of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x = k * 1.07,
          z = 8.5 + 2.21 * i
        b.cyl(rope, x, -0.32, z, 0.095, 0.12, 2.16, 7)
        if (i === 2) l.ball(cream, x, 0.84, z, 0.119)
      }
  }
  b.finish(root)
  grow(b)
  installResident(root, type, b.coast)
  if (l.pos.length) l.finish(root, lamps)
  return root
}
