import { SITE_URL, SOCIAL_LINKS, siteConfig } from '@/lib/siteConfig';

/**
 * 構造化データ（JSON-LD）で共通に使う「事務所」「代表者」「サイト」の定義。
 *
 * ページをまたいで同じものを指すよう、@id（その実体を表す URL）を固定している。
 * 例）記事の author は @id で「基本情報ページの代表者」を指し、Google に同一人物だと伝わる。
 * 方針は Google 検索セントラルの記事・サイト名・組織の構造化データのガイドに合わせている
 * （2026-11 時点。README「SEO」参照）。
 */

/** 事務所（ProfessionalService）。トップページで本体を出力し、他のページからは @id で参照する */
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** サイト（WebSite）。Google の「サイト名」の判定に使われる。トップページにだけ出力する */
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** 代表者（Person）。基本情報ページで本体を出力し、記事の author から参照する */
export const REPRESENTATIVE_ID = `${SITE_URL}/about#representative`;

/** 代表者のプロフィールがあるページ（記事の author.url に使う） */
export const REPRESENTATIVE_PROFILE_URL = `${SITE_URL}/about`;

/** 公開済みの SNS の URL（未設定のものは含めない） */
function publishedSocialUrls(): string[] {
  return SOCIAL_LINKS.flatMap((link) => (link.url ? [link.url] : []));
}

/** サイト内の画像パス（日本語ファイル名を含む）を、構造化データ用の絶対 URL にする */
function toAbsoluteImageUrl(imagePath: string): string {
  return new URL(encodeURI(imagePath), SITE_URL).href;
}

/** 記事の author などから参照するときの、事務所の最小限の情報 */
export const organizationReference = {
  '@type': 'ProfessionalService',
  '@id': ORGANIZATION_ID,
  name: siteConfig.name,
  url: SITE_URL,
} as const;

/**
 * サイト名の指定（WebSite）。
 * ブログ記事の <title> から屋号を外したため（lib/metadata.ts）、検索結果に出るサイト名は
 * この構造化データで明示する。Google は name と url を必須、トップページだけに置くよう求めている。
 */
export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: siteConfig.name,
    url: `${SITE_URL}/`,
    inLanguage: 'ja',
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/**
 * 代表者（Person）。基本情報ページに出力する。
 * name には氏名だけを入れ、肩書きは jobTitle に分ける（Google の記事の構造化データのガイドに従う）。
 */
export function buildRepresentativeJsonLd() {
  const { representative } = siteConfig;
  const sameAs = publishedSocialUrls();

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': REPRESENTATIVE_ID,
    name: representative.name,
    jobTitle: representative.title,
    url: REPRESENTATIVE_PROFILE_URL,
    ...(representative.image ? { image: toAbsoluteImageUrl(representative.image) } : {}),
    worksFor: organizationReference,
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

/** 名前の比較用（全角・半角スペースの有無の違いを無視する） */
function normalizeName(name: string): string {
  return name.replace(/[\s　]+/g, '');
}

/**
 * 記事の author。
 * microCMS の執筆者（author）が未入力か代表者と同じなら、基本情報ページの代表者を指す。
 * 別の人が書いた記事なら、その名前だけを Person として出す（代表者のプロフィールに結び付けない）。
 */
export function buildArticleAuthor(authorName: string | undefined) {
  const { representative } = siteConfig;
  if (!authorName || normalizeName(authorName) === normalizeName(representative.name)) {
    return {
      '@type': 'Person',
      '@id': REPRESENTATIVE_ID,
      name: representative.name,
      url: REPRESENTATIVE_PROFILE_URL,
    };
  }
  return { '@type': 'Person', name: authorName };
}
