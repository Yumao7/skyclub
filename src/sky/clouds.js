import * as T from 'three'

function volume() {
  const n = 64,
    bytes = new Uint8Array(n * n * n)
  let s = 45171
  for (let i = 0; i < bytes.length; i++) {
    s = (1664525 * s + 1013904223) >>> 0
    bytes[i] = s >>> 24
  }
  const tex = new T.Data3DTexture(bytes, n, n, n)
  tex.format = T.RedFormat
  tex.minFilter = tex.magFilter = T.LinearFilter
  tex.wrapS = tex.wrapT = tex.wrapR = T.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

const shader = `
precision highp sampler3D;
uniform sampler3D volumeMap;
uniform vec3 origin;
uniform mat3 basis;
uniform vec2 res;
uniform float aspect,time,night;
uniform vec4 climate;
varying vec2 uvScreen;
float N(vec3 p){
  vec3 g=fract(p);
  p+=.53*g*(g*(3.-2.*g)-1.);
  return texture(volumeMap,(p+.5)/64.).x;
}
// Independent integer hashes avoid the diagonal beat pattern of interleaved gradients.
float hash(vec2 x){
  uvec2 v=uvec2(ivec2(x));
  uint k=v.x*0x1f123bb5u ^ v.y*0x5f356495u;
  k^=k>>16; k*=0x7feb352du; k^=k>>15; k*=0x846ca68bu; k^=k>>16;
  return float(k & 0xffffffu)/16777216.;
}
const mat3 spin=mat3(.0,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float cloud(vec3 p){
  p.xz+=vec2(-time*.64,time*.32);
  vec3 q=p*vec3(.106,.117,.106);
  float macro=N(q*.56);
  q=spin*q+macro*.32;
  float d=.35*macro+.33*N(q);
  q=spin*q*2.16+vec3(.0,.014*time,3.42);
  d+=.206*N(q);
  q=spin*q*2.19;
  d+=.109*N(q-.024*time)+.052*N(spin*q*2.043);
  return (d-.51)*2.18-(p.y+3.9)*.042;
}
float detail(vec3 p){
  p.xz+=vec2(-time*.64,time*.32);
  return (N(spin*p*1.22)-.5)*.118;
}
float thinCloud(vec2 p){
  vec3 q=vec3(p.x+time*.015,.2,p.y);
  return .56*N(q)+.25*N(q*2.28)+.123*N(q*4.34)+.061*N(q*8.72)+.03*N(q*17.);
}
void main(){
  vec3 rd=normalize(basis*vec3((uvScreen-.5)*vec2(aspect,1.)*.76773,-1.));
  vec3 sun=normalize(vec3(-.77,.27,-1.));
  float lamp=max(dot(rd,sun),0.),dusk=night;
  vec3 high=mix(vec3(.303,.577,.812),vec3(.007,.032,.099),dusk);
  vec3 low=mix(vec3(.826,.884,.944),vec3(.212,.332,.538),dusk);
  float h=max(rd.y,0.);
  float sunward=pow(lamp,12.);
  vec3 sky=mix(low,high,1.-exp(-h*(6.32+dusk*4.)));
  sky+=sunward*mix(vec3(.194,.104,.045),vec3(.043,.1,.20),dusk);
  vec2 p=(rd.xz*mat2(.81,.58,-.58,.81))/(.14+h)*vec2(2.9,3.3);
  float mist=thinCloud(p);
  float streak=smoothstep(.46,.87,mist)*smoothstep(.0,.13,h);
  sky=mix(sky,mix(vec3(1.,.944,.88),vec3(.15,.23,.37),dusk),streak*(.42-.21*dusk));
  vec2 sp=(rd.xy+rd.zz*.23)*440.;
  sky+=vec3(step(.993,hash(floor(sp)))*(1.-smoothstep(.05,.37,length(fract(sp)-.5))))*smoothstep(.042,.24,h)*dusk*.82;
  sky+=pow(lamp,230.)*vec3(.61,.37,.16)*(1.-dusk);
  if(rd.y<-.008){
    float slant=-rd.y;
    float dt=.342/slant;
    float t=max(.01,(origin.y-7.5)/slant)+dt*hash(floor(gl_FragCoord.xy));
    vec3 fog=mix(low,sky,.41);
    vec3 light=normalize(vec3(-.83,.45,-.36));
    vec3 shade=mix(vec3(.362,.514,.687),vec3(.007,.018,.061),dusk);
    vec3 lit=mix(vec3(1.14,1.072,1.012),vec3(.388,.553,.804),dusk);
    vec4 sum=vec4(0.);
    for(int j=0;j<63;j++){
      if(sum.a>.996||t>710.)break;
      vec3 pos=origin+rd*t;
      float a=cloud(pos);
      if(a>-.09){
        a+=detail(pos)*(1.-smoothstep(.95,3.34,dt));
        if(a>.0){
          float visibility=clamp((a-cloud(pos+light*1.55))/.35+.12,0.,1.);
          float exposed=smoothstep(-.13,.12,-cloud(pos+light*6.));
          float core=clamp(a*1.7,.0,1.);
          float height=clamp((pos.y+18.)*.036,.0,1.);
          float hLight=visibility*.45+height*.37+.04+exposed*.39-core*.18;
          vec3 col=mix(shade,lit,clamp(hLight,.0,1.));
          col+=mix(vec3(.226,.109,.023),vec3(.018,.052,.124),dusk)*sunward*(1.-core);
          col=mix(col,fog,smoothstep(29.,338.,t));
          float opacity=1.-exp(-a*min(dt,2.)*2.72);
          sum+=vec4(col,1.)*opacity*(1.-sum.a);
        }
      }
      t+=dt*(.84+.27*fract(float(j)*.61803+hash(floor(gl_FragCoord.xy))));
    }
    sky=mix(sky,sky*(1.-sum.a)+sum.rgb,smoothstep(.014,.076,slant));
  }
  float lum=dot(sky,vec3(.27,.61,.12));
  float daylight=1.-dusk;
  // Golden-hour light, then cold scattering and an overcast layer.
  vec3 warm=sky*vec3(1.07,.94,.83)+vec3(.16,.056,.007)*(.57+sunward);
  sky=mix(sky,warm,climate.z*(.18+.82*daylight));
  sky=mix(sky,.76*sky+vec3(.14,.19,.22)*lum+vec3(.013,.023,.023)*daylight,climate.w);
  vec3 rainy=mix(vec3(.062,.087,.126),vec3(.073,.139,.196),daylight)
      +vec3(.56,.6,.65)*lum+vec3(.12,.14,.16)*(mist-.47)*smoothstep(.0,.17,h);
  rainy+=dusk*vec3(.004,.028,.075);
  sky=mix(sky,rainy,climate.x*(.93-.28*dusk));
  // Keep the sunlit cloud ridges below clipping, with a cooler deep midtone.
  vec3 snowy=mix(sky,vec3(lum),.24)*vec3(.82,.855,.89)+vec3(.026,.033,.044)*daylight;
  snowy-=vec3(.105,.102,.067)*daylight*smoothstep(-.09,.18,rd.y);
  snowy+=vec3(.022,.036,.062)*dusk;
  sky=mix(sky,snowy,climate.y);
  gl_FragColor=vec4(sky,1.);
}`
export function clouds(renderer, scene, camera) {
  const target = new T.WebGLRenderTarget(800, 450, { depthBuffer: false })
  const screen = new T.Scene(),
    flat = new T.Camera()
  const uniforms = {
    res: { value: new T.Vector2() },
    origin: { value: camera.position },
    basis: { value: new T.Matrix3() },
    time: { value: 0 },
    aspect: { value: 1 },
    volumeMap: { value: volume() },
    night: { value: 0 },
    climate: { value: new T.Vector4() },
  }
  const m = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: 'varying vec2 uvScreen; void main(){uvScreen=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: shader,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), m)
  quad.frustumCulled = false
  screen.add(quad)
  const blend = new T.ShaderMaterial({
    uniforms: { plate: { value: target.texture }, pixel: { value: new T.Vector2() } },
    vertexShader: m.vertexShader,
    depthTest: false,
    depthWrite: false,
    fragmentShader: `varying vec2 uvScreen; uniform sampler2D plate; uniform vec2 pixel;
      void main(){
        vec2 a=pixel*vec2(.38,.89), b=pixel*vec2(-.89,.38);
        vec3 c=texture2D(plate,uvScreen).rgb*2.;
        c+=texture2D(plate,uvScreen+a).rgb+texture2D(plate,uvScreen-a).rgb;
        c+=texture2D(plate,uvScreen+b).rgb+texture2D(plate,uvScreen-b).rgb;
        gl_FragColor=vec4(c/6.,1.);
      }`,
  })
  const background = new T.Mesh(quad.geometry, blend)
  background.frustumCulled = false
  background.renderOrder = -50
  scene.add(background)
  let last = -1,
    scale = 1
  function resize(quality = scale) {
    scale = quality
    const w = Math.min(
      Math.round(innerWidth * devicePixelRatio),
      Math.floor(Math.sqrt(1120000 * camera.aspect) * scale),
    )
    target.setSize(w, Math.floor(w / camera.aspect))
    blend.uniforms.pixel.value.set(1 / w, 1 / target.height)
    renderer.getDrawingBufferSize(uniforms.res.value)
    last = -1
  }
  function render(t, night, force = false) {
    if (!force && last >= 0 && t - last < 0.061) return
    last = t
    uniforms.basis.value.setFromMatrix4(camera.matrixWorld)
    uniforms.aspect.value = camera.aspect
    uniforms.time.value = t

    uniforms.night.value = night

    renderer.setRenderTarget(target)
    renderer.render(screen, flat)
    renderer.setRenderTarget(null)
  }
  // Atmospheric perspective and a soft intersection between rock spires and cloud.
  function fade(material) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.skyImage = { value: target.texture }
      shader.uniforms.frame = uniforms.res
      shader.uniforms.conditions = uniforms.climate
      shader.uniforms.surfaceType = { value: { grass: 1, leaves: 2, cliff: 3 }[material.name] || 0 }
      shader.vertexShader =
        'varying vec3 world;varying float slope;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nslope=normal.y;world=(modelMatrix*vec4(transformed,1.)).xyz;',
        )
      shader.fragmentShader =
        'varying vec3 world;varying float slope;uniform sampler2D skyImage;uniform vec2 frame;uniform vec4 conditions;uniform float surfaceType;\n' +
        shader.fragmentShader
          .replace(
            '#include <color_fragment>',
            `
      #include <color_fragment>
      if(surfaceType>.5){
        float L=dot(diffuseColor.rgb,vec3(.28,.59,.13));
        float patchiness=.5+.5*sin(world.x*1.87+sin(2.15*world.z)+.74*world.y);
        float frost=clamp(conditions.w*.98+conditions.y*.4,0.,1.);
        float cover;
        if(surfaceType<1.5){
          diffuseColor.rgb=mix(diffuseColor.rgb,L*vec3(1.82,1.,.29),conditions.z*.87);
          cover=.87;
        }else if(surfaceType<2.5){
          vec3 tones=mix(vec3(3.65,.44,.055),vec3(3.3,1.69,.084),patchiness);
          diffuseColor.rgb=mix(diffuseColor.rgb,L*tones,conditions.z);
          cover=.09+.74*smoothstep(.008,.112,L);
        }else{
          cover=smoothstep(.28,.95,slope+.10*patchiness);
        }
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.8,.9)*(.61+L+patchiness*.087),frost*cover);
        diffuseColor.rgb*=1.-.22*conditions.x;
      }`,
          )
          .replace(
            '#include <roughnessmap_fragment>',
            `
      #include <roughnessmap_fragment>
      if(surfaceType>.5)roughnessFactor*=1.-.58*conditions.x;`,
          )
          .replace(
            '#include <fog_fragment>',
            `
      vec3 atmosphere=texture2D(skyImage,gl_FragCoord.xy/frame).rgb;
      float foggy=.85*conditions.x;
      float chill=max(conditions.y,conditions.w*.72);
      float farFog=smoothstep(20.,158.+chill*24.-foggy*8.,distance(cameraPosition,world))*(.78-.12*chill+.04*foggy);
      float veil=(1.-smoothstep(.9,16.,world.y))*(.68+.32*farFog)*smoothstep(31.,50.,distance(cameraPosition,world))*(1.-.35*chill);
      float lightHaze=smoothstep(70.,130.,distance(cameraPosition,world))*(1.-smoothstep(6.,15.,world.y))*(.58-.25*chill);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,atmosphere,mix(farFog,1.,max(lightHaze,veil)));`,
          )
    }
    return material
  }
  return { render, resize, fade, climate: uniforms.climate.value }
}
