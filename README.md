# 夏威夷漫游记 · Hawaiʻi Journal 🌺

[在线游记](https://shuyangl.com/hawaii-3d-journal/) · [爬 Koko Head](https://shuyangl.com/hawaii-3d-journal/#/oahu/koko-head) · [灯塔下看鸟](https://shuyangl.com/hawaii-3d-journal/#/kauai/kilauea-point) · [English](#english)

GitHub Pages 从 `gh-pages` 分支的根目录发布静态网站。源码保存在 `main`。浏览器无法启用 WebGL 2 时，会自动使用照片浏览模式。

点欧胡岛或岛名，选择 ① 海边放空中、② 小茶店、③ 螃蟹大餐或 ④ 爬 Koko Head。打开「爬 Koko Head」的拍立得，点「招招手」看小朋友回头招手、爸爸抬头回应。打开螃蟹大餐的拍立得后，点「夹一夹」就能看两人学螃蟹挥钳。单岛上拖动可以平移，右键拖动可以旋转。拍立得的照片区域支持拖动旋转、右键或双指平移、滚轮或双指缩放。指南针恢复默认视角，返回按钮和 Esc 回到上一级。右上角的 **EN / 中文** 随时切换语言。

可爱岛北岸的「灯塔下看鸟」记录了 2022 年 8 月 5 日下午 3:24 的小旅行。打开 `#/kauai/kilauea-point`，点「歪歪头」看小朋友和夏威夷雁互相打量。

这张插画地图展示夏威夷八座主要岛屿，竖屏下调整了位置和间距。地图仅供游览。页面只读，游记随代码一起维护。

## 本地运行

使用 Node.js 22.12+ 或 24 LTS 和支持 WebGL 2 的浏览器。

```sh
npm ci
npm run dev
```

- `npm test` 检查双语文本、链接、日期和模型资源。
- `npm run build` 生成静态网站到 `dist/`，可用 `npm run preview` 预览。
- `npm run offline` 生成包含模型的单文件 `dist/Aloha.html`。用浏览器打开即可。

开发时使用 `public/models/` 里的原始 GLB。Vite 构建时用 gltfpack 合并静态部件、减面并做 Meshopt 压缩，只修改 `dist/` 里的副本。进入单岛会优先请求小模型，后台同时最多预加载两个完整场景。拍立得复用下载和解析结果，直达链接只加载目标场景。

## 增加一站

1. 在 `public/models/` 下为新地点放两个独立的 GLB，材质和贴图内嵌。`model` 是拍立得内的完整场景，`miniature` 是单岛上去掉底座、背景和周围地形的轻量前景。模型底部贴地，建议前方朝 +Z，Y 轴朝上。可选 `cover` 放在 `public/`，仅在特写加载失败时显示。
   拍立得支持刚体关节动画。可在记录中设置 `action` 对应的双语按钮文案键，点击会播放模型的第一段动画。岛上始终使用静态小模型。
2. 在 [src/journal.js](src/journal.js) 的 `stops` 里复制一条记录，改成新的岛屿 ID、岛内唯一的场景 ID、模型路径、预览图路径及中英文内容。日期使用夏威夷当地的年月日。可选字段 `time` 使用当地 24 小时制，例如 `15:24`。
3. 省略 `position` 时会自动寻找空位。需要对应实地时，填写 `position: [x, z]`。岛心为 `[0, 0]`，往东和往南分别为正，单位是对应方向的岛屿半径。`width` 表示模型占单岛参考宽度的比例（默认 0.135），`angle` 是绕竖轴旋转的角度。界面文案集中在 [src/i18n.js](src/i18n.js)。

单岛轮廓和布局见 [src/island.js](src/island.js)。每岛超过三站时标签自动变为编号。建议在电脑和手机尺寸检查位置，并在放大后检查模型是否贴地。威基基的轻量模型可在仓库根目录用 `blender -b -P scripts/miniature.py` 重新生成（Blender 4.3，脚本只针对本项目的海滩模型）。

在仓库根目录运行 `blender -b -P scripts/crab-miniature.py` 可以从餐厅模型生成岛上小场景。拍立得的直达路径为 `#/oahu/cajun-crab`。

运行 `blender -b -P scripts/koko-miniature.py` 可重新生成欧胡岛上的徒步小模型。拍立得的直达路径为 `#/oahu/koko-head`。

运行 `blender -b -P scripts/lighthouse-miniature.py` 可重新生成可爱岛上的无底座灯塔模型。

直接访问欧胡岛可在网址后加 `#/oahu`。英文版海滩场景的链接后缀是 `?lang=en#/oahu/reef-beach`。

## English

[Live journal](https://shuyangl.com/hawaii-3d-journal/?lang=en) · [Koko Head Hike](https://shuyangl.com/hawaii-3d-journal/?lang=en#/oahu/koko-head) · [Birdwatching](https://shuyangl.com/hawaii-3d-journal/?lang=en#/kauai/kilauea-point)

GitHub Pages serves the built site from the root of `gh-pages`. The source lives on `main`. Browsers without WebGL 2 can browse the journal as a photo album.

Choose Oʻahu on the map, then select ① Beach Mode, ② Tea Shop, ③ Crab Feast or ④ Koko Head Hike. Tap **Wave** on the hiking print to see the girl wave and Dad look up. Tap **Snap claws** on the Crab Feast print to replay the gesture. Drag to pan on the island or rotate the scene inside the instant print. Right-drag or use two fingers to pan the photo. Scroll or pinch to zoom and use the compass to reset the view. Go back one level with the back button or Esc. Switch languages with **EN / 中文** at the top right.

To rebuild the hiking miniature for Oʻahu, run `blender -b -P scripts/koko-miniature.py`.

Visit **Birdwatching** on the north shore of Kauaʻi at `?lang=en#/kauai/kilauea-point`. Tap **Head tilt** to watch the little birdwatcher and two nēnē. Rebuild the island miniature with `blender -b -P scripts/lighthouse-miniature.py`. The optional `time` field stores local Hawaiʻi time in 24-hour format.

The map shows eight main islands in an illustrated layout. Island spacing changes in portrait mode. The journal is read-only and its entries live in the repository.

### Run and build

Use Node.js 22.12+ or 24 LTS and a browser with WebGL 2. Run `npm ci` followed by `npm run dev`. Run `npm test` to check translations, links, dates and assets. Use `npm run build` and `npm run preview` for the production site, or `npm run offline` for a self-contained `dist/Aloha.html`.

Development uses the original GLBs in `public/models/`. During a build, gltfpack merges static parts, simplifies geometry and applies Meshopt compression to the copies in `dist/`. Island views prioritize miniatures and preload up to two full scenes at a time. Prints reuse the pending or decoded models. A direct link fetches only its scene.

### Add a stop

1. Add two self-contained GLBs to `public/models/`. Use the full `model` for the instant print and a lightweight `miniature` for the island. Remove the base, surrounding terrain and background from the miniature. Keep the subject grounded, Y up and front toward +Z. An optional `cover` in `public/` is displayed if the full scene fails to load.
   For rigid animation, set `action` to a bilingual label key. The button plays the first clip in the full model. Keep the island miniature static.
2. Copy a stop in [src/journal.js](src/journal.js). Set the island ID, a unique stop ID for that island, asset paths, local Hawaiʻi date and both translations. Interface labels live in [src/i18n.js](src/i18n.js).
3. Omit `position` for automatic spacing, or set `position: [x, z]` relative to the island center. Positive values point east and south, measured in island radii. Use `width` for the fraction of the reference island width (default 0.135) and `angle` for rotation in degrees around the vertical axis.

See [src/island.js](src/island.js) for the detailed coastlines and layout. Labels switch to numbers after three stops. Check model placement on both desktop and mobile. To regenerate the Waikīkī miniature only, run `blender -b -P scripts/miniature.py` with Blender 4.3 from the repository root.

Run `blender -b -P scripts/crab-miniature.py` to regenerate the Cajun Crab miniature. The English print is at `?lang=en#/oahu/cajun-crab`.

Append `?lang=en` for the English overview, `?lang=en#/oahu` for Oʻahu, or `?lang=en#/oahu/reef-beach` for the beach scene.
