import {
  $,
  esc,
  src,
  saved,
  save,
  linkOK,
  btn,
  route,
  media,
  people,
  ic,
  author,
  metric,
  action,
  line,
  kicker,
  badge,
  attend,
  tabs,
  sample,
  tool,
  frame,
  cover,
  tag,
  crumb,
  paragraph,
  photo,
  filters,
  empty,
  dialog,
  popup,
  toast,
  jump,
  st,
  actions,
  switchFlag,
  flag,
} from './ui'
import { data, sync } from './store'
import { club } from './config'
import { agenda, cutoff } from './community'
export const about = () =>
  cover(
    'house',
    `${kicker('深圳技术大学　/　SZTU-AIGC 创新社')}<h1>让灵感自由飞行</h1><p>我们是一群喜欢用 AI 做创作的同学。在这里，画画、写代码、拍短片<br>的人围坐在一起，把一句灵感做成一件可以展出的作品。</p><div class="btns">${btn('recruit', '加入我们 ' + ic('down', 18), 'btn')}${action('work', '逛逛作品', 'right', 'outline')}</div>`,
    'cottage',
  ) +
  frame(`<div class="aboutGrid"><div>${line('社团日常', route('events', '全部活动' + ic('next', 16), 'link'))}<div class="diptych">${photo('event0', '', '一起学', '<p>从分镜到成片，带着问题来工作坊。</p>')}${photo('event1', '', '一起展', '<p>在作品展上交流创作方法和幕后故事。</p>')}</div></div>
<div class="recruit">${line('加入我们', sample(club.recruit ? '招新信息' : '招新示例'))}<p>面向深圳技术大学各专业同学，欢迎零基础加入。<br>准备一段自我介绍，带上你最想动手试的点子。</p>
<div class="entry">${tag('招新时间', 'calendar')}<span>${esc(club.recruit || '待公布')}</span></div>
<h3>联系我们</h3><div class="entry">${tag('社团邮箱', 'mail')}<span>${club.email ? `<a href="mailto:${esc(club.email)}">${esc(club.email)}</a>` : '待配置'}</span></div><div class="entry">${tag('招新交流群', 'chat')}<span>${esc(club.group || '待配置')}</span></div></div>
</div>`)
actions.recruit = () => {
  if (linkOK(club.apply)) {
    window.open(club.apply, '_blank', 'noopener')
    return
  }
  popup('加入我们', $('.recruit').innerHTML.replace(/^.*?<\/div>/, ''))
}
export const works = [
  [
    'ray',
    '风的信使',
    0,
    168,
    1910,
    1,
    '小时候我总觉得，山上的风会把人说过的话送到很远的地方。我把风画成了一只会飞的蝠鲼，用薄纱的褶皱留下它经过的痕迹。反复调整逆光，直到翅膀边缘看起来像一封被阳光照透的信。',
  ],
  [
    'art1',
    '火星来信',
    3,
    126,
    1280,
    1,
    '把远行者的第一封家书画成一张肖像。舷窗映出故乡的蓝，头盔留下火星的橙。',
  ],
  ['piece1', '机械花序', 1, 108, 964, 3, '把金属关节藏在半透明的花瓣中，试着让机械结构保留植物的轻盈。'],
  [
    'art2',
    '青岚入梦',
    7,
    92,
    876,
    1,
    '一片枫叶的红，远山的青，还有山谷中最后一缕落日。用不同的雾层拉开画面的距离。',
  ],
  ['piece2', '深海回响', 5, 86, 723, 3, '用深海中一只发光的水母，照亮潜水员走过的路。'],
  ['art0', '云海来客', 0, 75, 621, 1, '从晴空群岛出发，我想象了一位从云间来访的朋友。'],
  [
    'art3',
    '光的形状',
    0,
    67,
    533,
    4,
    '交互装置的视觉实验。以折射率与透明度为变量，寻找玻璃在光线下的不同表情。',
  ],
  ['piece5', '山河有声', 0, 55, 490, 1, '山川和鹤之间的留白，让风声有了落脚的地方。'],
  [
    'piece3',
    '向白帆岛出发',
    2,
    35,
    410,
    2,
    '网页飞行实录示例。从飞艇的后方看向白帆岛，观察云海与远处灯塔的相对移动。',
    'flight1.mp4',
  ],
]

/* 每件作品的叙事层：引导语、创作节拍、画面热点、配色与观看指引 */
const stories = {
  ray: {
    lead: '风没有形状，直到它选择把自己借给一片薄纱。',
    quote: '我想让那句小时候没说出口的话，被山风送到很远的地方。',
    guide: '先看那一点红，再顺着翅膀往回走——整片风都是它的回声。',
    beats: [
      ['从一句话开始', '小时候总觉得山上的风会把话送到很远，这句话在草稿本上放了很久。', 'spark'],
      ['让风显形', '用薄纱做翅膀，反复调逆光，直到边缘像一封被阳光照透的信。', 'sliders'],
      ['留下尺度', '山坡上那个红色的人只有几像素，但他让整片风有了距离。', 'focus'],
    ],
    spots: [
      [32, 28, '薄纱的褶皱', '翅膀不是画出来的。让光穿过不同层数的纱，褶皱自己就成了风的笔迹。'],
      [66, 18, '逆光的边缘', '把光压在背后，边缘才会亮得像一封被阳光照透的信。'],
      [79, 72, '红衣的人', '把人缩小到只剩一点颜色，山和风才有了可以衡量的尺度。'],
    ],
    colors: [['#123b4a', '深青'], ['#f0c98a', '暮金'], ['#6d8a5a', '草绿'], ['#d7543a', '朱红']],
  },
  art1: {
    lead: '她把故乡的蓝，藏在头盔的一小块弧面里。',
    quote: '第一封家书，是从很远的地方回望自己。',
    guide: '先找到那道蓝色的弧，再看橙色怎样一点点把它围住。',
    beats: [
      ['先画蓝，再画橙', '先定下舷窗里那一小片故乡的蓝，再让火星的橙从四周包围它。', 'spark'],
      ['把设备画旧', '头盔的划痕和管线按真实宇航服的层次一层层叠上去。', 'layers'],
      ['留一封没写完的信', '信停在「想对你说」，因为信号要十二分钟才能到达。', 'pen'],
    ],
    spots: [
      [68, 32, '舷窗里的蓝', '那一小片蓝不是地球，是她记得的放学路上的天。'],
      [34, 58, '橙色的头盔', '火星的橙很亮，亮到有一点寂寞。'],
      [82, 70, '未说出口的话', '信没有写完，因为信号要十二分钟才能到。'],
    ],
    colors: [['#e8792e', '火星橙'], ['#e8eef2', '太空白'], ['#4a8fb5', '故乡蓝'], ['#7d8a93', '金属灰']],
  },
  piece1: {
    lead: '金属学会了植物弯曲的方式。',
    quote: '我想看看，如果花是被人造出来的，它还会不会向着光。',
    guide: '第一眼先看花，第二眼再找关节——结构藏得很轻。',
    beats: [
      ['问一个问题', '如果花是人造的，它还会不会向着光生长？', 'spark'],
      ['藏起结构', '金属关节被放进半透明花瓣里，第二眼才看得见。', 'layers'],
      ['让冷与软并存', '冷白的光打在柔软的姿态上，两种质感互相让步。', 'focus'],
    ],
    spots: [
      [48, 35, '半透明花瓣', '把金属关节藏在透光花瓣后面，让结构退到第二眼才出现。'],
      [65, 62, '关节', '每一处转折都按植物生长的节奏排过，不是随机的几何。'],
      [25, 72, '冷白的光', '光是冷的，花的姿态是软的，我想让这两件事同时成立。'],
    ],
    colors: [['#e7f0f5', '冷白'], ['#b7c6d0', '银灰'], ['#9fc4d6', '浅青'], ['#4d5f6b', '暗钢']],
  },
  art2: {
    lead: '山最后的青，是被一片枫叶留住的。',
    quote: '雾层多一点，距离就有了呼吸。',
    guide: '从近处的红走到远处的青，中间那段空白就是雾。',
    beats: [
      ['先放红', '枫叶的红先落在近处，视线才会从近走向远。', 'spark'],
      ['把太阳压低', '太阳藏在山脊后，光从「照着」变成「漫过来」。', 'sliders'],
      ['铺三层雾', '每层雾的透明度不同，远山才不会贴在一起。', 'layers'],
    ],
    spots: [
      [18, 40, '枫叶的红', '红要先于山出现，视线才会从近处走向远处。'],
      [52, 22, '落日', '太阳放到山脊后面，光就从「照着」变成「漫过来」。'],
      [66, 70, '雾里的山', '三层雾各自不同的透明度，远山才不会贴在一起。'],
    ],
    colors: [['#b8402f', '枫红'], ['#e8a05a', '暮橙'], ['#6d8b8b', '远青'], ['#d6e2e2', '雾白']],
  },
  piece2: {
    lead: '深海里，光是唯一的路标。',
    quote: '不是照亮海，是照亮走过它的那个人。',
    guide: '顺着水母的光往下看，潜水员就在那束光的尽头。',
    beats: [
      ['先决定谁发光', '把光源放在水母身上，而不是海面上。', 'spark'],
      ['缩小人', '潜水员只留一束光的指引，孤独就有了方向。', 'focus'],
      ['别把暗部涂黑', '水纹留在暗处，深海才不是一块黑布。', 'sliders'],
    ],
    spots: [
      [46, 38, '发光的水母', '光源放在水母身上，潜水员只是借它看清下一步。'],
      [72, 60, '潜水员', '人很小，但有一束光跟着，孤独就有了方向。'],
      [20, 75, '水的纹理', '暗部保留波纹，深海才不是一块黑布。'],
    ],
    colors: [['#0b2b4a', '深海蓝'], ['#3fd6e0', '荧光青'], ['#12334a', '暗礁'], ['#d3f4f6', '微光白']],
  },
  art0: {
    lead: '从晴空群岛出发，云里住着一位客人。',
    quote: '如果岛会飞，第一个来访的一定是云。',
    guide: '看云鲸的背线，再看草坡上那个抬头的人。',
    beats: [
      ['从群岛出发', '如果岛会飞，第一个来访的一定是云。', 'spark'],
      ['借鲸的轮廓', '云的边界顺着鲸的背线走，它就不用解释自己的来历。', 'pen'],
      ['只留一个人抬头', '人站在草坡边缘，天空会讲完剩下的故事。', 'focus'],
    ],
    spots: [
      [52, 32, '云鲸', '把鲸的轮廓交给云，它就不用解释自己从哪里来。'],
      [76, 76, '草坡上的人', '一个人抬头就够了，天空会自己讲完剩下的故事。'],
      [22, 18, '蓝天', '蓝要够满，白才有地方游。'],
    ],
    colors: [['#2d7fc4', '晴蓝'], ['#f2f8fb', '云白'], ['#6d9b56', '草绿'], ['#bcd4e2', '浅灰']],
  },
  art3: {
    lead: '玻璃在光里，有不止一种表情。',
    quote: '把折射率当变量，让同一束光给出不同答案。',
    guide: '沿着紫色褶皱找高光，颜色其实是厚度写出来的。',
    beats: [
      ['把变量写进光里', '折射率和透明度成为参数，同一束光给出不同答案。', 'sliders'],
      ['等一次偏色', '紫色出现在厚度刚好的那一段褶皱上。', 'focus'],
      ['让背景退开', '留白之后，光像在空气里，而不是屏幕上。', 'layers'],
    ],
    spots: [
      [38, 44, '紫色褶皱', '一次折射偏紫，是因为厚度刚刚差了那一点。'],
      [62, 62, '粉色高光', '高光不是画上去的，是透明度与角度一起算出来的。'],
      [20, 20, '留白', '背景留白，光才像是在空气里而不是屏幕上。'],
    ],
    colors: [['#a56fd6', '折射紫'], ['#ef9ec7', '高光粉'], ['#8fd4e0', '冷青'], ['#f0edf8', '底白']],
  },
  piece5: {
    lead: '山川之间留一块空白，风声就住进去了。',
    quote: '不说水，只画鹤飞过的方向。',
    guide: '先看鹤，再看鹤周围的空白——那是水墨里的风。',
    beats: [
      ['从留白开始', '先决定不画哪里，云和风就住进了空白。', 'spark'],
      ['把鹤缩小', '鹤小到像一笔误落的墨，山才显得远。', 'focus'],
      ['只给远山轮廓', '细节交给看的人补，水墨才完成最后一笔。', 'pen'],
    ],
    spots: [
      [58, 34, '飞鹤', '鹤要小，小到像一笔误落的墨。'],
      [40, 66, '云雾', '云是没画的部分，留白比颜料更重。'],
      [22, 22, '远山', '远山只给轮廓，细节留给看的人补。'],
    ],
    colors: [['#3a4a43', '墨'], ['#7d927b', '苔绿'], ['#eee9dc', '纸白'], ['#b39a7a', '淡赭']],
  },
  piece3: {
    lead: '风声比画面先到，岛就已经在前面了。',
    quote: '把镜头放在飞艇后面，云海才会有速度。',
    guide: '听风声，看灯塔和白帆岛如何在云里慢慢靠近。',
    beats: [
      ['从飞艇后方起飞', '把镜头放在螺旋桨之后，看云海与灯塔相对移动。', 'spark'],
      ['保持一条线', '飞行路径贴着白帆岛的轮廓，速度才显得稳。', 'sliders'],
      ['留下环境声', '风声比画面先到，岛就真的在前面。', 'sound'],
    ],
    spots: [],
    colors: [['#2d7fc4', '晴蓝'], ['#f2f8fb', '云白'], ['#e8a05a', '灯塔橙'], ['#6d8b8b', '远青']],
  },
}
const kinds = ['全部作品', '数字绘画', '影像', '三维设计', '交互作品', '我的收藏']
export const tiles = (items, interactive = false) =>
  '<div class="tiles">' +
  (items
    .map(([file, title, u, likes, views, category, desc, movie]) => {
      const story = stories[file] || {}
      return route(
        'art/' + file,
        `<div class="tile" data-tilt><div class="photo">${media(file + '.webp')}` +
          (movie ? `<span class="phototag">${ic('play', 14)} 视频</span>` : '') +
          (interactive
            ? `<button type="button" class="peek" data-do="quickview:${file}" aria-label="快速预览《${esc(title)}》" title="快速预览">${ic('expand', 16)}</button>` +
              `<div class="peekline"><i></i><span>${esc(story.lead || desc)}</span></div>`
            : '') +
          `</div><h3>${esc(title)}</h3>` +
          `<div class="line">${author(u)}<div class="meta">${metric('eye', views.toLocaleString())}${metric('heart', likes + Number(flag('like' + file)))}</div></div></div>`,
      )
    })
    .join('') || empty()) +
  '</div>'
let tiltBound = false
function bindTilt() {
  if (tiltBound || st.still || matchMedia('(hover: none)').matches) return
  tiltBound = true
  let last
  document.addEventListener('pointermove', (e) => {
    const tile = e.target.closest('.work .tile[data-tilt]')
    if (tile !== last) {
      if (last) {
        last.style.setProperty('--rx', '0deg')
        last.style.setProperty('--ry', '0deg')
      }
      last = tile
    }
    if (!tile) return
    const r = tile.getBoundingClientRect()
    tile.style.setProperty('--ry', (((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2) + 'deg')
    tile.style.setProperty('--rx', ((0.5 - (e.clientY - r.top) / r.height) * 7).toFixed(2) + 'deg')
  })
}
export function work() {
  bindTilt()
  const [file, title, u, , , cat] = works[[0, 3, 4, 5][st.slide]]
  const story = stories[file] || {}
  const search = st.q.trim().toLowerCase()
  const list = works.filter(
    (w) =>
      (!st.tab || w[5] === st.tab || (st.tab === 5 && flag('art' + w[0]))) &&
      (w[1] + people[w[2]]).toLowerCase().includes(search),
  )
  if (st.sort) list.sort((a, b) => b[st.sort === 1 ? 3 : 4] - a[st.sort === 1 ? 3 : 4])
  else if (!st.q && !st.tab) list.splice(list.indexOf(works[[0, 3, 4, 5][st.slide]]), 1)
  const filtered = !!(st.q || st.tab || st.sort)
  const dots = [0, 1, 2, 3]
    .map((i) => btn('slide:' + (i - st.slide), '', 'dot ' + (i === st.slide ? 'on' : ''), '第 ' + (i + 1) + ' 件精选'))
    .join('')
  return (
    cover(
      file,
      `<div class="row spotlight">${kicker('本期精选')}<span>0${st.slide + 1}　/　04</span></div>` +
        `<h1>${esc(title)}</h1><p class="exhibit-lead">${esc(story.lead || '')}</p>` +
        `<div class="row credit">${author(u)}<b></b>${kinds[cat]}<b></b>示例作品</div>` +
        `<div class="btns">${action('art/' + file, '读它的故事', 'right', 'light')}${btn('fav:art' + file, ic('bookmark', 19), 'icon ' + (flag('art' + file) ? 'marked' : ''), '收藏作品')}</div>` +
        `<div class="pager">${btn('slide:-1', ic('back', 22), 'icon', '上一件')}${dots}${btn('slide:1', ic('next', 22), 'icon', '下一件')}</div>`,
      'exhibit',
    ) +
    frame(
      filters(kinds, '搜索作品或创作者', ['最新发布', '最多喜欢', '最多浏览'], st) +
        `<div class="resultbar"><span>${filtered ? '找到 ' : '共 '}<b>${list.length}</b> 件作品${filtered ? '' : '　·　把鼠标停在卡片上，先读一句创作手记'}</span>${filtered ? btn('clearfilter', '清除筛选', 'link') : ''}</div>` +
        tiles(list, true),
    )
  )
}
const burst = (el, icon) => {
  if (st.still || !el) return
  const r = el.getBoundingClientRect()
  const box = document.createElement('div')
  box.className = 'burst'
  box.style.left = r.left + r.width / 2 + 'px'
  box.style.top = r.top + r.height / 2 + 'px'
  box.innerHTML = Array.from({ length: 6 }, (_, i) => `<i style="--a:${i * 60}deg">${ic(icon, 14)}</i>`).join('')
  document.body.append(box)
  setTimeout(() => box.remove(), 900)
}
const likeBtn = (w) =>
  `<button type="button" data-do="like:${w[0]}" data-like="${w[0]}" class="btn outline ${flag('like' + w[0]) ? 'marked' : ''}" aria-label="喜欢" title="喜欢">${ic('heart', 19)}<span class="qnum" data-base="${w[3]}">${w[3] + Number(flag('like' + w[0]))}</span></button>`
const favBtn = (w) =>
  `<button type="button" data-do="fav:art${w[0]}" data-fav="${w[0]}" class="btn outline ${flag('art' + w[0]) ? 'marked' : ''}" aria-label="收藏" title="收藏">${ic('bookmark', 19)}<span class="qlabel">${flag('art' + w[0]) ? '已收藏' : '收藏'}</span></button>`
const syncLike = (file, on) =>
  document.querySelectorAll(`[data-like="${file}"]`).forEach((b) => {
    b.classList.toggle('marked', on)
    const n = $('.qnum', b)
    if (n) n.textContent = Number(n.dataset.base) + Number(on)
  })
const syncFav = (file, on) =>
  document.querySelectorAll(`[data-fav="${file}"]`).forEach((b) => {
    b.classList.toggle('marked', on)
    const l = $('.qlabel', b)
    if (l) l.textContent = on ? '已收藏' : '收藏'
  })
actions.slide = (step) => {
  st.slide = (st.slide + 4 + Number(step)) % 4
  st.refresh()
}
actions.clearfilter = () => {
  Object.assign(st, { q: '', tab: 0, sort: 0 })
  st.refresh()
}
actions.fav = (id, el) => {
  const on = switchFlag(id)
  const file = id.startsWith('art') ? id.slice(3) : id
  syncFav(file, on)
  document.querySelectorAll(`[data-do="fav:${id}"]`).forEach((b) => b.classList.toggle('marked', on))
  burst(el, 'bookmark')
  toast(on ? '已加入收藏' : '已取消收藏')
}
actions.like = (file, el) => {
  const on = switchFlag('like' + file)
  syncLike(file, on)
  burst(el, 'heart')
  toast(on ? '已喜欢这件作品' : '已取消喜欢')
}
actions.quickfav = (file, el) => {
  const on = switchFlag('art' + file)
  syncFav(file, on)
  document.querySelectorAll(`[data-do="fav:art${file}"]`).forEach((b) => b.classList.toggle('marked', on))
  burst(el, 'bookmark')
  toast(on ? '已加入收藏' : '已取消收藏')
}
actions.quicklike = (file, el) => {
  const on = switchFlag('like' + file)
  syncLike(file, on)
  document.querySelectorAll(`[data-do="like:${file}"]`).forEach((b) => b.classList.toggle('marked', on))
  burst(el, 'heart')
  toast(on ? '已喜欢这件作品' : '已取消喜欢')
}
actions.quickview = (file) => {
  const w = works.find((x) => x[0] === file) || works[0]
  const s = stories[w[0]] || {}
  popup(
    '快速预览 · ' + w[1],
    `<div class="preview"><div class="previewimg">${media(w[0] + '.webp', 'large')}</div>` +
      `<div class="row">${kicker('创作手记')}<span>${kinds[w[5]]}</span></div>` +
      `<h3>${esc(s.lead || w[6])}</h3><p>${esc(w[6])}</p>` +
      (s.quote ? `<blockquote>${esc(s.quote)}</blockquote>` : '') +
      `<div class="row">${likeBtn(w)}${favBtn(w)}${action('art/' + w[0], '读完整个故事', 'right')}</div></div>`,
  )
}
actions.expand = (file) => popup('查看原图', media(file + '.webp', 'large'))
actions.share = async () => {
  try {
    await navigator.clipboard.writeText(location.href)
    toast('链接已复制')
  } catch {
    popup('作品链接', '<p>' + esc(location.href) + '</p>')
  }
}
actions.color = async (hex) => {
  try {
    await navigator.clipboard.writeText(hex)
    toast('已复制色值 ' + hex)
  } catch {
    toast('作品配色 ' + hex)
  }
}
const moviePlayer = (m) => `<video controls playsinline preload="metadata" src="${src(m)}"></video>`
export function art(key) {
  const w = works.find((x) => x[0] === key) || works[0]
  const [file, title, u, likes, , cat, desc, movie] = w
  const s = stories[file] || {}
  const i = works.indexOf(w)
  const prev = works[(i + works.length - 1) % works.length]
  const next = works[(i + 1) % works.length]
  const spots = s.spots || []
  const spotButtons = spots
    .map(
      ([x, y, t], n) =>
        `<button type="button" class="spot" data-x="${x}" data-y="${y}" data-do="spot:${n}" aria-label="画面解析：${esc(t)}" title="${esc(t)}"><i></i><b>${n + 1}</b></button>`,
    )
    .join('')
  const beats = (s.beats || [])
    .map(
      ([t, d, icon], n) =>
        `<div class="beat"><span class="num">0${n + 1}</span><span class="beaticon">${ic(icon || 'spark', 20)}</span><h4>${esc(t)}</h4><p>${esc(d)}</p></div>`,
    )
    .join('')
  const chips = (s.colors || [])
    .map(
      ([hex, name]) =>
        `<button type="button" class="chip" data-do="color:${esc(hex)}" title="${esc(name)} ${esc(hex)} · 点击复制"><i style="background:${hex}"></i><span>${esc(name)}</span></button>`,
    )
    .join('')
  const stage =
    `<div class="immersive"><div class="artstage${movie ? ' isvideo' : ''}">` +
    (movie
      ? moviePlayer(movie)
      : `<button type="button" class="fullwork" data-do="expand:${file}" aria-label="放大查看${esc(title)}">${media(file + '.webp')}</button>` +
        (spotButtons ? `<div class="spots">${spotButtons}</div>` : '')) +
    `<div class="stagebar"><a class="stageback" href="#/work">${ic('left', 18)}返回作品展示</a><div class="stagetools"><span class="stagekind">${kinds[cat]} · 2026 年 12 月</span>` +
    (movie ? '' : btn('fit', '完整画面', 'toolbtn') + btn('expand:' + file, '放大画面', 'toolbtn')) +
    `${btn('story', '完整故事', 'toolbtn')}</div></div>` +
    `<div class="stagecaption"><div class="row">${kicker('作品展示')}<span>${spots.length ? spots.length + ' 处画面解析' : '影像作品'}</span></div><h1>${esc(title)}</h1><p>${esc(s.lead || desc)}</p><div class="creator">${author(u)}</div></div>` +
    (spots.length ? `<div class="stagehint">${ic('focus', 16)}<span>点亮画面上的数字圆点，边看边读</span></div>` : '') +
    `<div class="spotcard" hidden></div></div></div>`
  setTimeout(() => {
    const s = $('.artstage')
    if (s) mountStage(s)
  }, 0)
  return frame(
    `${stage}
 <section class="drawer" id="drawer"><div class="drawerbar"><div class="line"><h2>完整创作故事</h2><span>文字与画面可随时对照</span></div>${btn('story', '收起', 'link drawerclose')}</div>
 <div class="drawerbody"><blockquote class="artquote"><span class="qmark">“</span><p>${esc(s.quote || desc)}</p><cite>—— 创作手记</cite></blockquote>
 <div class="storygrid"><section class="beats"><div class="line"><h2>一件作品，三个瞬间</h2><span>创作节拍</span></div><div class="beatrow">${beats}</div></section>
 <aside class="storyaside"><div class="palette"><div class="line"><h3>画面里的颜色</h3></div><div class="chips">${chips}</div><p class="tiny">点击色块可复制色值</p></div><div class="guide">${ic('eye', 20)}<div><h4>怎么看这件作品</h4><p>${esc(s.guide || desc)}</p></div></div></aside></div>
 <div class="reactions"><div class="row">${likeBtn(w)}${favBtn(w)}${btn('share', ic('share', 18), 'icon', '复制作品链接')}${btn('exhibit:' + file, ic('image', 17) + '挂到画框岛', 'link displayArt')}</div><div class="row artnav">${route('art/' + prev[0], ic('left', 16) + '上一件　' + esc(prev[1]), 'link')}${route('art/' + next[0], '下一件　' + esc(next[1]) + ic('right', 16), 'link')}</div></div></div></section>`,
    'artpage',
  )
}
let relayout = null
addEventListener('resize', () => relayout?.())
function mountStage(stage) {
  const image = $('.fullwork img', stage)
  const draw = () => {
    if (!image || !image.naturalWidth) return
    const r = stage.getBoundingClientRect()
    const ar = image.naturalWidth / image.naturalHeight
    const contain = stage.classList.contains('contain')
    let w, h
    if (contain) {
      if (r.width / r.height > ar) {
        h = r.height
        w = h * ar
      } else {
        w = r.width
        h = w / ar
      }
    } else if (r.width / r.height > ar) {
      w = r.width
      h = w / ar
    } else {
      h = r.height
      w = h * ar
    }
    const ox = (r.width - w) / 2
    const oy = (r.height - h) / 2
    stage.querySelectorAll('.spot').forEach((b) => {
      b.style.left = ox + (w * Number(b.dataset.x)) / 100 + 'px'
      b.style.top = oy + (h * Number(b.dataset.y)) / 100 + 'px'
    })
    stage.classList.add('ready')
  }
  relayout = draw
  if (image) {
    if (image.complete) draw()
    else image.addEventListener('load', draw, { once: true })
  }
  requestAnimationFrame(draw)
  setTimeout(draw, 220)
  startParallax(stage)
}
const par = { stage: null, tx: 0, ty: 0, x: 0, y: 0, auto: true, last: 0, run: false }
function startParallax(stage) {
  par.stage = stage
  par.tx = par.ty = par.x = par.y = 0
  par.auto = true
  par.last = 0
  stage.style.setProperty('--mx', '0')
  stage.style.setProperty('--my', '0')
  if (st.still) {
    stage.classList.add('still')
    return
  }
  stage.addEventListener('pointerleave', () => {
    par.tx = par.ty = 0
    par.auto = true
    par.last = 0
  })
  if (par.run) return
  par.run = true
  const tick = (t) => {
    const s = par.stage
    if (!s || !s.isConnected) {
      par.run = false
      return
    }
    if (performance.now() - par.last > 2600) par.auto = true
    if (par.auto) {
      par.tx = Math.sin(t / 2100) * 0.55
      par.ty = Math.cos(t / 2600) * 0.35
    }
    par.x += (par.tx - par.x) * 0.055
    par.y += (par.ty - par.y) * 0.055
    s.style.setProperty('--mx', par.x.toFixed(3))
    s.style.setProperty('--my', par.y.toFixed(3))
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
addEventListener('pointermove', (e) => {
  const s = par.stage
  if (!s || !s.isConnected || st.still) return
  const r = s.getBoundingClientRect()
  if (!r.width) return
  par.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2.2))
  par.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2.2))
  par.auto = false
  par.last = performance.now()
})
actions.fit = (el) => {
  const stage = $('.artstage')
  if (!stage) return
  const on = stage.classList.toggle('contain')
  if (el) el.textContent = on ? '铺满画面' : '完整画面'
  relayout?.()
}
actions.story = () => {
  const d = $('#drawer')
  if (!d) return
  const open = d.classList.toggle('open')
  const closeBtn = $('.drawerclose', d)
  if (closeBtn) closeBtn.textContent = open ? '收起' : '展开'
  const stageBtn = $('.stagebar [data-do="story"]')
  if (stageBtn) stageBtn.textContent = open ? '收起故事' : '完整故事'
  if (open) setTimeout(() => d.scrollIntoView({ behavior: st.still ? 'auto' : 'smooth', block: 'start' }), 80)
}
actions.spot = (n) => {
  const w = works.find((x) => x[0] === st.key) || works[0]
  const spots = stories[w[0]]?.spots || []
  const card = $('.spotcard')
  if (!card) return
  const close = n === 'close' || !spots[+n]
  const stage = $('.artstage')
  document.querySelectorAll('.spot').forEach((b) => b.classList.toggle('active', !close && b.dataset.do === 'spot:' + n))
  if (stage) stage.classList.toggle('focus', !close)
  if (close) {
    card.hidden = true
    card.innerHTML = ''
    return
  }
  const [, , t, d] = spots[+n]
  card.innerHTML =
    `<div class="cardhead"><b>0${+n + 1}</b><h4>${esc(t)}</h4>${btn('spot:close', ic('close', 16), 'icon', '关闭解析')}</div><p>${esc(d)}</p><i class="caret"></i>`
  card.hidden = false
  const spotEl = document.querySelector('.spot.active')
  if (!stage || !spotEl) return
  const sr = stage.getBoundingClientRect()
  const br = spotEl.getBoundingClientRect()
  const cw = card.offsetWidth
  const ch = card.offsetHeight
  const cx = br.left - sr.left + br.width / 2
  let side = 'right'
  let left = cx + 34
  if (left + cw > sr.width - 18) {
    left = cx - cw - 34
    side = 'left'
  }
  left = Math.max(18, Math.min(sr.width - cw - 18, left))
  const top = Math.max(88, Math.min(sr.height - ch - 120, br.top - sr.top - ch / 2))
  card.style.left = left + 'px'
  card.style.top = top + 'px'
  card.dataset.side = side
  const ay = Math.max(20, Math.min(ch - 20, br.top - sr.top + br.height / 2 - top))
  card.style.setProperty('--ay', ay + 'px')
}

const archives = [
  ['event1', '秋季社团作品展', '12 月 06 日', 2, ['event1', 'event0', 'art3']],
  ['event3', '放映夜 · 群岛巡航', '11 月 28 日', 3, 'flight0.mp4'],
  ['event2', '入门课 · 分镜与构图', '11 月 21 日', 1, 'flight1.mp4'],
  ['art0', '一起画一片天空', '11 月 15 日', 2, ['art0', 'art2', 'ray']],
]
function schedule() {
  return agenda
    .map(([date, day, name, time, type, cl], i) =>
      route(
        'story/' + i,
        `<div class="date"><b>${date}</b>${day}</div><div class="when"><h4>${esc(i ? name : club.announcement)}</h4><span>${time}</span></div>${badge(type, cl)}`,
        'ag-row',
      ),
    )
    .join('')
}
actions.calendar = () => popup('2026 年 12 月 · 示例日程', schedule())
export function events() {
  return (
    cover(
      'tower',
      `${kicker('2026 年 12 月　/　示例日程')}<h1>活动动态</h1><p>来上一堂创作课，或和大家一起看一场放映。</p>`,
      'tower',
    ) +
    frame(`<div class="news"><div class="feature">${route('story/0', media('event0.webp'), 'newsimg')}<div class="featured-copy"><div class="row">${Date.now() >= cutoff(0) ? badge('报名结束', 'grey') : badge('报名中', 'green')}<span class="tiny">本期推荐</span></div><h2>${esc(club.announcement)}</h2><p>${tag('12 月 19 日<time>14:00 – 16:30</time>', 'calendar')}${tag(agenda[0][6], 'pin')}</p>${action('story/0', '查看详情')}</div></div>
 <div class="agenda">${line('近期安排', btn('calendar', tool('calendar', '活动日历')))}${schedule()}</div></div>
 <div class="line archive">${line('往期回顾')}${tabs(['全部', '课程', '活动照片', '活动视频'], st.tab)}</div>
 <div class="tiles">${archives.map(([im, title, time, type, files], i) => (st.tab && st.tab !== type ? '' : route('story/' + (3 + i), photo(im, Array.isArray(files) ? ic('image', 15) + ' 3 张' : ic('play', 13) + ' 视频', title, '<p class="tiny">' + time + '</p>')))).join('')}</div>`)
  )
}
const notes = [
  [
    '用一段 15 秒的影像讲一个校园故事。带上电脑和一个想拍的场景，我们从写分镜开始，试着让同一个角色走过三个镜头，再把画面和声音剪成一支短片。零基础也可以参加。',
    ['14:00', '从一句话出发，拆解三个镜头'],
    ['14:30', '生成关键帧，统一人物与色彩'],
    ['15:30', '剪出 15 秒短片，现场交流'],
  ],
  [
    '带上草图和电脑，动手搭建一座漂浮小岛。我们会一起调整地形、树木和建筑，最后为场景布光。',
    ['19:00', '构图和草图拆解'],
    ['19:30', '搭建地形与材质'],
    ['20:30', '光照与渲染'],
  ],
  [
    '放映本学期的短片习作，邀请创作者分享分镜和剪辑心得。',
    ['18:30', '入场'],
    ['18:45', '短片放映'],
    ['19:30', '创作交流'],
  ],
]
export function story(key) {
  const n = Number(key) || 0
  if (archives[n - 3]) {
    const [im, title, date, type, files] = archives[n - 3]
    return frame(
      crumb('events', '活动动态', '往期回顾 · 示例') +
        '<h1>' +
        title +
        '</h1><p class="soft">' +
        date +
        '　' +
        (type === 2 ? '活动相册示例' : '视频位置使用本站飞行录屏示例') +
        '</p><div class="album">' +
        (type === 2
          ? files.map((f) => btn('expand:' + f, media(f + '.webp'), '', '查看大图')).join('')
          : moviePlayer(files)) +
        '</div>',
    )
  }
  const i = agenda[n] ? n : 0,
    [date, day, name, time, type, cl, place] = agenda[i]
  const [text, ...times] = notes[i],
    { joined, total } = data.events[i],
    ended = Date.now() >= cutoff(i)
  return frame(`${crumb('events', '活动动态', '示例活动')}<div class="detailgrid"><div><div class="row flags">${badge(type, cl)}${badge(ended ? '报名截止' : joined ? '已报名' : total >= 30 ? '已满' : '报名中', 'green')}</div><h1>${esc(i ? name : club.announcement)}</h1>
 <div class="row detintro">${tag('2026 年 12 月 ' + date + ' 日（' + day + '）', 'calendar')}${tag(time, 'clock')}${tag(place, 'pin')}</div>
 <div class="leadimage">${media('event' + [0, 2, 3][i] + '.webp')}</div>
 <div class="intro">${paragraph('这次一起做什么', text)}</div></div>
 <div><div class="actionbar"><h2>参加${type}</h2>${pair('group', '报名情况', attend([3, 1, 6, 4], '已报名 ' + total + ' / 30 人'))}${pair('calendar', '报名截止', '12 月 ' + (+date - 1) + ' 日<time>18:00</time>')}
 ${!ended && (total < 30 || joined) ? btn('signup:' + i, (joined ? '取消报名' : '报名参加') + ic('right', 18), 'btn') : ''}<p>${ended ? '报名已截止' : '还剩 ' + (30 - total) + ' 个名额 · 示例活动'}</p></div>
 <div class="schedule"><h3>当天安排</h3>${times.map(([t, txt]) => `<div class="row program"><b>${t}</b>${txt}</div>`).join('')}</div></div></div>`)
}
export const pair = (i, t, a) =>
  '<div class="row pair">' + ic(i, 19) + '<div><span>' + t + '</span><div>' + a + '</div></div></div>'
actions.signup = async (i) => {
  if (!data.account) return actions.login('stay')
  await sync('signup', { id: +i })
  st.refresh()
  toast(data.events[i].joined ? '示例报名已记录' : '已取消报名')
}

actions.exhibit = (file) => {
  const current = saved('paintings', ['art2', 'piece1'])
  popup(
    '装饰画框岛',
    '<p>选择要替换的画框。布置只在当前浏览器中生效。</p><div class="frames">' +
      current
        .map((f, i) => btn('hang:' + file + ':' + i, media(f + '.webp') + (i ? '换到右侧' : '换到左侧')))
        .join('') +
      '</div>' +
      btn('hang:reset', '恢复默认布置', 'link'),
  )
}
actions.hang = (file, side) => {
  const list = saved('paintings', ['art2', 'piece1'])
  if (file !== 'reset') list[+side] = file
  if (!save('paintings', file === 'reset' ? ['art2', 'piece1'] : list)) return toast('本机存储空间不足')
  dialog().close()
  jump('home')
  toast(file === 'reset' ? '已恢复画框岛默认布置' : '作品已挂上画框岛')
}
