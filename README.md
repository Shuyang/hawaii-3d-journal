# 夏威夷漫游记 · Hawaiʻi Journal 🌺

[English](#english)

点欧胡岛上的爱心岛名或岛屿本身，再点海滩上的小人，就能读到威基基的第一篇游记。拖动可以旋转，滚轮或双指可以缩放。右下角的指南针恢复当前视角，返回按钮和 Esc 回到上一级。右上角的 **EN / 中文** 随时切换语言。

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

## 增加一站

1. 将自带材质和贴图的静态 GLB 放在 `public/models/` 下，预览图放在 `public/` 下。
2. 在 [src/journal.js](src/journal.js) 的 `stops` 里复制一条记录，改成新的岛屿 ID、岛内唯一的场景 ID、模型路径、预览图路径及中英文内容。日期使用夏威夷当地的年月日。
3. 调整 `position: [x, z]`。岛心为 `[0, 0]`，往东和往南分别为正，单位是对应方向的岛屿半径。`width` 表示模型占岛宽的比例，`angle` 是绕竖轴旋转的角度。界面文案集中在 [src/i18n.js](src/i18n.js)。

直接访问欧胡岛可在网址后加 `#/oahu`。英文版海滩场景的链接后缀是 `?lang=en#/oahu/reef-beach`。

## English

Choose Oʻahu on the map, then select the miniature on its south shore to read the first entry from Waikīkī. Drag to rotate, scroll or pinch to zoom, and use the compass to reset the view. Go back one level with the back button or Esc. Switch languages with **EN / 中文** at the top right.

The map shows eight main islands in an illustrated layout. Island spacing changes in portrait mode. The journal is read-only and its entries live in the repository.

### Run and build

Use Node.js 22.12+ or 24 LTS and a browser with WebGL 2. Run `npm ci` followed by `npm run dev`. Run `npm test` to check translations, links, dates and assets. Use `npm run build` and `npm run preview` for the production site, or `npm run offline` for a self-contained `dist/Aloha.html`.

### Add a stop

1. Put a static, self-contained GLB in `public/models/` and a cover image in `public/`.
2. Copy a stop in [src/journal.js](src/journal.js). Set the island ID, a unique stop ID for that island, asset paths, local Hawaiʻi date and both translations. Interface labels live in [src/i18n.js](src/i18n.js).
3. Set `position: [x, z]` relative to the island center. Positive values point east and south, measured in island radii. Use `width` for the fraction of the island width and `angle` for rotation in degrees around the vertical axis.

Append `?lang=en` for the English overview, `?lang=en#/oahu` for Oʻahu, or `?lang=en#/oahu/reef-beach` for the beach scene.
