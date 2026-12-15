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
const kinds = ['全部作品', '数字绘画', '影像', '三维设计', '交互作品', '我的收藏']
export const tiles = (items) =>
  '<div class="tiles">' +
  (items
    .map(([file, title, u, likes, views, category, desc, movie]) =>
      route(
        'art/' + file,
        photo(
          file,
          movie ? ic('play', 14) + ' 视频' : '',
          title,
          `<div class="line">${author(u)}<div class="meta">${metric('eye', views.toLocaleString())}${metric('heart', likes + Number(flag('like' + file)))}</div></div>`,
        ),
      ),
    )
    .join('') || empty()) +
  '</div>'
export function work() {
  const [file, title, u, , , cat] = works[[0, 3, 4, 5][st.slide]]
  const search = st.q.trim().toLowerCase()
  const list = works.filter(
    (w) =>
      (!st.tab || w[5] === st.tab || (st.tab === 5 && flag('art' + w[0]))) &&
      (w[1] + people[w[2]]).toLowerCase().includes(search),
  )
  if (st.sort) list.sort((a, b) => b[st.sort === 1 ? 3 : 4] - a[st.sort === 1 ? 3 : 4])
  else if (!st.q && !st.tab) list.splice(list.indexOf(works[[0, 3, 4, 5][st.slide]]), 1)
  return (
    cover(
      file,
      `<div class="row spotlight">${kicker('本期精选')}<span>0${st.slide + 1}　/　04</span></div><h1>${title}</h1><div class="row credit">${author(u)}<b></b>${kinds[cat]}<b></b>示例作品</div><div class="btns">${action('art/' + file, '查看作品', 'right', 'light')}${btn('fav:art' + file, ic('bookmark', 19), 'icon ' + (flag('art' + file) ? 'marked' : ''), '收藏作品')}</div><div class="pager">${btn('slide:-1', ic('back', 22), 'icon', '上一件')}${btn('slide:1', ic('next', 22), 'icon', '下一件')}</div>`,
      'exhibit',
    ) + frame(filters(kinds, '搜索作品或创作者', ['最新发布', '最多喜欢', '最多浏览'], st) + tiles(list))
  )
}
actions.slide = (step) => {
  st.slide = (st.slide + 4 + Number(step)) % 4
  st.refresh()
}
actions.fav = (id) => {
  const f = switchFlag(id)
  st.refresh()
  toast(f ? '已加入收藏' : '已取消收藏')
}
actions.like = (id) => {
  switchFlag('like' + id)
  st.refresh()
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
const moviePlayer = (m) => `<video controls playsinline preload="metadata" src="${src(m)}"></video>`
export function art(key) {
  const [file, title, u, likes, , cat, desc, movie] = works.find((w) => w[0] === key) || works[0]
  const liked = flag('like' + file),
    fav = flag('art' + file)
  return frame(`${crumb('work', '作品展示', '示例作品')}${movie ? moviePlayer(movie) : btn('expand:' + file, media(file + '.webp') + '<span>' + ic('expand', 20) + '</span>', 'fullwork ' + (file === 'ray' ? '' : 'fit'), '查看大图')}
 <div class="artbase"><div class="artcaption"><div class="row">${kicker('作品展示')}<span>${kinds[cat]}</span></div><h1>${title}</h1><div class="creator">${author(u)}</div><span class="soft">2026 年 12 月</span></div>
 <div class="ideas">${paragraph('创作手记', desc)}</div>
 <div class="reactions"><div class="row">${btn('like:' + file, ic('heart', 19) + (likes + Number(liked)), 'btn outline ' + (liked ? 'marked' : ''), '喜欢')}${btn('fav:art' + file, ic('bookmark', 19) + (fav ? '已收藏' : '收藏'), 'btn outline ' + (fav ? 'marked' : ''))}${btn('share', ic('share', 18), 'icon', '复制作品链接')}</div>${btn('exhibit:' + file, ic('image', 17) + '挂到画框岛', 'link displayArt')}</div></div>`)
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
