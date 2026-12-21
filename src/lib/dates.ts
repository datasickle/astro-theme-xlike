import { INTL_LOCALE, SITE } from '../config';

/**
 * Post dates are date-only in frontmatter (parsed as UTC midnight), so they are
 * formatted in UTC to keep the authored day stable. Fragments carry a time and
 * are formatted in the site's configured time zone.
 */
const dateFormatter = new Intl.DateTimeFormat(INTL_LOCALE, {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

const shortDateFormatter = new Intl.DateTimeFormat(INTL_LOCALE, {
  month: 'long',
  day: 'numeric',
  timeZone: 'UTC',
});

export function formatDate(date: Date): string {
  return dateFormatter.format(date);
}

/** 信息流里的短日期：同年只写月日，跨年补上年份。 */
export function formatShortDate(date: Date, now = new Date()): string {
  if (date.getUTCFullYear() === now.getUTCFullYear()) {
    return shortDateFormatter.format(date);
  }
  return dateFormatter.format(date);
}

/** 日期在 UTC 下的年份（文章 date-only frontmatter 使用）。 */
export function postYear(date: Date): number {
  return date.getUTCFullYear();
}

const fragmentTimeFormatter = new Intl.DateTimeFormat(INTL_LOCALE, {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: SITE.timeZone,
});

export function formatFragmentTime(date: Date): string {
  return fragmentTimeFormatter.format(date);
}

const fragmentPostTimeFormatter = new Intl.DateTimeFormat(INTL_LOCALE, {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: SITE.timeZone,
});

const fragmentPostDateFormatter = new Intl.DateTimeFormat(INTL_LOCALE, {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: SITE.timeZone,
});

/** 碎片详情的时间信息：沿用 X 帖子「时间 · 日期」的顺序。 */
export function formatFragmentPostMeta(date: Date): string {
  return `${fragmentPostTimeFormatter.format(date)} · ${fragmentPostDateFormatter.format(date)}`;
}

/** 碎片在站点时区下所属的年份（用于归档与时间线分组）。 */
export function fragmentYear(date: Date): number {
  const year = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    timeZone: SITE.timeZone,
  })
    .formatToParts(date)
    .find((part) => part.type === 'year')?.value;
  return Number(year ?? date.getFullYear());
}
