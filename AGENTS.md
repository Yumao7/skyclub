# 云端社团 · Sky Club（漂浮岛屿网站框架）

- Vite 8.3.4 + three 0.160.0（版本锁定），Node v24
- 开发: 双击 `start.bat` 或 `npm run dev` → http://localhost:8765/ （改代码自动刷新）
- 打包: `npm run build` → `dist/`（纯静态，base='./'，可放任意静态服务器/子路径）；`npm run preview` 本地预览打包结果（8766）
- 目录: `index.html`、`src/main.js`、`src/style.css`、`public/assets/*.glb`（原样拷贝到 dist/assets）
- 模型: Blender 5.2 脚本生成，`"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b --factory-startup -P blender/build_models.py` → `public/assets/*.glb`
  - 约定: 码头/船头朝 Blender -Y（= glTF +Z）；岛内空物体 `moor` = 停靠点，`label` = 标签锚点；飞艇 `propeller` 绕 Z 转；材质名 `lantern` 夜间发光
- 版块: `src/main.js` 顶部 `SECTIONS`，岛屿 / 右上导航 / 场景标签 / 面板一一对应；新增版块需在 build_models.py 加岛并在 SECTIONS 加一项
- 配色: `src/main.js` 的 `PALETTE`（昼/夜），UI 颜色在 `src/style.css` 的 CSS 变量
- 截图验证: chrome `--headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --window-size=1600,900 --virtual-time-budget=15000 --screenshot=...`
