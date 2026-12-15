import { Box3, Vector3 } from 'three'
import { Batch, group, lamps, TAU } from './geometry.js'
import { clearings, decorList } from '../profile-decor.js'

const { sin, cos, PI } = Math
const rope = 0x503728, wood = 0x945431, cream = 0xffedcc, brass = 0xe3a454
const red = 0xc64930, gold = 0xffc451, teal = 0x397c81, leaf = 0x608645

function swing(b) {
  for (const side of [-1, 1]) {
    for (const z of [-1, 1])
      b.rod(wood, [side * 2.1, 0, z], [side * 2, 4.2, 0], 0.14)
    b.rod(rope, [side, 1.2, 0], [side, 4.2, 0], 0.046)
    b.box(brass, side * 2, 1.25, 0, 0.22, 0.18, 1.6)
  }
  b.box(wood, 0, 4.2, 0, 4.9, 0.26, 0.3)
  b.box(teal, 0, 1.14, 0, 2.5, 0.2, 0.94)
  for (const x of [-0.86, 0, 0.86])
    b.ball(0xfffafa, x, 4.55, 0.16, 0.79, x ? 0.55 : 0.88, 0.55)
}

function garden(b) {
  b.cyl(cream, 0, 1.7, 0, 0.72, 1.12, 3.4, 10)
  b.cyl(red, 0, 4, 0, 0.06, 1.06, 1.35, 10)
  b.box(teal, 0, 0.64, 1, 0.65, 1.28, 0.2)
  for (let i = 0; i < 4; i++) {
    const a = 0.48 + i * TAU / 4
    b.box(wood, cos(a), 3.4 + sin(a), 1.1, 2.3, 0.12, 0.12, [0, 0, a])
    b.box(cream, 1.54 * cos(a), 3.4 + 1.54 * sin(a), 1.1, 1.38, 0.52, 0.1, [0, 0, a])
  }
  b.ball(brass, 0, 3.4, 1.23, 0.28)
  for (const k of [-1, 1]) {
    b.box(wood, k * 1.77, 0.21, 0.72, 1.45, 0.42, 0.94)
    for (let j = 0; j < 5; j++) {
      const x = k * (1.21 + j * 0.28)
      b.ball(leaf, x, 0.52, 0.75, 0.4)
      b.ball([red, cream, gold][j % 3], x, 0.81 + (j % 2) * 0.19, 0.89, 0.22)
    }
  }
}

function mailbox(b) {
  b.cyl(wood, 0, 1.25, 0, 0.22, 0.29, 2.5)
  b.box(wood, 0, 2.18, 0, 3.06, 0.23, 1.85)
  b.box(red, 0, 3, 0, 2.58, 1.55, 1.58)
  for (const k of [-1, 1]) {
    b.box(teal, k * 0.78, 4.07, 0, 1.83, 0.2, 2, [0, 0, -k * 0.5])
    b.rod(brass, [0, 2.87, 0.89], [k * 0.73, 3.25, 0.89], 0.045)
    b.rod(wood, [0, 1.1, 0], [k, 2.15, 0], 0.1)
  }
  b.box(cream, 0, 2.88, 0.82, 1.5, 0.86, 0.09)
  b.box(rope, 0, 3.53, 0.8, 1.72, 0.13, 0.09)
  b.rod(brass, [1.23, 3.4, 0.02], [1.23, 5.05, 0.02], 0.065)
  b.box(red, 1.76, 4.79, 0, 1, 0.56, 0.1)
}

function easel(b) {
  for (const k of [-1, 1]) b.rod(wood, [k * 1.53, 0, 0], [0, 4.91, 0], 0.142)
  b.rod(wood, [0, 0, -1.58], [0, 4.6, 0], 0.14)
  b.box(wood, 0, 1.43, 0.26, 4.3, 0.22, 0.81)
  b.box(cream, 0, 3, 0.25, 3.85, 2.93, 0.2)
  b.box(0x8fcfdd, 0, 3, 0.36, 3.55, 2.63, 0.03)
  b.ball(gold, 0.78, 3.57, 0.4, 0.45, 0.45, 0.04)
  b.tri(teal, [-1.77, 1.7, 0.44], [-0.6, 3.65, 0.44], [1.13, 1.7, 0.44])
  b.tri(leaf, [-0.93, 1.7, 0.46], [0.88, 2.94, 0.46], [1.77, 1.7, 0.46])
  for (let i = 0; i < 3; i++) b.cyl([red, teal, gold][i], i * 0.38 + 0.68, 1.7, 0.57, 0.15, 0.14, 0.31)
}

function moonLamp(b) {
  b.cyl(teal, 0, 0.3, 0, 0.45, 0.68, 0.6)
  b.cyl(teal, 0, 2.56, 0, 0.11, 0.21, 4.64)
  for (const y of [0.65, 3.94, 4.66]) b.cyl(brass, 0, y, 0, 0.28, 0.28, 0.16)
  b.box(teal, 0, 4.47, 0, 3.35, 0.17, 0.18)
  for (const side of [-1, 1]) {
    const x = side * 1.36, y = side < 0 ? 3.2 : 2.61
    b.rod(brass, [x, y, 0], [x, 4.5, 0], 0.047)
    b.cyl(cream, x, y, 0, 0.45, 0.32, 0.97, 6)
    b.cyl(teal, x, y + 0.64, 0, 0.12, 0.64, 0.38, 6)
    b.ball(gold, x, y - 0.53, 0, 0.18)
  }
  for (let j = 0; j <= 20; j++) {
    const a = 0.96 + j * 0.22
    b.ball(gold, 0.23 + cos(a) * 0.89, 5.77 + sin(a) * 0.89, 0, 0.06 + 0.25 * sin(Math.PI * j / 20))
  }
  for (let j = 0; j < 5; j++) {
    const a = j * TAU / 5
    b.tri(cream, [0.6, 5.82, 0.1], [0.6 + 0.52 * sin(a), 5.82 + 0.52 * cos(a), 0.1],
      [0.6 + 0.52 * sin(a + 2 * TAU / 5), 5.82 + 0.52 * cos(a + 2 * TAU / 5), 0.1])
  }
}

export function retreat(root, coast) {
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


  bench.finish(meadow)
  tent.finish(camp)
  lights.finish(camp, lamps)
  glass.finish(lookout)
  const items = [meadow, camp, lookout]
  for (const draw of [swing, garden, mailbox, easel, moonLamp]) {
    const model = group(root), batch = new Batch()
    draw(batch)
    batch.finish(model)
    items.push(model)
  }
  // Measure in island space before the island is moved into the flight scene.
  const slots = items.map((model, index) => {
    const bounds = new Box3().setFromObject(model, true)
    const size = bounds.getSize(new Vector3())
    const center = bounds.getCenter(new Vector3())
    model.position.set(-center.x, -bounds.min.y, -center.z)
    const slot = group(root)
    slot.name = 'decor-' + index
    slot.add(model)
    const scale = Math.min(1.15, 4.55 / size.x, 2.82 / size.z, 5.6 / size.y)
    slot.scale.setScalar(scale)
    // A low timber base keeps the feet on uneven ground.
    const base = new Batch()
    base.box(wood, 0, -0.24, 0, size.x + 0.24, 0.5, size.z + 0.24)
    base.finish(slot)
    return slot
  })
  root.userData.decorSlots = slots
  root.userData.decorate = (style) => {
    const ids = decorList(style)
    slots.forEach((slot, id) => {
      const order = ids.indexOf(id)
      slot.visible = order >= 0
      if (!slot.visible) return
      // Fixed meadow clearings, to the left and right of the path in the preview.
      const [x, z] = clearings[order]
      const a = Math.atan2(z, x)
      slot.position.set(x, coast.height(a, Math.hypot(x, z) / coast.edge(a)) + 0.18, z)
    })
  }
  root.userData.decorate(0)
}
