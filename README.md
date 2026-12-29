# Sky Campus · 空中校园

Explore ten interactive projects on a floating campus. Pick a star on the map to discover a project, or choose **All projects** to browse the full gallery. Each stop has a short challenge. Collect ten postcards to unlock a printable boarding pass.

在地图上点亮星星，探索十个互动项目。想直接挑选演示，可以打开「全部项目」。每个项目都有一个小挑战，集齐十张明信片即可领取纪念登机牌。

The map, gallery, ten demos and challenge guides support English and Simplified Chinese. Choose a language on the map or open either version at `/exhibit/projects.html` on the running site. Sound starts muted, motion can be paused, and progress stays in the browser.

在地图或画廊里切换语言，十个演示的按钮、提示和挑战会跟着切换。示例数据、代码和专有名词保留原文。默认静音，可暂停动画，探索进度保存在当前浏览器中。

## Run locally · 本地运行

Use Node.js 22.14 or newer. No package installation is needed. 在项目目录运行以下命令，打开终端显示的本地网址。

```sh
node scripts/check.mjs
node serve.mjs
```

## Test the gallery · 浏览器测试

The optional test suite uses an installed Chrome browser. Run `npm ci --ignore-scripts` and `npm test`. Set `CHROMIUM_PATH` to use a specific Chromium executable. Tests start a local server and a fresh browser profile.

浏览器测试需要本机装有 Chrome。先运行 `npm ci --ignore-scripts`，再运行 `npm test`。测试使用临时浏览器环境，不会影响原来的探索进度。

## Publish · 发布

Run `node scripts/check.mjs` before pushing to check the staged file names and scan the public files for accidental contact details or documents. Only the contents of `public/` are deployed. The manual Pages workflow runs on `main` and checks every file against `scripts/files.json` before publishing. Review changes to text, illustrations, metadata and downloads before updating the file list. License and attribution notices stay with their assets.

推送前请运行 `node scripts/check.mjs`，检查暂存文件名和公开目录，避免误传联系方式或文档。网站只发布 `public/` 目录里的文件。更新文件清单前，请核对文字、图片、元数据和下载内容，保留各素材的授权说明。
