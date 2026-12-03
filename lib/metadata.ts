import { existsSync } from 'node:fs';
import path from 'node:path';

import type { Metadata } from 'next';

import { SITE_URL, siteConfig } from '@/lib/siteConfig';

/**
 * 共有用の標準画像（OGP 画像）。記事以外の全ページで、X・Facebook・LINE などに URL を貼ったときの
 * サムネイル、検索結果の画像の候補として使われる（記事ページは記事のサムネイル画像）。
 *
 * - 通常は app/ogp.png/route.tsx が自動生成する /ogp.png（事務所名・キャッチフレーズ入り、1200×630px）。
 * - public/og-image.png（または .jpg / .jpeg）を置くと、そちらを優先する（自前でデザインした画像を使いたい場合）。
 *   ※ SNS によっては WebP を表示できないため、PNG / JPEG に限っている。
 *   ※ ファイルの有無はビルド時に判定する（置いたら再デプロイで反映）。
 */
const CUSTOM_OG_IMAGE = ['png', 'jpg', 'jpeg']
  .map((extension) => `og-image.${extension}`)
  .find((fileName) => existsSync(path.join(process.cwd(), 'public', fileName)));

const DEFAULT_OG_IMAGE = CUSTOM_OG_IMAGE
  ? { url: `/${CUSTOM_OG_IMAGE}` }
  : { url: '/ogp.png', width: 1200, height: 630, type: 'image/png', alt: `${siteConfig.name}｜${siteConfig.catchphrase}` };

type PageMetadataInput = {
  /**
   * ページ固有のタイトル（屋号は app/layout.tsx の title.template で自動的に付与される）。
   * ※ トップページ（path: '/'）だけは例外で、この値は使わず「屋号｜キャッチフレーズ」を採用する。
   */
  title: string;
  /** ページ固有の説明文（ページごとに必ず異なる内容にする） */
  description: string;
  /** ルート（例: '/services'）。末尾スラッシュは付けない（next.config.ts の trailingSlash: false と統一） */
  path: string;
  /**
   * タイトルの末尾に「｜屋号」を付けるか（既定：付ける）。
   * ブログ記事では false にする。記事タイトルは長く、中に「｜」を含むものも多いため、
   * 屋号まで付けると Google が「｜」で区切られた一部分だけを検索結果のタイトルに選ぶことがある
   * （実例：「【最新版】…すべて公開！｜採用の具体的な手段を教えます（随時更新）｜屋号」が
   *  「採用の具体的な手段を教えます」と表示された）。屋号は検索結果にサイト名として別に表示される。
   */
  withSiteName?: boolean;
};

/**
 * 各ページの metadata を生成する。
 * canonical / OGP の URL は SITE_URL から組み立てるため、ドメイン変更時は siteConfig の
 * SITE_URL を書き換えるだけでよい。
 */
export function buildPageMetadata({
  title,
  description,
  path,
  withSiteName = true,
}: PageMetadataInput): Metadata {
  const url = `${SITE_URL}${path === '/' ? '' : path}`;
  const isHome = path === '/';
  // openGraph.title には title.template が適用されないため、ここで完全な形にする。
  const fullTitle = isHome
    ? `${siteConfig.name}｜${siteConfig.catchphrase}`
    : withSiteName
      ? `${title}｜${siteConfig.name}`
      : title;

  return {
    // トップページ（「屋号｜キャッチフレーズ」）と屋号を付けないページは、title.template を適用せず完全な形で使う。
    title: isHome || !withSiteName ? { absolute: fullTitle } : title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: fullTitle,
      description,
      type: 'website',
      url,
      siteName: siteConfig.name,
      locale: 'ja_JP',
      // 記事ページは app/blog/[id]/page.tsx でサムネイル画像に差し替える
      images: [DEFAULT_OG_IMAGE],
    },
    // X（旧 Twitter）で大きい画像付きのカードにする。タイトル・説明・画像は openGraph の値が自動で使われる
    twitter: {
      card: 'summary_large_image',
    },
  };
}
