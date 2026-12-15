import { src, btn, route, media, accountLink, logo, ic, line, sample, tool, toast, st, actions } from './ui'
import { data } from './store'

const boxSample = () => toast('外部平台地址待配置，本页仅为工作台示意')
const scope = [
  ['image', '图像创作'],
  ['film', '视频创作'],
  ['layers', '三维设计'],
  ['folder', '项目管理'],
  ['history', '历史记录'],
]
const item = (t, v, cls = '') => '<div class="item ' + cls + '"><h4>' + t + '</h4>' + v + '</div>'
const box = (body, cls = '') => '<div class="box ' + cls + '">' + body + '</div>'
const select = (body) => box(body + ic('down', 17), 'line')
const trail = [
  ['art3', '光的形状'],
  ['piece1', '机械花序'],
  ['piece4', '脉冲实验'],
  ['piece5', '山河有声'],
  ['art0', '云海来客'],
  ['art2', '青岚入梦'],
]
export const platform =
  () => `<header class="studio"><div class="row">${logo}<h2>创作平台</h2>${sample('外部工作台示意 · 地址待配置')}</div><div class="row">${route('home', ic('left', 17) + '返回社团首页', 'link')}${accountLink(data)}</div></header>
<div class="desk" data-do="platformHint"><aside>${scope.map(([i, txt], idx) => '<div class="tool ' + (idx === 0 ? 'chosen' : '') + '">' + ic(i, 24) + txt + '</div>').join('')}</aside>
<section class="settings"><h2>图像创作</h2>${item('生成模式', select('文生图'))}
${item('画面描述', box('半透明的玻璃薄片在空中交叠、弯折。淡紫色的背景，边缘折射出虹彩，柔和的棚拍光线，微距特写。<div class="line"><span class="assistText">' + ic('spark', 16) + ' 优化描述</span><span>45 / 500</span></div>', 'prompt'))}
${item('参考图　<small>选填</small>', '<div class="upload">' + ic('plus', 22) + ' 添加图片</div>')}
${item('画面比例', '<div class="size">' + ['1:1', '3:2', '9:16', '16:9'].map((sz, n) => '<div><i></i>' + sz + '</div>').join('') + '</div>')}
${item('生成数量', '<div class="qty"><b>−</b><span>1 张</span>' + ic('plus', 17) + '</div>')}
<div class="btn">${ic('spark', 20)}开始生成</div></section>
<main><div class="line"><div class="row projectName"><h2>${trail[st.slide][1]}</h2>${ic('pen', 17)}</div><div class="btns">${tool('bookmark', '收藏')}<span class="btn small light" data-do="download">${ic('download', 17)}导出图片</span></div></div>
<div class="canvas">${media(trail[st.slide][0] + '.webp')}${btn('expand:' + trail[st.slide][0], ic('expand', 20), 'icon', '查看原图')}</div>
<div class="line recent"><h3>最近创作</h3>${route('projects', '社团项目' + ic('right', 16), 'link')}</div>
<div class="strip">${trail.map(([im, title], i) => '<button data-do="trial:' + i + '" class="' + (st.slide === i ? 'picked' : '') + '"><div class="thumb">' + media(im + '.webp') + '</div><p>' + title + '</p></button>').join('')}</div>
</main></div>`
actions.platformHint = boxSample
actions.trial = (i) => {
  st.slide = +i
  st.refresh()
}
actions.download = () => {
  const [im, name] = trail[st.slide],
    a = document.createElement('a')
  a.href = src(im + '.webp')
  a.download = name + '.webp'
  a.click()
}
