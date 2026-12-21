/**
 * xlike 主题配置 —— 换站点、换作者、换文案，基本只需要改这个文件。
 */
import { getIntlLocale, getOgLocale, getUI } from './lib/i18n';

/** 主题界面的语言。目前内置 zh-CN 和 English（其他值回退到 English）。 */
const language = 'zh-CN';

/** 随语言变化的界面文案、日期 locale 与 OG locale。 */
export const UI = getUI(language);
export const INTL_LOCALE = getIntlLocale(language);
export const OG_LOCALE = getOgLocale(language);

export const SITE = {
  /** 部署后的正式地址，用于 RSS、sitemap 和分享链接。末尾不要带斜杠。 */
  url: 'https://xlike.example.com',
  title: 'xlike',
  /** 左侧栏顶部图标旁显示的字样；≤1224px 的图标栏模式会自动隐藏。 */
  railTitle: 'blog demo',
  /** 首页标题栏副标题，也是浏览器标题的一部分。 */
  tagline: '把博客写成一条信息流',
  description:
    'xlike 是一个为独立写作者打造的时间线博客主题：三栏布局、沉浸阅读、深浅双色，让每一篇文章都像一条值得停留的动态。',
  language,
  /** 碎片时间展示使用的 IANA 时区。 */
  timeZone: 'Asia/Shanghai',
  author: {
    name: '陈默',
    avatar: '/avatar.svg',
    bio: '独立开发者，写代码，也写代码之外的事。在这里记录构建、阅读与一些缓慢的观察。',
    location: '杭州',
    /** 显示在「关于」页的补充信息，可自行增删。 */
    facts: ['独立开发者', '正在做小工具', '每周更新'],
  },
} as const;

/** 首页时间线每页的条数（文章与碎片混排）。 */
export const FEED_PAGE_SIZE = 8;

/** 「文章」页每页展示的文章数。 */
export const POSTS_PAGE_SIZE = 8;

/** 右栏「话题」卡片展示的标签数。 */
export const SIDEBAR_TOPIC_COUNT = 6;

/** 左侧导航。icon 对应 src/components/Icon.astro 里的图标名。 */
export const NAV = [
  { label: UI.nav.home, href: '/', icon: 'home' },
  { label: UI.nav.fragments, href: '/fragments/', icon: 'sparkles' },
  { label: UI.nav.tags, href: '/tags/', icon: 'tag' },
  { label: UI.nav.archive, href: '/archive/', icon: 'archive' },
] as const;

/** 移动端底部导航：补上关于入口。 */
export const MOBILE_NAV = [
  NAV[0],
  NAV[1],
  NAV[2],
  NAV[3],
  { label: UI.nav.about, href: '/about/', icon: 'user' },
] as const;

/** 页面底部的文字链接。 */
export const FOOTER_LINKS = [
  { label: UI.footer.archive, href: '/archive/' },
  { label: UI.footer.tags, href: '/tags/' },
  { label: UI.footer.rss, href: '/rss.xml' },
  { label: UI.footer.about, href: '/about/' },
];
