import * as T from 'three'
import { seed } from './geometry.js'

// Coordinates are relative to the camera box but move in world space. The same
// numbers drive the clouds, lit surfaces and falling particles during a change.
export function createClimate(scene, sky, state) {
  const current = sky.climate
  const target = new T.Vector4()
  let night = +state.night,
    time = 0
  const precipitation = new T.BufferGeometry()
  const random = seed(19031)
  const snow = 4000,
    rain = 6000,
    leaves = 235
  const size = snow + rain + leaves
  const points = new Float32Array(size * 3),
    kind = new Float32Array(size),
    phase = new Float32Array(size)
  for (let i = 0; i < size; i++) {
    kind[i] = i < rain ? 0 : i < rain + snow ? 1 : 2
    phase[i] = random()
    for (let k = 0; k < 3; k++) points[3 * i + k] = random() - 0.5
  }
  precipitation.setAttribute('position', new T.BufferAttribute(points, 3))
  precipitation.setAttribute('phase', new T.BufferAttribute(phase, 1))
  precipitation.setAttribute('kind', new T.BufferAttribute(kind, 1))
  const uniforms = {
    climate: { value: current },
    night: { value: night },
    time: { value: 0 },
    height: { value: 720 },
  }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
   uniform float time,height;
   uniform vec4 climate;
   attribute float phase,kind;
   varying vec4 attr;
   void main(){
    bool drop=kind<.5,leaf=kind>1.5;
    float a=drop?climate.x:(leaf?climate.z:climate.y);
    vec3 box=vec3(65.,36.,65.);
    float t=time+phase*47.;
    float vertical=drop?18.+phase*4.:(leaf?1.6:1.06)+phase*.85;
    vec3 movement=vec3((drop?-3.1:leaf?-2.21:-.73)*t,-vertical*t,.18*t);
    float sway=sin(1.5*t+phase*9.);
    if(!drop)movement.xz+=vec2(sway,cos(t*1.4))*(leaf?.87:.37);
    vec3 pos=mod(position*box+movement-cameraPosition+box*.5,box)-box*.5;
    vec4 eye=vec4(mat3(viewMatrix)*pos,1.);
    float depth=-eye.z;
    float weight=smoothstep(2.,5.5,depth)*(1.-smoothstep(22.,31.,length(pos)));
    if(a*weight<.002){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
    gl_Position=projectionMatrix*eye;
    float px=(drop?.39:leaf?.22:.099)*height*(.73+phase*.5)/max(depth,1.);
    gl_PointSize=clamp(px,1.55,drop?38.:leaf?25.:12.);
    attr=vec4(kind,a*weight,phase,leaf?t*2.+sway*.8:0.);
   }`,
    fragmentShader: `
   varying vec4 attr;
   uniform float night;
   void main(){
    vec2 p=gl_PointCoord-.5;
    float alpha=attr.y,rand=attr.z;
    vec3 col;
    if(attr.x<.5){
      float x=abs(p.x+p.y*.17);
      float line=1.-smoothstep(.002,.032+fwidth(p.x)*.72,x);
      alpha*=line*(1.-smoothstep(.21,.5,abs(p.y)))*(.31+.51*rand);
      col=mix(vec3(.83,.932,1.),vec3(.62,.79,.95),night);
    }else if(attr.x<1.5){
      float r=length(p);
      alpha*=(1.-smoothstep(.17,.5,r))*(.71+.29*rand);
      col=vec3(.984,.994,1.);
    }else{
      float c=cos(attr.w),s=sin(attr.w);
      p=mat2(c,s,-s,c)*p;
      float edge=abs(p.x)+p.y*p.y*1.15;
      alpha*=(1.-smoothstep(.215,.26,edge))*(.64+.36*abs(c));
      col=mix(vec3(.77,.245,.064),vec3(1.,.722,.18),rand)*(.92+.18*sign(p.x))*(1.-.46*night);
    }
    if(alpha<.01)discard;
    gl_FragColor=vec4(col,alpha);
   }`,
  })
  const particles = new T.Points(precipitation, material)
  particles.frustumCulled = false
  particles.renderOrder = 8
  scene.add(particles)
  function choose() {
    target.set(
      +(state.weather === 'rain'),
      +(state.weather === 'snow'),
      +(state.season === 'autumn'),
      +(state.season === 'winter'),
    )
  }
  choose()
  current.copy(target)
  function tick(dt, height) {
    const delta =
      Math.abs(night - Number(state.night)) +
      Math.abs(current.x - target.x) +
      Math.abs(current.y - target.y) +
      Math.abs(current.z - target.z) +
      Math.abs(current.w - target.w)
    if (delta > 0) {
      const k = state.still || delta < 0.008 ? 1 : 1 - Math.exp(-5 * dt)
      current.lerp(target, k)
      night = T.MathUtils.lerp(night, +state.night, k)
    }
    particles.visible = current.x + current.y + current.z > 0.001
    if (!state.still) time += dt
    uniforms.time.value = time
    uniforms.height.value = height
    uniforms.night.value = night
    return delta > 0
  }
  return {
    choose,
    tick,
    get night() {
      return night
    },
  }
}
