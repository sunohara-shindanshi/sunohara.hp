import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import ArticleAnalytics from '@/components/analytics/ArticleAnalytics';
import ArticleKeyPoints from '@/components/ArticleKeyPoints';
import BrandMotif from '@/components/BrandMotif';
import Container from '@/components/Container';
import CtaSection from '@/components/CtaSection';
import JsonLd from '@/components/JsonLd';
import PostLinkList from '@/components/PostLinkList';
import RichText from '@/components/RichText';
import TableOfContents from '@/components/TableOfContents';
import TagList from '@/components/TagList';
import { buildArticleAnalyticsParams } from '@/lib/analytics/article';
import { analyticsAttributes } from '@/lib/analytics/attributes';
import { CTA_LOCATIONS, CTA_NAMES } from '@/lib/analytics/ctaNames';
import { buildBlogHref, buildBlogPostHref } from '@/lib/blogUrl';
import { formatJapaneseDate } from '@/lib/formatDate';
import { buildPageMetadata } from '@/lib/metadata';
import { fetchBlogPost, fetchBlogSitemapEntries, fetchLinkedPosts } from '@/lib/microcms';
import { prepareArticleBody } from '@/lib/richText';
import { SITE_URL, siteConfig, telHref } from '@/lib/siteConfig';
import { buildArticleAuthor, organizationReference } from '@/lib/structuredData';

type BlogDetailProps = {
  params: Promise<{ id: string }>;
};

/** 関連記事・最近の投稿の表示件数 */
const RELATED_POSTS_LIMIT = 4;
const RECENT_POSTS_LIMIT = 5;

/**
 * 公開済み記事を事前生成する。
 * 一覧に無い新しい記事も表示できるよう、動的なパラメータは既定どおり許可する（dynamicParams）。
 * ビルド時に microCMS へ到達できない場合は空配列を返し、ビルドを失敗させない。
 */
export async function generateStaticParams() {
  try {
    const entries = await fetchBlogSitemapEntries();
    return entries.map((entry) => ({ id: entry.id }));
  } catch {
    return [];
  }
}

/** SNS 共有用の画像の最大幅（X・Facebook の推奨 1200px） */
const SHARE_IMAGE_MAX_WIDTH = 1200;

/**
 * 記事のサムネイルを、SNS 共有用の画像（og:image）にする。
 * microCMS の原寸の PNG は数 MB になることがあり、X（5MB まで）などで表示されない恐れがあるため、
 * microCMS の画像変換で幅 1200px 以内の JPEG にして軽くする（比率はそのまま）。
 */
function buildShareImage(thumbnail: { url: string; width?: number; height?: number }, alt: string) {
  const { url, width, height } = thumbnail;
  const shareWidth = width ? Math.min(width, SHARE_IMAGE_MAX_WIDTH) : SHARE_IMAGE_MAX_WIDTH;
  const shareHeight = width && height ? Math.round((height * shareWidth) / width) : undefined;
  const shareUrl = new URL(url);
  shareUrl.searchParams.set('w', String(shareWidth));
  shareUrl.searchParams.set('fm', 'jpg');
  shareUrl.searchParams.set('q', '85');
  return {
    url: shareUrl.href,
    width: shareWidth,
    ...(shareHeight ? { height: shareHeight } : {}),
    type: 'image/jpeg',
    alt,
  };
}

export async function generateMetadata({ params }: BlogDetailProps): Promise<Metadata> {
  const { id } = await params;
  const post = await fetchBlogPost(id);

  if (!post) {
    return { title: '記事が見つかりません', robots: { index: false, follow: false } };
  }

  const metadata = buildPageMetadata({
    title: post.title,
    // description は excerpt を使う（改行はメタタグ向けに空白へ正規化。未入力ならサイト共通の説明文）
    description: post.excerpt.replace(/\s+/g, ' ').trim() || siteConfig.description,
    path: buildBlogPostHref(post.id),
    // 記事ページのタイトルは microCMS のタイトルだけにする（「｜屋号」を付けない理由は lib/metadata.ts）
    withSiteName: false,
  });

  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: 'article',
      publishedTime: post.publishedAt,
      // サムネイルが無い記事は、サイト共通の画像（lib/metadata.ts）のまま
      ...(post.thumbnail ? { images: [buildShareImage(post.thumbnail, post.title)] } : {}),
    },
  };
}

export default async function BlogDetailPage({ params }: BlogDetailProps) {
  const { id } = await params;
  const post = await fetchBlogPost(id);

  if (!post) {
    notFound();
  }

  const primaryCategory = post.categories[0];
  const publishedDate = post.publishedAt ? formatJapaneseDate(post.publishedAt) : null;
  // 公開日と違う日に更新されていれば、更新日も表示する（構造化データの dateModified と見た目を一致させる）
  const updatedDate = post.updatedAt ? formatJapaneseDate(post.updatedAt) : null;
  const showUpdatedDate = Boolean(updatedDate && updatedDate !== publishedDate);
  // 本文をサニタイズし、埋め込みリンクをカードに差し替え、見出しに目次用の id を振ったうえで目次データを取り出す
  const { html: bodyHtml, toc } = await prepareArticleBody(post.body);

  // 内部リンク：同じカテゴリの記事（関連記事）と、新着記事（最近の投稿）
  const [relatedPosts, recentPosts] = await Promise.all([
    primaryCategory
      ? fetchLinkedPosts({
          categoryId: primaryCategory.id,
          excludeId: post.id,
          limit: RELATED_POSTS_LIMIT,
        })
      : Promise.resolve([]),
    fetchLinkedPosts({ excludeId: post.id, limit: RECENT_POSTS_LIMIT }),
  ]);

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'ホーム', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'ブログ', item: `${SITE_URL}/blog` },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: `${SITE_URL}${buildBlogPostHref(post.id)}`,
      },
    ],
  };

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt || undefined,
    datePublished: post.publishedAt,
    mainEntityOfPage: `${SITE_URL}${buildBlogPostHref(post.id)}`,
    ...(post.thumbnail ? { image: post.thumbnail.url } : {}),
    // 更新日（microCMS の revisedAt）。Google は記事の鮮度の判断に使う
    ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
    ...(post.categories.length > 0
      ? { articleSection: post.categories.map((category) => category.name) }
      : {}),
    // 執筆者は「人」として出し、基本情報ページの代表者プロフィールに結び付ける（lib/structuredData.ts）
    author: buildArticleAuthor(post.author),
    publisher: organizationReference,
  };

  return (
    <>
      {/*
        記事の計測コンテキスト（画面には何も出ない）。
        これを置くだけで、このページの全イベントに article_id / article_title /
        article_category / article_tags / publish_date / updated_date / author が付く。
        記事が増えても修正は不要。
      */}
      <ArticleAnalytics params={buildArticleAnalyticsParams(post)} />

      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={articleJsonLd} />

      {/* 記事見出し。ぼかした円の装飾は置かない（components/PageHeader.tsx と同じ方針） */}
      <section className="relative overflow-hidden bg-sky text-brand-ink">
        <BrandMotif
          variant="hero"
          className="pointer-events-none absolute inset-0 h-full w-full text-brand-accent opacity-10"
        />
        <Container className="relative py-12 sm:py-16">
          {/* パンくず（内部リンク） */}
          <nav aria-label="パンくずリスト">
            <ol className="flex flex-wrap items-center gap-2 text-xs text-brand-ink">
              <li>
                <Link
                  href="/"
                  className="rounded text-brand-navy underline underline-offset-4 hover:text-brand-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
                >
                  ホーム
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href="/blog"
                  className="rounded text-brand-navy underline underline-offset-4 hover:text-brand-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
                >
                  ブログ
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="max-w-full truncate font-medium text-brand-navy">
                {post.title}
              </li>
            </ol>
          </nav>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
            {post.categories.map((category) => (
              <Link
                key={category.id}
                href={buildBlogHref({ categorySlug: category.slug })}
                className="rounded-full border border-brand-accent bg-white/70 px-3 py-1 font-medium text-brand-accent transition-colors hover:bg-brand-accent hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
              >
                {category.name}
              </Link>
            ))}
            {publishedDate ? (
              <time dateTime={post.publishedAt} className="text-brand-ink">
                {publishedDate}
              </time>
            ) : null}
            {showUpdatedDate ? (
              <span className="text-brand-ink">
                （更新日：<time dateTime={post.updatedAt}>{updatedDate}</time>）
              </span>
            ) : null}
          </div>

          <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-tight tracking-jp text-brand-navy sm:text-4xl">
            {post.title}
          </h1>

          {/* ファーストビューの相談導線。
              電話番号を掲載している間は電話、非掲載のときはお問い合わせフォームへ誘導する。 */}
          <p className="mt-5 text-sm text-brand-ink">
            経営のご相談：
            {telHref ? (
              <a
                href={telHref}
                {...analyticsAttributes('cta_click', {
                  cta_name: CTA_NAMES.ARTICLE_HEADER_TEL,
                  cta_location: CTA_LOCATIONS.ARTICLE,
                  link_url: telHref,
                })}
                className="ml-1 rounded font-bold text-brand-navy underline underline-offset-4 hover:text-brand-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
              >
                {siteConfig.tel}
              </a>
            ) : (
              <Link
                href="/contact"
                {...analyticsAttributes('cta_click', {
                  cta_name: CTA_NAMES.ARTICLE_HEADER_CONTACT,
                  cta_location: CTA_LOCATIONS.ARTICLE,
                  link_url: '/contact',
                })}
                className="ml-1 rounded font-bold text-brand-navy underline underline-offset-4 hover:text-brand-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
              >
                お問い合わせフォームへ
              </Link>
            )}
          </p>
        </Container>
      </section>

      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
            {/* 本文 */}
            <article>
              {post.thumbnail ? (
                <div className="relative mb-8 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-brand-bg">
                  <Image
                    src={post.thumbnail.url}
                    alt={post.thumbnailAlt}
                    fill
                    sizes="(min-width: 1024px) 66vw, 100vw"
                    className="object-cover"
                    priority
                  />
                </div>
              ) : null}

              {post.excerpt ? (
                <p className="mb-8 rounded-2xl border-l-2 border-brand-accent bg-brand-surface p-5 text-sm leading-loose text-brand-ink">
                  {post.excerpt}
                </p>
              ) : null}

              {/* この記事でわかること（チェック付き箇条書き） */}
              <ArticleKeyPoints items={post.keyPoints} />

              {/* 目次（本文の見出しから自動生成。開閉式で、クリックすると該当の見出しへ移動する） */}
              <TableOfContents items={toc} />

              {/* 本文が書かれる領域は、青い背景と区別するため白いパネルにする */}
              <div className="rounded-2xl border border-brand-line bg-brand-surface p-6 shadow-panel sm:p-8 lg:p-10">
                <RichText sanitizedHtml={bodyHtml} />
              </div>

              {/* タグ（microCMS に tags フィールドを作ると表示される。未設定なら何も出ない） */}
              <div className="mt-8">
                <TagList tags={post.tags} />
              </div>

              <div className="mt-12 border-t border-brand-line pt-8">
                <Link
                  href="/blog"
                  className="inline-flex rounded font-medium text-brand-accent underline underline-offset-4 hover:text-brand-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  ← 記事一覧へ戻る
                </Link>
              </div>
            </article>

            {/* 内部リンク（おすすめ・関連記事・最近の投稿）。スクロール追従はさせず、末尾まで表示する */}
            <aside className="space-y-6">
              {/* microCMS で手動選択したおすすめの記事（articles）。未選択なら非表示 */}
              <PostLinkList
                heading="おすすめの記事"
                posts={post.recommendedPosts}
                listName="recommended"
                fromArticleId={post.id}
              />
              <PostLinkList
                heading={primaryCategory ? `${primaryCategory.name}の関連記事` : '関連記事'}
                posts={relatedPosts}
                emptyMessage="同じカテゴリの記事は現在ありません。"
                listName="related"
                fromArticleId={post.id}
              />
              <PostLinkList
                heading="最近の投稿"
                posts={recentPosts}
                listName="recent"
                fromArticleId={post.id}
              />
              <div className="rounded-2xl border border-brand-line bg-brand-surface p-6 shadow-panel">
                <h2 className="font-display text-lg font-bold tracking-jp text-brand-navy">
                  事業内容
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-brand-ink">
                  記事の内容に関するご相談も承っています。
                </p>
                <Link
                  href="/services"
                  {...analyticsAttributes('cta_click', {
                    cta_name: CTA_NAMES.ARTICLE_SIDEBAR_SERVICES,
                    cta_location: CTA_LOCATIONS.ARTICLE,
                    link_url: '/services',
                  })}
                  className="mt-4 inline-flex rounded-full border border-brand-navy px-5 py-2.5 text-sm font-medium text-brand-navy transition-colors hover:bg-brand-navy hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
                >
                  支援内容を見る
                </Link>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      {/* 記事を読み終えた流れでの CTA */}
      <CtaSection
        heading="この記事の内容について、相談してみませんか"
        lead="記事で触れたテーマも、御社の状況に当てはめると答えは変わります。現状を伺い、具体的な進め方を一緒に考えます。"
        buttonLabel="この記事について相談する"
      />
    </>
  );
}
