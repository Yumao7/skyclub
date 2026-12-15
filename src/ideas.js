import { actions, btn, popup, media, ic, route } from './ui'

const prompts = [
  [
    'piece0',
    '最后一班车',
    '用三个镜头讲一个告别故事。画面里不能出现人脸，只能通过反光、声音和物件交代人物关系。',
    '分镜设计、剪辑',
  ],
  [
    'piece4',
    '会呼吸的舞台',
    '选择一种校园里的声音，把它转成三种有节奏的图形。试着让它们随着声音的强弱改变大小和颜色。',
    '声音设计、动态设计',
  ],
  [
    'art0',
    '云上植物志',
    '想象一种只生长在云层上的植物。绘制从种子到开花的三个阶段，再为它编一则观察笔记。',
    '概念设计、插画',
  ],
  [
    'piece1',
    '机械花园',
    '把一种机械零件和一种花组合起来，设计一朵能开合的花。用六秒循环动画表现它的动作。',
    '三维建模、动画',
  ],
  [
    'piece3',
    '校园的另一种天气',
    '在同一机位拍摄校园一角，保留建筑轮廓，分别制作沙漠、极地和雨林中的场景。',
    '摄影、合成',
  ],
  [
    'piece5',
    '一笔山河',
    '以笔触为线索，设计从一滴墨水过渡到整座山的连续镜头。用十五秒表达一次季节更替。',
    '水墨插画、动态设计',
  ],
]
export function ideaDraft(key) {
  if (!/^idea-[0-5]$/.test(key)) return null
  const [cover, title, description, roles] = prompts[Number(key.slice(5))]
  return { cover, title, description, roles, type: '任务' }
}
let index = -1
actions.idea = () => {
  index = (index + 1 + Math.floor(Math.random() * (prompts.length - (index >= 0 ? 1 : 0)))) % prompts.length
  const [cover, title, description] = prompts[index]
  popup(
    '灵感岛',
    `<div class="idea">${media(cover + '.webp')}<h2>${title}</h2><p>${description}</p>
 <div class="btns">${btn('idea', '换个题目', 'btn outline')}${route('post/idea-' + index, '用这个题目组队' + ic('right', 17), 'btn')}</div></div>`,
  )
}
