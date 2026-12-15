import * as T from 'three'
import { seed, v } from './geometry'

// Attribute values below zero are hard or woven surfaces. Positive values
// are the length of the pile in local space, independent of the island's scale.
export const fabric = -1,
  enamel = -2
export const plush = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: T.DoubleSide })

// A camera-facing, bent ribbon per fibre. Normals follow the underlying coat,
// not the ribbon plane, so turning a head doesn't make its hair flash black.
const pile = new T.ShaderMaterial({
  uniforms: { dusk: { value: 0 }, clock: { value: 0 } },
  side: T.DoubleSide,
  vertexShader: `
    attribute vec3 root;
    attribute vec3 strand;
    attribute vec4 dye;
    uniform float dusk,clock;
    varying vec3 tint;
    void main(){
      float t=position.y;
      float len=length(strand);
      vec3 sight=normalize(-(modelViewMatrix*vec4(root,1.)).xyz * mat3(modelViewMatrix));
      vec3 axis=normalize(cross(strand,sight)+vec3(.000001));
      vec3 curl=normal*(.30*t*(1.-t)*len);
      float breeze=sin(clock*1.45+root.x*4.+root.y*2.3)*.047*t*t*smoothstep(.05,.16,len);
      vec3 translated=root+strand*t+curl+vec3(breeze*len,0.,0.);
      float width=mix(.00285,.00475,smoothstep(.035,.18,len))*(1.-t*.96);
      vec3 transformed=translated+axis*width*position.x*dye.a;
      #include <project_vertex>
      vec3 n=normalize(mat3(modelMatrix)*normal);
      vec3 light=normalize(vec3(-.94,.61,.09));
      float key=smoothstep(-.38,1.,dot(n,light));
      float fill=max(dot(n,normalize(vec3(.38,.35,-.49))),0.);
      float edge=pow(1.-abs(dot(sight,normal)),2.75);
      vec3 day=mix(vec3(.49,.44,.46),vec3(.79,.79,.83),n.y*.5+.5)
               +key*vec3(.89,.66,.48)+fill*vec3(.27,.23,.2);
      vec3 night=vec3(.275,.342,.505)+key*vec3(.237,.34,.69)+fill*vec3(.034,.099,.211);
      vec3 soft=mix(day,night,dusk);
      tint=dye.rgb*soft*(.773+.366*t+.083*t*t);
      tint+=sqrt(dye.rgb)*soft*(.052+.32*edge)*t;
    }`,
  fragmentShader: `
    varying vec3 tint;
    void main(){
      gl_FragColor=vec4(tint,1.);
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`,
})

export function lightResidents(sky) {
  sky.fade(pile)
  sky.fade(plush)
  const fade = plush.onBeforeCompile
  plush.onBeforeCompile = (shader) => {
    fade(shader)
    shader.vertexShader =
      'attribute vec2 lockUV; varying vec2 fibre; attribute float surface; varying float finish; varying vec3 localPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nfinish=surface; localPoint=position; fibre=lockUV;',
      )
    shader.fragmentShader =
      `
       varying vec2 fibre;\n       varying float finish;
       varying vec3 localPoint;
       float floss(vec3 p) {
         p=fract(p*vec3(.1031,.1030,.0973));
         p+=dot(p,p.yzx+33.33);
         return fract((p.x+p.y)*p.z);
       }
       float grain(vec3 p) {
         vec3 i=floor(p), w=fract(p); w=w*w*(3.-2.*w);
         vec2 q=vec2(0.,1.);
         return mix(mix(mix(floss(i),floss(i+q.yxx),w.x),mix(floss(i+q.xyx),floss(i+q.yyx),w.x),w.y),
           mix(mix(floss(i+q.xxy),floss(i+q.yxy),w.x),mix(floss(i+q.xyy),floss(i+q.yyy),w.x),w.y),w.z);
       }
    ` +
      shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          `
        #include <roughnessmap_fragment>
        bool glossy=finish < -1.5 && finish > -2.5;
        bool fleece=finish>.001 || abs(finish+1.)<.1;
        float detail=1.-smoothstep(.009,.049,max(length(dFdx(localPoint)),length(dFdy(localPoint))));
        if(glossy) roughnessFactor=.245;
        // Longitudinal grooves, smaller wisps and a soft anisotropic highlight.
        // Filter the fine component out before it can shimmer at map distances.
        float silky=float(finish < -2.5);
        float flow=fibre.y*6.2831853;
        float along=fibre.x;
        float groove=0.;
        float shine=0.;
        float sampleWidth=fwidth(fibre.y);
        vec3 comb=dFdx(vViewPosition)*dFdy(fibre.y)-dFdy(vViewPosition)*dFdx(fibre.y);
        if(silky>.5){
          float phase=flow+.034*sin(flow*4.+along*4.)+.018*cos(flow*7.-along*3.);
          float streak=sin(16.*phase+1.12*sin(phase*7.+along*4.));
          float fine=1.-smoothstep(.002,.016,sampleWidth);
          float wisp=(grain(vec3(phase*34.,along*3.,3.1))-.5)*fine;
          groove=.068*streak+wisp*.56+.076*cos(phase*64.)*fine;
          diffuseColor.rgb*=1.+groove*detail;
          roughnessFactor=.83;
          vec3 tangent=comb/max(length(comb),.0000001);
          vec3 halfAngle=normalize(normalize(vViewPosition)+vec3(-.44,.77,.39));
          float alignment=dot(halfAngle,tangent);
          float spec=pow(max(0.,1.-alignment*alignment),19.);
          shine=spec*(.73+.34*streak+wisp*.51)*smoothstep(.018,.38,along);
        }
        if(fleece && detail>.01){
          vec3 p=localPoint;
          float yarn=grain(p*vec3(133.,81.,127.))-.5;
          float knit=sin(p.x*305.+p.z*137.+sin(p.y*226.)*2.8);
          float variation=finish>0.? yarn*.42 : yarn*.203+knit*.042;
          diffuseColor.rgb*=1.+detail*variation;
          roughnessFactor=.94;
        }
      `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
        float rim=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);
        outgoingLight=outgoingLight*.80 + diffuseColor.rgb*.294;
        if(fleece){
          outgoingLight*=.93;
          outgoingLight+=sqrt(diffuseColor.rgb)*rim*.27;
        }
        if(silky>.5){
          float facing=max(.0,dot(normal,normalize(vec3(-.36,.7,.51))));
          vec3 silkHue=mix(sqrt(diffuseColor.rgb),vec3(1.,.977,.965),.39);
          outgoingLight+=silkHue*(shine*(.062+.193*facing)+rim*.132);
        }
        if(glossy){
          vec3 reflection=reflect(-normalize(vViewPosition),normal);
          outgoingLight+=vec3(.29,.37,.49)*pow(max(0.,dot(reflection,normalize(vec3(-.42,.74,.56)))),9.);
          outgoingLight+=vec3(.28,.31,.43)*rim;
        }
        #include <opaque_fragment>`,
        )
  }
}
const point = v(),
  a = v(),
  b = v(),
  c = v(),
  n = v(),
  u = v(),
  w = v(),
  rgb = v(),
  dir = v()
const { sin, cos, abs, sqrt, max, min } = Math
const ramp = (t, lo, hi) => min(1, max(0, (t - lo) / (hi - lo)))
const read = (array, i, j, k) =>
  point
    .fromArray(array, i)
    .multiplyScalar(j)
    .addScaledVector(a.fromArray(array, i + 3), k)
    .addScaledVector(b.fromArray(array, i + 6), 1 - j - k)

// Generate randomly distributed barycentric roots once. Any prefix is a
// complete coat, so distant islands can use fewer fibres without bald patches.
function strands(mesh, patches) {
  const { position, normal, color } = mesh.geometry.attributes
  const random = seed(position.count + 144335)
  const tris = [],
    weights = [],
    parts = []
  let mass = 0
  for (const part of patches) {
    for (let i = part.start; i < part.end; i += 9) {
      a.fromArray(position.array, i)
      b.fromArray(position.array, i + 3).sub(a)
      c.fromArray(position.array, i + 6).sub(a)
      const area = b.cross(c).length() * 0.5
      if (area < 1e-9) continue
      mass += area * part.density
      weights.push(mass)
      tris.push(i)
      parts.push(part)
    }
  }
  const count = Math.min(99000, Math.ceil(mass))
  if (!count) return
  const g = new T.InstancedBufferGeometry()
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 0.48, 0, 1, 0.48, 0, 0, 1, 0], 3),
  )
  g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4])
  const roots = new Float32Array(count * 3),
    normals = new Int8Array(count * 3),
    lengths = new Float32Array(count * 3),
    dye = new Float32Array(count * 4)
  const p = v()
  for (let h = 0; h < count; h++) {
    const k = random() * mass
    let l = 0,
      r = weights.length - 1
    while (l < r) {
      const mid = (l + r) >> 1
      if (weights[mid] < k) l = mid + 1
      else r = mid
    }
    const patch = parts[l],
      i = tris[l]
    const j = sqrt(random()),
      q = j * random()
    p.copy(read(position.array, i, 1 - j, q))
    n.copy(read(normal.array, i, 1 - j, q)).normalize()
    rgb.copy(read(color.array, i, 1 - j, q))
    const { x, y, z } = p,
      jitter = random() - 0.5
    let length = patch.length
    if (patch.flow === 'face') {
      // A short muzzle leaves room for the embroidered features, with longer,
      // outward-swept cheek tufts. Blend it into the crown and the back.
      const cheek = ramp(abs(x), 0.57, 0.989)
      const short = ramp(z, 0.29, 0.64) * (1 - cheek) * ramp(0.56 - y, 0.04, 0.28)
      const eye = Math.hypot(abs(x) - 0.424, y + 0.033)
      length *= 1 - 0.667 * short
      if (z > 0.404) length *= 0.19 + 0.81 * ramp(eye, 0.206, 0.34)
      if (z > 0.62) length *= 0.16 + 0.84 * ramp(Math.hypot(x, y + 0.209), 0.159, 0.26)
      dir.set(x * 0.99, -0.47 - 0.32 * abs(x) + 0.25 * sin(9 * x), -0.397)
    } else if (patch.flow?.tangents) {
      dir.fromArray(patch.flow.tangents, i - patch.start)
    } else dir.set(n.x * 0.34, -1, -0.115)
    const tangent = dir.addScaledVector(n, -n.dot(dir)).normalize()
    const sway = 0.32 * sin(24 * x + 13 * y + 3 * sin(z * 5)) + 0.163 * cos(37 * y - 28 * z)
    u.crossVectors(n, tangent)
    const spread = patch.flow?.coord ? 0.099 : patch.flow === 'face' ? 0.71 : 0.54
    const silk = !!patch.flow?.coord
    tangent
      .addScaledVector(u, silk ? 0.061 * sway + 0.037 * jitter : sway + jitter * 0.79)
      .addScaledVector(n, spread + (silk ? 0.124 : 0.45) * random())
      .normalize()
    const extent = length * (0.64 + 0.7 * random()) * (random() < 0.029 ? 1.55 : 1)
    p.addScaledVector(n, -min(0.005, length * 0.11)).toArray(roots, h * 3)
    tangent.multiplyScalar(extent).toArray(lengths, h * 3)
    w.copy(n)
      .addScaledVector(u, 0.28 * jitter)
      .normalize()
      .multiplyScalar(127)
      .toArray(normals, h * 3)
    const f = 0.856 + 0.296 * random() + 0.063 * cos(y * 63 + 14 * z + 9 * sin(10 * x))
    rgb.multiplyScalar(f).toArray(dye, h * 4)
    dye[h * 4 + 3] = (silk ? 0.47 : 1) * (0.48 + 0.68 * random())
  }
  for (const [key, data, size] of [
    ['root', roots, 3],
    ['normal', normals, 3],
    ['strand', lengths, 3],
    ['dye', dye, 4],
  ])
    g.setAttribute(key, new T.InstancedBufferAttribute(data, size, key === 'normal'))
  mesh.geometry.computeBoundingSphere()
  g.boundingSphere = mesh.geometry.boundingSphere.clone()
  g.boundingSphere.radius += 0.34
  g.instanceCount = count
  const coat = new T.Mesh(g, pile)
  coat.name = 'pile'
  coat.raycast = () => {}
  mesh.add(coat)
  return coat
}

export function finishSurface(mesh, patches, finish) {
  const attr = new Float32Array(mesh.geometry.attributes.position.count)
  if (finish) attr.fill(finish)
  const strandsUV = new Float32Array(attr.length * 2)
  for (const patch of patches) {
    attr.fill(patch.flow?.coord ? -3 : patch.length, patch.start / 3, patch.end / 3)
    if (patch.flow?.coord) strandsUV.set(patch.flow.coord, (patch.start / 3) * 2)
  }
  mesh.geometry.setAttribute('lockUV', new T.BufferAttribute(strandsUV, 2))
  mesh.geometry.setAttribute('surface', new T.BufferAttribute(attr, 1))
  const hair = patches.filter((p) => p.length > 0)
  if (hair.length) strands(mesh, hair)
}

// Quantise the distant mesh to sub-pixel cells. The vertex buffers, pose
// and materials are shared with the close-up mesh, only the index differs.
function miniature(full) {
  const { position, surface } = full.attributes
  const table = new Map(),
    slots = new Uint32Array(position.count)
  for (let i = 0; i < position.count; i++) {
    const key =
      Math.round(position.getX(i) * 12) +
      256 * Math.round(position.getY(i) * 12) +
      65536 * Math.round(position.getZ(i) * 12) +
      16777216 * Math.round(surface.getX(i) * 50)
    if (!table.has(key)) table.set(key, i)
    slots[i] = table.get(key)
  }
  const idx = full.index.array,
    triangles = []
  for (let i = 0; i < idx.length; i += 3) {
    const a = slots[idx[i]],
      b = slots[idx[i + 1]],
      c = slots[idx[i + 2]]
    if (a !== b && a !== c && b !== c) triangles.push(a, b, c)
  }
  const small = new T.BufferGeometry()
  small.setIndex(triangles)
  for (const [key, attr] of Object.entries(full.attributes)) small.setAttribute(key, attr)
  return small
}

export function groom(root) {
  const coats = [],
    details = []
  root.traverse((o) => {
    if (o.material === plush && o.geometry.index.count > 540)
      details.push([o, o.geometry, miniature(o.geometry)])
    if (o.material === pile) coats.push([o, o.geometry.instanceCount])
  })
  let far = false
  return (size, t) => {
    const small = size < (far ? 38 : 34)
    if (far !== small) {
      far = small
      for (const [o, high, low] of details) o.geometry = far ? low : high
    }
    pile.uniforms.clock.value = t
    const f = Math.min(1, (size / 230) ** 1.9)
    for (const [obj, count] of coats) {
      obj.visible = size > 23
      obj.geometry.instanceCount = Math.ceil(count * f)
    }
  }
}
