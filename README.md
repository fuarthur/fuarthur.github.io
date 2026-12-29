# Sky Campus · 空中校园

Explore ten interactive projects on a floating campus. Pick a star on the map to discover a project, or choose **All projects** to browse the full gallery. Each stop has a short challenge. Collect ten postcards to unlock a printable boarding pass.

在地图上点亮星星，探索十个互动项目。想直接挑选演示，可以打开「全部项目」。每个项目都有一个小挑战，集齐十张明信片即可领取纪念登机牌。

The map, gallery and challenge guides support English and Simplified Chinese. Six demos have English controls. Sound starts muted, motion can be paused, and progress stays in the browser.

## Run locally · 本地运行

Use Node.js 22.14 or newer. No package installation is needed. 在项目目录运行以下命令，打开终端显示的本地网址。

```sh
node scripts/check.mjs
node serve.mjs
```

## Publish · 发布

Only the contents of `public/` are deployed. The manual Pages workflow runs on `main` and checks every file against `scripts/files.json` before publishing. Review changes to text, illustrations, metadata and downloads before updating the file list. License and attribution notices stay with their assets.

网站只发布 `public/` 目录里的文件。更新文件清单前，请核对文字、图片、元数据和下载内容，保留各素材的授权说明。
