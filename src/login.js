import { actions, btn, dialog, frame, jump, popup, route, st, toast } from './ui'
import { data, online, ready, sync } from './store'
export function loginPage() {
  return frame(`<section class="gate"><h1>${st.page === 'post' ? '登录后发布项目' : '登录个人中心'}</h1>
 <p>在这里管理个人资料、项目记录和活动报名。</p><div class="btns">${btn('login', '登录', 'btn')}${route('home', '返回群岛', 'btn outline')}</div></section>`)
}
let destination
function show(register = false) {
  if (!online) {
    popup(
      '离线体验',
      '<p>当前没有连接社团服务，无法登录。可以用本机的示例身份体验个人中心，记录仅保存在当前浏览器中。</p>' +
        btn('localDemo', '使用示例身份', 'btn'),
    )
    return
  }
  popup(
    register ? '注册测试账号' : '登录个人中心',
    `<form id="auth">
  <input type="hidden" name="mode" value="${register ? 'register' : 'login'}">
  <p class="auth-tip">局域网预览 · 请使用临时账号和专用测试密码，勿填写校园网密码或真实个人信息。</p>
  <label>账号<input class="box" required name="login" autocomplete="username" minlength="3" maxlength="24" autocapitalize="none" placeholder="3–24 位英文字母、数字、下划线或短横线"></label>
  ${register ? '<label>昵称<input class="box" required name="name" maxlength="16" autocomplete="nickname" placeholder="其他成员看到的名字"></label>' : ''}
  <label>测试密码<input class="box" required name="password" type="password" autocomplete="${register ? 'new-password' : 'current-password'}" minlength="8" maxlength="96" placeholder="至少 8 位"></label>
  <p class="formError" role="alert"></p>
  <button class="btn">${register ? '注册并登录' : '登录'}</button>
  ${btn('switchAuth:' + (register ? 'login' : 'register'), register ? '已有测试账号？去登录' : '没有账号？注册测试账号', 'link auth-switch')}</form>`,
  )
}
actions.login = async (stay) => {
  destination = stay === 'stay' || ['post', 'profile'].includes(st.page) ? st.page : 'profile'
  await ready
  show()
}
actions.switchAuth = (mode) => show(mode === 'register')
function finish() {
  dialog().close()
  dialog().replaceChildren()
  if (destination === st.page) st.refresh()
  else jump(destination)
}
export async function auth({ mode, ...input }) {
  if (!online) throw Error('请先连接社团服务')
  await sync(mode, input)
  if (!data.account) throw Error('登录失败')
  finish()
  toast(mode === 'register' ? '注册成功，已登录' : '登录成功')
}
actions.localDemo = async () => {
  await sync('demo')
  finish()
}
actions.logout = async () => {
  await sync('logout')
  st.refresh()
  jump('home')
  toast('已退出登录')
}
