import { getFeedEntries, type FeedEntry } from './feed';
import { formatFragmentTime, formatShortDate } from './dates';
import { plainText } from './text';

export type SearchKind = FeedEntry['kind'];

export interface SearchIndexItem {
  kind: SearchKind;
  href: string;
  title: string;
  date: string;
  dateTime: string;
  tags: string[];
  excerpt: string;
  text: string;
}

export interface SearchEntry extends SearchIndexItem {
  entry: FeedEntry;
}

/**
 * 搜索页与右侧搜索建议共用同一份索引，保证两处的匹配范围一致。
 * `text` 已经转成小写纯文本，客户端只做包含判断。
 */
export async function getSearchEntries(): Promise<SearchEntry[]> {
  const entries = await getFeedEntries();
  return entries.map((entry) => {
    if (entry.kind === 'post') {
      const { post } = entry;
      const title = plainText(post.data.title);
      const description = plainText(post.data.description ?? '');
      const body = plainText(post.body ?? '');
      const date = formatShortDate(post.data.date);
      const text = plainText(
        [
          title,
          description,
          post.data.tags.join(' '),
          post.data.coverAlt ?? '',
          date,
          post.body ?? '',
        ].join(' '),
      ).toLowerCase();
      return {
        entry,
        kind: entry.kind,
        href: entry.href,
        title,
        date,
        dateTime: entry.date.toISOString(),
        tags: post.data.tags,
        excerpt: [description, body].filter(Boolean).join(' '),
        text,
      };
    }
    const { fragment } = entry;
    const body = plainText(fragment.body ?? '');
    const date = formatFragmentTime(fragment.data.date);
    const tags = fragment.data.tags;
    const text = plainText([fragment.body ?? '', tags.join(' '), date].join(' ')).toLowerCase();
    return {
      entry,
      kind: entry.kind,
      href: entry.href,
      title: '',
      date,
      dateTime: entry.date.toISOString(),
      tags,
      excerpt: body,
      text,
    };
  });
}

/** 去掉内部 `entry` 引用后的轻量索引，供 /search-index.json 使用。 */
export async function getSearchIndex(): Promise<SearchIndexItem[]> {
  const entries = await getSearchEntries();
  return entries.map(({ entry: _entry, ...item }) => item);
}
