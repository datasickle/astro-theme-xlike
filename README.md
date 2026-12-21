# xlike

**把博客写成一条信息流。**

xlike 是一个基于 Astro 的静态博客主题，采用 X（Twitter）风格的三栏信息流布局：左侧导航、中间时间线、右侧搜索与作者信息。首页把文章和碎片放进同一条按时间排列的信息流，支持深浅主题、标签、归档、站内搜索、RSS 和 sitemap。

纯静态输出，不需要 UI 框架运行时，也不依赖外部字体、图标库或 CDN。

<p align="center">
  <img src="docs/screenshots/home-light.png" alt="xlike 时间线首页 · 浅色" width="49%">
  <img src="docs/screenshots/home-dark.png" alt="xlike 时间线首页 · 深色" width="49%">
</p>

<p align="center">
  <img src="docs/screenshots/home-mobile.png" alt="xlike 移动端首页" width="32%">
  <img src="docs/screenshots/fragments-mobile.png" alt="xlike 移动端碎片页" width="32%">
  <img src="docs/screenshots/fragment-detail-mobile.png" alt="xlike 移动端碎片详情页" width="32%">
</p>

> 截图拍摄于早期版本，最新界面请运行本地预览查看。

## 特性

- **时间线与文章**：`/` 将文章和碎片按时间混排；`/posts/` 只列文章。顶部双页签「主页 / 全部文章」切换，两种列表都支持静态分页。
- **文章**：Markdown 编写，支持摘要、封面、标签、更新日期；详情页自动生成目录，显示阅读时长、上一篇 / 下一篇和分享按钮。
- **碎片**：独立于文章的短内容集合，有单独详情页和可选标签，也会进入首页、搜索和 RSS。
- **搜索**：构建时生成索引，覆盖文章和碎片；右栏搜索框提供即时搜索建议。
- **响应式三栏布局**：桌面端三栏；窄屏自动隐藏左右栏，切换为底部导航；页头按视口保留必要的搜索和主题入口。
- **深浅主题**：默认跟随系统，也可以手动切换并记住选择。
- **订阅与 SEO**：RSS、sitemap、robots.txt、Canonical、Open Graph、JSON-LD、自定义 404。
- **界面语言**：内置中文和英文两套文案。

## 快速开始

需要 **Node.js >= 22.12.0**，推荐使用 pnpm。

```bash
pnpm install
pnpm dev        # 开发预览，默认 http://localhost:4321
pnpm check      # Astro / TypeScript 检查
pnpm build      # 构建到 dist/
pnpm preview    # 预览构建结果
```

也可以用 npm：

```bash
npm install
npm run dev
```

## 配置

站点信息集中在 `src/config.ts`：

```ts
export const SITE = {
  url: 'https://your-domain.com',   // 必改；不要带末尾斜杠
  title: '你的博客名',
  railTitle: 'blog demo',            // 左侧栏图标旁的文字
  tagline: '一句话副标题',
  description: '用于 SEO 与 RSS 的站点简介',
  language: 'zh-CN',                 // 'zh-CN' | 'en'
  timeZone: 'Asia/Shanghai',
  author: {
    name: '你的名字',
    avatar: '/avatar.svg',
    bio: '一句话介绍自己。',
    location: '城市',
    facts: ['独立开发者', '每周更新'],
  },
} as const;

export const FEED_PAGE_SIZE = 8;          // 首页每页条数
export const POSTS_PAGE_SIZE = 8;         // 文章列表每页条数
export const SIDEBAR_TOPIC_COUNT = 6;     // 右栏话题数
```

`SITE.url` 用于 Canonical、RSS、sitemap、Open Graph 和 `robots.txt`，**部署前一定要替换示例域名**。

- `NAV`、`MOBILE_NAV`、`FOOTER_LINKS` 控制导航和页脚链接。
- 图标名需对应 `src/components/Icon.astro` 中的键。
- 作者、示例文章、碎片和封面都是演示内容，请在发布你的博客前替换。

## 内容

### 文章

在 `src/content/posts/` 新建 Markdown 文件，文件名即 URL 的一部分（`my-post.md` → `/posts/my-post/`）。

```md
---
title: 文章标题
description: 显示在信息流和 RSS 中的摘要
date: 2026-12-20
updated: 2026-12-21
tags: [随笔, Astro]
cover: /covers/feed.svg
coverAlt: 封面说明
draft: false
---

正文……
```

### 碎片

在 `src/content/fragments/` 新建 Markdown 文件，建议文件名包含日期，例如 `2026-12-20-afternoon-light.md`。

```md
---
date: 2026-12-20T15:42:00+08:00
draft: false
tags:
  - 生活
  - 随笔
---

一条简短的动态。
```

碎片详情页默认带有 `noindex, follow`，不会进入 sitemap。

### 关于页与图片

- 关于页正文：`src/content/pages/about.md`
- 头像：`public/avatar.svg`
- 站点图标：`public/favicon.svg`
- 示例封面：`public/covers/`
- 默认分享图：`public/og.png`

## 路由

| 路径 | 内容 |
| --- | --- |
| `/`、`/page/<n>/` | 首页，文章与碎片统一时间线 |
| `/posts/`、`/posts/page/<n>/` | 只包含文章 |
| `/posts/<slug>/` | 文章详情 |
| `/fragments/` | 碎片列表 |
| `/fragments/<slug>/` | 碎片详情 |
| `/archive/` | 按年份归档文章 |
| `/tags/`、`/tags/<tag>/` | 标签列表与筛选 |
| `/search/` | 站内搜索 |
| `/about/` | 关于页 |
| `/rss.xml`、`/sitemap-index.xml`、`/robots.txt` | 订阅与 SEO |

## 样式与分享图

- 全站样式在 `src/styles/global.css`，颜色、间距、圆角等变量定义在顶部的 `:root` 与 `html[data-theme='dark']` 中；想快速换配色，优先修改 `--accent`、`--bg`、`--surface` 等变量。
- 直接替换 `public/og.png` 即可更换默认分享图。也可以运行 `python scripts/generate-og.py` 重新生成（需要 Python 3、Pillow 和 numpy）。
- 代码块高亮使用 Astro 内置 Shiki，主题在 `astro.config.mjs` 中配置。

## 部署

运行 `pnpm build` 后，将 `dist/` 部署到任意静态托管服务即可，例如 Cloudflare Pages、Netlify、Vercel、GitHub Pages 或自己的服务器。

本站按域名根路径部署设计（`https://your-domain.com/`）。部署到子路径（如 `https://name.github.io/repo/`）时，需要同时配置 Astro 的 `site` / `base` 并调整站内绝对链接。

## 已知限制

- 搜索是构建时生成的轻量本地索引，不是全文搜索引擎；内容量很大时可以接入 Pagefind 等方案。
- 分页在构建时生成静态页面，页数会随内容量增长。
- 评论、点赞、登录和后台编辑不在主题范围内。
- 图标、插画和示例封面为本项目自绘或由脚本生成，不包含 X 的商标或专有素材。

## License

[MIT](LICENSE) © 2026 xlike Theme Contributors
