import * as T from 'three'
import { dialog, src, st, toast } from './ui'
import { data, sync } from './store'
import { decorList, decorNames } from './profile-decor.js'
import { island } from './sky/models'
import { materials } from './sky/nature'

function camera(span, target, direction) {
  const r = span / 2
  const cam = new T.OrthographicCamera(-r, r, r, -r, 0.1, 160)
  cam.position.copy(target).add(direction)
  cam.lookAt(target)
  return cam
}

// One renderer for the eight thumbnails and the live island. No animation loop
// runs in the background. Only selection or texture changes trigger a redraw.
function createPreview() {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
  const canvas = renderer.domElement
  canvas.setAttribute('role', 'img')
  const scene = new T.Scene()
  const sun = new T.DirectionalLight(0xfff2de, 2.35)
  sun.position.set(-14, 21, 11)
  scene.add(sun, new T.HemisphereLight(0xfffaff, 0xc2cde2, 1.78))
  const textures = []
  materials(src, { fade(m) {
    if (m.map) textures.push(m.map)
    return m
  } })
  const land = island(4, src)
  // The resident is a miniature here. Use the map's distance LOD instead
  // of compiling and drawing the close-up fur for a few screen pixels.
  land.userData.resident.coat(20, 0)
  const slots = land.userData.decorSlots
  // Clone shared materials to exclude the map's fog and time-of-day shaders.
  const copies = new Map()
  land.traverse((node) => {
    if (!node.isMesh || !node.material.isMeshStandardMaterial) return
    if (!copies.has(node.material)) copies.set(node.material, node.material.clone())
    node.material = copies.get(node.material)
  })
  // Draw a single contact sheet instead of forcing eight synchronous GPU
  // readbacks and PNG encodes on the first click.
  const tile = 176
  renderer.setSize(4 * tile, 2 * tile, false)
  renderer.setClearColor(0, 0)
  renderer.autoClear = false
  renderer.clear()
  slots.forEach((slot, index) => {
    renderer.setViewport(index % 4 * tile, (1 - Math.floor(index / 4)) * tile, tile, tile)
    const item = slot.clone()
    item.position.set(0, 0, 0)
    item.visible = true
    scene.add(item)
    const bounds = new T.Box3().setFromObject(item, true)
    const size = bounds.getSize(new T.Vector3())
    const cam = camera(Math.max(size.x, size.y, size.z) * 1.38,
      bounds.getCenter(new T.Vector3()), new T.Vector3(7, 7, 19))
    renderer.render(scene, cam)
    scene.remove(item)
  })
  const atlas = document.createElement('canvas')
  atlas.width = canvas.width
  atlas.height = canvas.height
  atlas.getContext('2d').drawImage(canvas, 0, 0)
  const thumbnails = slots.map((_, i) => {
    const thumb = document.createElement('canvas')
    thumb.width = thumb.height = tile
    thumb.setAttribute('aria-hidden', 'true')
    thumb.getContext('2d').drawImage(atlas, i % 4 * tile, Math.floor(i / 4) * tile,
      tile, tile, 0, 0, tile, tile)
    return thumb
  })
  renderer.autoClear = true
  scene.add(land)
  const size = Math.min(1024, Math.max(512, Math.ceil(innerHeight * devicePixelRatio * .78)))
  renderer.setSize(size, size, false)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 60 })
  sun.shadow.mapSize.set(768, 768)
  sun.shadow.normalBias = 0.045
  const cam = camera(28, new T.Vector3(0, -2.3, 0), new T.Vector3(-24, 30, 34))
  function render() {
    renderer.render(scene, cam)
  }
  // Keep the island offscreen until its surface maps have loaded.
  const surfaces = new Promise(resolve => {
    let attempts = 0
    function check() {
      if (textures.every(texture => texture.image) || ++attempts >= 60) resolve()
      else setTimeout(check, 40)
    }
    check()
  })
  const ready = Promise.all([surfaces, renderer.compileAsync(scene, cam)])
  // Submitting a frame is not the same as finishing it. Wait asynchronously
  // for the first textured draw before handing motion to the compositor.
  async function presented() {
    const gl = renderer.getContext()
    if (renderer.capabilities.isWebGL2) {
      const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)
      if (fence) {
        gl.flush()
        while (!gl.isContextLost() && gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED)
          await new Promise(requestAnimationFrame)
        gl.deleteSync(fence)
      }
    }
    await new Promise(requestAnimationFrame)
    await new Promise(requestAnimationFrame)
  }
  let drawn
  return { canvas, thumbnails, ready, presented, draw(ids) {
    const key = ids.join(',')
    if (drawn === key) return
    drawn = key
    land.userData.decorate(ids)
    canvas.setAttribute('aria-label', '我的小岛 · ' + (ids.map(i => decorNames[i]).join('、') || '暂无装饰'))
    render()
  } }
}

let preview
export function openRetreat() {
  const hero = document.querySelector('.profile .hero.member')
  if (!hero || dialog().open) return
  const draft = decorList(data.decor)
  const panel = dialog()
  // Non-modal, in normal document flow. The existing profile poll respects
  // an open editor, so it cannot replace the preview or discard the draft.
  panel.innerHTML = `<section class="island-picker">
    <div class="line"><h2>装饰小岛</h2><span role="status"></span></div>
    <div class="island-options">${decorNames.map((name, i) =>
      `<button type="button" aria-pressed="false"><span class="thumb-slot"></span><b>${name}</b><i></i></button>`).join('')}</div>
    <div class="island-actions"><button class="btn outline">取消</button><button class="btn">确定</button></div>
  </section>`
  const picker = panel.firstElementChild
  const [cancel, confirm] = picker.querySelectorAll('.island-actions button')
  const options = [...picker.querySelectorAll('.island-options button')]
  const status = picker.querySelector('[role=status]')
  let returning = false
  let saved = false
  const height = hero.offsetHeight
  hero.style.setProperty('--initial-height', height + 'px')
  hero.classList.toggle('still', st.still)
  hero.classList.add('arriving')
  hero.querySelector('.wrap').inert = true
  panel.show()
  panel.style.setProperty('--reveal-offset', height - hero.offsetHeight + 'px')
  scrollTo(0, 0)
  const escape = (e) => {
    if (e.key === 'Escape' && panel.open && picker.isConnected && !cancel.disabled) cancel.click()
  }
  document.addEventListener('keydown', escape)
  panel.addEventListener('close', () => {
    document.removeEventListener('keydown', escape)
    hero.classList.remove('arriving', 'docked', 'returning')
    hero.querySelector('.wrap').inert = false
    if (!picker.isConnected || panel.open) return
    panel.style.removeProperty('--picker-top')
    panel.style.removeProperty('--reveal-offset')
    panel.classList.remove('revealed')
    picker.remove()
    if (hero.isConnected) {
      scrollTo(0, 0)
      st.refresh()
      if (returning && !st.still) {
        for (const target of document.querySelectorAll('.profile .member .wrap, .profile-sheet profile-avatar')) {
          target.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' })
        }
      }
      if (saved) toast('小岛布置已保存')
      document.querySelector('.person [data-do="decorations"]')?.focus({ preventScroll: true })
    }
  }, { once: true })
  const active = () => panel.open && picker.isConnected && hero.isConnected
  function lock(locked) {
    for (const button of picker.querySelectorAll('button')) button.disabled = locked
  }
  async function returnToProfile() {
    if (returning || !active()) return
    returning = true
    lock(true)
    if (!st.still && hero.classList.contains('docked')) {
      // Reverse the existing camera and airship transitions from their current
      // positions, even when Cancel is pressed during the outbound flight.
      if (scrollY) window.scrollTo({ top: 0, behavior: 'smooth' })
      panel.style.setProperty('--picker-top', panel.getBoundingClientRect().top + scrollY + 'px')
      picker.classList.add('leaving')
      hero.classList.add('returning')
      hero.classList.remove('docked')
      hero.nextElementSibling.inert = true
      const records = hero.nextElementSibling.querySelector('.wrap')
      const movement = [records, hero, hero.querySelector('.profile-world'), hero.querySelector('.ship-route'), picker]
        .flatMap(node => node.getAnimations())
      await Promise.allSettled(movement.map(animation => animation.finished))
    }
    if (active()) panel.close()
  }
  cancel.onclick = returnToProfile
  confirm.disabled = true
  status.textContent = '正在准备小岛…'
  function update() {
    preview.draw(draft)
    status.textContent = `已选 ${draft.length} / 2`
    options.forEach((option, id) => {
      const pos = draft.indexOf(id)
      option.setAttribute('aria-pressed', pos >= 0)
      option.querySelector('i').textContent = pos < 0 ? '' : pos + 1
    })
  }
  confirm.onclick = async () => {
    lock(true)
    try {
      await sync('decorate', { style: [...draft] })
      saved = true
      await returnToProfile()
    } catch (error) {
      status.textContent = error.message
      lock(false)
    }
  }
  requestAnimationFrame(() => {
    if (!hero.isConnected || !panel.open || !picker.isConnected) return
    requestAnimationFrame(async () => {
      if (!panel.open || !picker.isConnected) return
      try {
        preview ??= createPreview()
        await preview.ready
        if (!active() || returning) return
        hero.querySelector('.profile-world').append(preview.canvas)
        options.forEach((option, id) => {
          option.querySelector('.thumb-slot').replaceWith(preview.thumbnails[id])
          option.disabled = true
          option.onclick = () => {
            const index = draft.indexOf(id)
            if (index >= 0) draft.splice(index, 1)
            else if (draft.length < 2) draft.push(id)
            else {
              status.textContent = '最多选两件，请先撤下一件'
              return
            }
            update()
          }
        })
        update()
        await preview.presented()
        if (!active() || returning) return
        hero.classList.add('docked')
        panel.classList.add('revealed')
        lock(false)
        options[0].focus({ preventScroll: true })
      } catch (error) {
        console.error(error)
        status.textContent = '预览加载失败，请检查浏览器 WebGL 支持'
      }
    })
  })
}
