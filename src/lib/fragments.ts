import { getCollection, type CollectionEntry } from 'astro:content';
import { INTL_LOCALE } from '../config';
import { formatFragmentPostMeta, formatFragmentTime } from './dates';
import { plainText } from './text';

export type Fragment = CollectionEntry<'fragments'>;

let publishedFragments: Promise<Fragment[]> | undefined;

async function loadPublishedFragments(): Promise<Fragment[]> {
  const fragments = await getCollection('fragments');
  return fragments
    .filter((fragment) => !fragment.data.draft || import.meta.env.DEV)
    .sort(
      (a, b) =>
        b.data.date.getTime() - a.data.date.getTime() || a.id.localeCompare(b.id, INTL_LOCALE),
    );
}

/** 已发布碎片，按时间从新到旧。开发环境保留草稿方便预览。 */
export async function getPublishedFragments(): Promise<Fragment[]> {
  if (import.meta.env.DEV) return loadPublishedFragments();
  return (publishedFragments ??= loadPublishedFragments());
}

export function fragmentHref(fragment: Fragment): string {
  return `/fragments/${fragment.id}/`;
}

export { formatFragmentPostMeta, formatFragmentTime };

/** 把碎片的 Markdown 正文转成右栏摘要用的纯文本。 */
export function fragmentPlainText(fragment: Fragment): string {
  return plainText(fragment.body ?? '');
}

export function fragmentExcerpt(fragment: Fragment, maxLength = 88): string {
  const text = fragmentPlainText(fragment);
  return text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}…` : text;
}
