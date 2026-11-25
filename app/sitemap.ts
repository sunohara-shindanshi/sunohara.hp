import type { MetadataRoute } from 'next';

import { buildBlogPostHref } from '@/lib/blogUrl';
import { fetchBlogSitemapEntries } from '@/lib/microcms';
import { SERVICES, buildServiceHref } from '@/lib/services';
import { NAV_ITEMS, SITE_URL } from '@/lib/siteConfig';
import type { BlogSitemapEntry } from '@/types/blog';

/**
 * /sitemap.xml を生成する（Next.js のファイル規約）。
 *
 * 固定ページは NAV_ITEMS（= ヘッダーメニューの全ページ）から、事業ごとの詳細ページは lib/services.ts から、
 * 記事 URL は microCMS から生成する。
 * 末尾スラッシュは next.config.ts の trailingSlash: false に合わせて付けない。
 *
 * lastmod（lastModified）は「正確な日付が分かるページ」にだけ付ける。
 * Google は lastmod が一貫して正確な場合にだけ利用し、不正確だと無視するため
 * （以前は固定ページにビルド日時を入れていたが、内容が変わっていなくても毎回更新扱いになっていた）。
 * - 記事：microCMS の更新日時（revisedAt）
 * - トップ・ブログ一覧：最新記事の更新日時（どちらも新着記事を表示しているため、記事の更新で内容が変わる）
 * - それ以外の固定ページ・事業内容の詳細：正確な更新日が分からないため付けない
 * changefreq / priority は Google が無視すると明言しているため出力しない。
 */

/** 最新記事の更新日時（記事が取得できなければ undefined） */
function latestArticleDate(entries: BlogSitemapEntry[]): Date | undefined {
  const times = entries
    .map((entry) => (entry.lastModified ? Date.parse(entry.lastModified) : Number.NaN))
    .filter((time) => Number.isFinite(time));
  return times.length > 0 ? new Date(Math.max(...times)) : undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // microCMS に到達できない場合でも sitemap 自体は生成できるようにする
  let entries: BlogSitemapEntry[] = [];
  try {
    entries = await fetchBlogSitemapEntries();
  } catch (error) {
    console.error('[sitemap] 記事一覧の取得に失敗しました', error);
  }
  const latest = latestArticleDate(entries);

  const staticPages: MetadataRoute.Sitemap = NAV_ITEMS.map((item) => ({
    url: `${SITE_URL}${item.href === '/' ? '' : item.href}`,
    ...((item.href === '/' || item.href === '/blog') && latest ? { lastModified: latest } : {}),
  }));

  // 事業ごとの詳細ページ（/services/{id}）。一覧は lib/services.ts で固定
  const servicePages: MetadataRoute.Sitemap = SERVICES.map((service) => ({
    url: `${SITE_URL}${buildServiceHref(service.id)}`,
  }));

  const articlePages: MetadataRoute.Sitemap = entries.map((entry) => ({
    url: `${SITE_URL}${buildBlogPostHref(entry.id)}`,
    ...(entry.lastModified ? { lastModified: new Date(entry.lastModified) } : {}),
  }));

  return [...staticPages, ...servicePages, ...articlePages];
}
