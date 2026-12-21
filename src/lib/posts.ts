import { getCollection, type CollectionEntry } from 'astro:content';
import { INTL_LOCALE } from '../config';
import { formatDate, formatShortDate } from './dates';

export type Post = CollectionEntry<'posts'>;

let publishedPosts: Promise<Post[]> | undefined;

async function loadPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('posts');
  return posts
    .filter((post) => !post.data.draft || import.meta.env.DEV)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id));
}

/** 已发布文章，按日期从新到旧。开发环境保留草稿方便预览。 */
export async function getPublishedPosts(): Promise<Post[]> {
  // 生产构建缓存一次读取；开发环境每次重新取，内容编辑可以即时预览。
  if (import.meta.env.DEV) return loadPublishedPosts();
  return (publishedPosts ??= loadPublishedPosts());
}

export function postHref(post: Post): string {
  return `/posts/${post.id}/`;
}

export function tagHref(tag: string): string {
  return `/tags/${encodeURIComponent(tag)}/`;
}

export { formatDate, formatShortDate };

/** 粗略估算阅读时长：中日韩字符按 400 字/分钟，其余单词按 220 词/分钟。 */
export function readingTime(post: Post): number {
  const body = post.body ?? post.data.description;
  const cjk = (body.match(/[\u3400-\u9fff]/g) ?? []).length;
  const words = (body.replace(/[\u3400-\u9fff]/g, ' ').match(/[A-Za-z0-9]+/g) ?? []).length;
  return Math.max(1, Math.round(cjk / 400 + words / 220));
}

export type TagStat = { name: string; count: number };

export function getTagStats(posts: Post[]): TagStat[] {
  const counter = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      counter.set(tag, (counter.get(tag) ?? 0) + 1);
    }
  }
  return [...counter.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, INTL_LOCALE));
}

/** 已发布文章用到的全部标签。碎片可以引用这些标签，但标签页本身只以文章生成。 */
export async function getPostTagNames(): Promise<Set<string>> {
  const posts = await getPublishedPosts();
  return new Set(posts.flatMap((post) => post.data.tags));
}
