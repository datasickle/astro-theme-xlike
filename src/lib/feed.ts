import { getPublishedFragments, fragmentHref, type Fragment } from './fragments';
import { getPublishedPosts, postHref, type Post } from './posts';

export type FeedEntry =
  | { kind: 'post'; id: string; date: Date; href: string; post: Post }
  | { kind: 'fragment'; id: string; date: Date; href: string; fragment: Fragment };

/** 文章与碎片混排成一条时间线，按时间从新到旧。 */
export async function getFeedEntries(): Promise<FeedEntry[]> {
  const [posts, fragments] = await Promise.all([getPublishedPosts(), getPublishedFragments()]);
  const entries: FeedEntry[] = [
    ...posts.map(
      (post): FeedEntry => ({
        kind: 'post',
        id: post.id,
        date: post.data.date,
        href: postHref(post),
        post,
      }),
    ),
    ...fragments.map(
      (fragment): FeedEntry => ({
        kind: 'fragment',
        id: fragment.id,
        date: fragment.data.date,
        href: fragmentHref(fragment),
        fragment,
      }),
    ),
  ];
  return entries.sort(
    (a, b) =>
      b.date.getTime() - a.date.getTime() ||
      a.kind.localeCompare(b.kind) ||
      a.id.localeCompare(b.id),
  );
}

export type Page<T> = {
  items: T[];
  page: number;
  totalPages: number;
  total: number;
  start: number;
  end: number;
};

/** 1-based 分页；空集合也返回第 1 页，避免页码出现 0。 */
export function paginate<T>(items: T[], page: number, perPage: number): Page<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const current = Math.min(Math.max(1, Math.trunc(page)), totalPages);
  const start = (current - 1) * perPage;
  const end = Math.min(start + perPage, total);
  return { items: items.slice(start, end), page: current, totalPages, total, start, end };
}
