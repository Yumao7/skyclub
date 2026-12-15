import * as T from 'three'

// Bake the static parts of each miniature into one coloured mesh. Only moving
// pieces, glass, paintings and lights need separate draw calls.
const primitive = new Map()
export const clay = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: T.DoubleSide })
export const lamps = new T.MeshBasicMaterial({ color: 0xffe18b })
export const v = (x, y, z) => new T.Vector3(x, y, z)
export const TAU = Math.PI * 2
export const seed = (n) => () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296
export function group(parent, x = 0, y = 0, z = 0, rot = 0) {
  const node = new T.Group()
  node.position.set(x, y, z)
  node.rotation.y = rot
  parent?.add(node)
  return node
}
function geo(key, make) {
  if (!primitive.has(key)) primitive.set(key, make())
  return primitive.get(key)
}
const up = v(0, 1, 0)
const mat = new T.Matrix4(),
  normalMat = new T.Matrix3(),
  pt = v(),
  nm = v()
export class Batch {
  pos = []
  norm = []
  rgb = []
  add(g, c, p, s = [1, 1, 1], rot = [0, 0, 0], tint = 0) {
    const { position, normal } = g.attributes
    const color = new T.Color(c)
    mat.compose(
      v(...p),
      rot.isQuaternion ? rot : new T.Quaternion().setFromEuler(new T.Euler(...rot)),
      v(...s),
    )
    normalMat.getNormalMatrix(mat)
    for (let i = 0; i < (g.index?.count ?? position.count); i++) {
      const j = g.index ? g.index.getX(i) : i
      pt.fromBufferAttribute(position, j).applyMatrix4(mat)
      nm.fromBufferAttribute(normal, j).applyNormalMatrix(normalMat)
      const f = 1 + tint * (position.getY(j) - 0.65)
      this.pos.push(pt.x, pt.y, pt.z)
      this.norm.push(nm.x, nm.y, nm.z)
      this.rgb.push(color.r * f, color.g * f, color.b * f)
    }
  }
  box(c, x, y, z, w, h, d, r) {
    this.add(
      geo('box', () => new T.BoxGeometry()),
      c,
      [x, y, z],
      [w, h, d],
      r,
    )
  }
  ball(c, x, y, z, w, h = w, d = w, detail = 1, r) {
    this.add(
      geo('b' + detail, () => new T.IcosahedronGeometry(1, detail)),
      c,
      [x, y, z],
      [w, h, d],
      r,
      0.25,
    )
  }
  oval(c, x, y, z, w, h, d, r) {
    this.add(
      geo('oval', () => new T.SphereGeometry(1, 28, 18)),
      c,
      [x, y, z],
      [w, h, d],
      r,
    )
  }
  cyl(c, x, y, z, top, bottom, h, n = 12, r, tint = 0) {
    const k = top / bottom
    this.add(
      geo('c' + n + '_' + k, () => new T.CylinderGeometry(k, 1, 1, n)),
      c,
      [x, y, z],
      [bottom, h, bottom],
      r,
      tint,
    )
  }
  rod(c, p, q, w, top = w, n = 7) {
    const a = v(...p),
      b = v(...q),
      d = b.clone().sub(a)
    this.cyl(
      c,
      ...a.lerp(b, 0.5).toArray(),
      top,
      w,
      d.length(),
      n,
      new T.Quaternion().setFromUnitVectors(up, d.normalize()),
    )
  }
  ring(c, x, y, z, r, t, rot) {
    this.add(
      geo('ring' + t / r, () => new T.TorusGeometry(1, t / r, 7, 36)),
      c,
      [x, y, z],
      [r, r, r],
      rot,
    )
  }
  tri(c, a, b, d) {
    const n = v(...b)
      .sub(v(...a))
      .cross(v(...d).sub(v(...a)))
      .normalize()
    const color = new T.Color(c)
    for (const p of [a, b, d]) {
      this.pos.push(...p)
      this.norm.push(n.x, n.y, n.z)
      this.rgb.push(...color.toArray())
    }
  }
  finish(parent, material = clay) {
    const geometry = new T.BufferGeometry()
    for (const [name, buffer] of [
      ['position', this.pos],
      ['normal', this.norm],
      ['color', this.rgb],
    ])
      geometry.setAttribute(name, new T.Float32BufferAttribute(buffer, 3))
    const obj = new T.Mesh(geometry, material)
    obj.castShadow = obj.receiveShadow = material === clay
    parent.add(obj)
    return obj
  }
}
