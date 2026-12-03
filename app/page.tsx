import Link from 'next/link';

import BlogCard from '@/components/BlogCard';
import BrandMotif from '@/components/BrandMotif';
import Container from '@/components/Container';
import CtaSection from '@/components/CtaSection';
import JsonLd from '@/components/JsonLd';
import PrimaryCta from '@/components/PrimaryCta';
import SectionHeading from '@/components/SectionHeading';
import ServiceListItem from '@/components/ServiceListItem';
import Strengths from '@/components/Strengths';
import { analyticsAttributes } from '@/lib/analytics/attributes';
import { CTA_LOCATIONS, CTA_NAMES } from '@/lib/analytics/ctaNames';
import { buildPageMetadata } from '@/lib/metadata';
import { fetchLinkedPosts } from '@/lib/microcms';
import { SERVICES, buildServiceHref } from '@/lib/services';
import { SITE_URL, siteConfig, telHref } from '@/lib/siteConfig';
import { ORGANIZATION_ID, buildWebSiteJsonLd } from '@/lib/structuredData';
import type { BlogListItem } from '@/types/blog';

/**
 * トップページの説明文。
 *
 * 屋号・代表者名を先頭付近に置いている。氏名（「春原功貴」「すのはら」）で検索されたとき、
 * この説明文がクエリに答えていないと、Google はページ本文から別のテキストを拾って
 * 検索スニペットを作ってしまうため（実際に「最近のブログ」の記事抜粋が使われていた）。
 * あわせて、一覧カードの抜粋には data-nosnippet を付けてスニペット候補から外している
 * （components/BlogCard.tsx）。
 * ※ スマートフォンでは 50 文字程度で切られるため、重要な情報ほど前に置くこと。
 * ※ 代表者名は姓名の間の空白を詰める。検索されるのは「春原功貴」（空白なし）のため、
 *   表示用の表記（春原 功貴）のままだと検索語と文字列が一致しない。
 */
const REPRESENTATIVE_NAME_FOR_SEARCH = siteConfig.representative.name.replace(/\s+/g, '');

export const metadata = buildPageMetadata({
  title: 'ホーム',
  description: `代表：${REPRESENTATIVE_NAME_FOR_SEARCH}（中小企業診断士）。財務・資金、組織・人事、営業・マーケティング、IT・システムの経営相談を、現場に入って形にします。掲げているのは「${siteConfig.catchphrase}」。`,
  path: '/',
});

/**
 * 構造化データ（ProfessionalService）。
 * 表記は lib/siteConfig.ts / lib/services.ts と同一のものを参照し、直書きしない。
 * ※ schema.org に実在するプロパティのみを使用している（slogan / address / telephone / hasOfferCatalog）。
 */
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  // 記事・代表者の構造化データから同じ事務所として参照するための識別子（lib/structuredData.ts）
  '@id': ORGANIZATION_ID,
  name: siteConfig.name,
  slogan: siteConfig.catchphrase,
  description: siteConfig.description,
  url: SITE_URL,
  // 電話番号を掲載していない間は telephone プロパティごと出さない（事実と異なる情報を残さないため）
  ...(siteConfig.tel ? { telephone: siteConfig.tel } : {}),
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'JP',
    addressRegion: siteConfig.address.region,
    addressLocality: siteConfig.address.locality,
    streetAddress: siteConfig.address.street,
  },
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: '事業内容',
    itemListElement: SERVICES.map((service) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: service.title,
        description: service.description,
        url: `${SITE_URL}${buildServiceHref(service.id)}`,
      },
    })),
  },
};

const APPROACHES = [
  {
    title: '現場に足を運ぶ',
    body: 'お話だけではわからないことはとても多いです。そのため、問題が発生している実際の現場の状況を把握します。また、従業員からのヒアリングも行います。',
  },
  {
    title: '問題を整理する',
    body: '経営陣からの問題提起と現場の状況を照らし合わせて、どこに問題があり、何を解決すべきかを整理します。',
  },
  {
    title: '実行する',
    body: '社内の人的・資金的リソースを踏まえたうえで、私が先頭に立って実行します。実行結果を振り返り、様々な角度からアプローチを繰り返します。',
  },
];

/** トップページに載せる最近のブログの件数 */
const RECENT_POSTS_LIMIT = 3;

/**
 * 最近のブログを取得する。
 * microCMS が未設定・障害中でもトップページ自体は表示できるよう、失敗時は空配列を返す
 * （セクションごと非表示になる）。
 */
async function getRecentPosts(): Promise<BlogListItem[]> {
  try {
    return await fetchLinkedPosts({ limit: RECENT_POSTS_LIMIT });
  } catch (error) {
    console.error('[home] 最近のブログの取得に失敗しました', error);
    return [];
  }
}

export default async function HomePage() {
  const recentPosts = await getRecentPosts();

  return (
    <>
      <JsonLd data={jsonLd} />
      {/* 検索結果に表示されるサイト名の指定（トップページにだけ置く） */}
      <JsonLd data={buildWebSiteJsonLd()} />

      {/* ヒーロー：屋号とキャッチフレーズを最も目立つ位置に置く */}
      <section className="relative overflow-hidden bg-sky text-brand-ink">
        {/*
          陽ざしの光（装飾）は 1 つだけにしている。ぼかした円を何層も重ねる作り方は
          「AI が作るヒーロー」の典型的な見た目になりやすいため、サイト内でここ 1 箇所に絞った
          （下層ページの見出し帯 components/PageHeader.tsx には置いていない）。
        */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-sun/35 blur-3xl sm:h-80 sm:w-80"
        />
        <BrandMotif
          variant="hero"
          className="pointer-events-none absolute inset-0 h-full w-full text-brand-accent opacity-15"
        />
        <Container className="relative py-16 sm:py-24 lg:py-32">
          <div className="max-w-3xl">
            <p className="font-display text-base tracking-jp text-brand-accent sm:text-lg">
              {siteConfig.name}
            </p>
            {/* キャッチフレーズは信頼感を出すため、丸ゴシックではなく明朝体（font-mincho）で表示する */}
            <h1 className="mt-4 font-mincho text-[2.75rem] font-extrabold leading-tight tracking-jp text-brand-navy sm:text-6xl lg:text-7xl">
              {siteConfig.catchphrase}
            </h1>
            <p className="mt-7 max-w-2xl text-sm leading-loose text-brand-ink sm:text-base">
営業、財務、人事、IT———<br />すべの領域を「実行レベル」で提供し、中小企業の課題を解決します。
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <PrimaryCta
                href="/contact"
                ctaName={CTA_NAMES.HERO_CONTACT}
                ctaLocation={CTA_LOCATIONS.HERO}
              >
                まずは現状を相談する
              </PrimaryCta>
              <Link
                href="/services"
                className="inline-flex justify-center rounded-full border border-brand-navy bg-white/70 px-7 py-4 text-sm font-medium text-brand-navy transition-colors hover:bg-brand-navy hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
              >
                事業内容を見る
              </Link>
            </div>
            {/* 電話番号を掲載している場合のみ電話導線を出し、
                非掲載のときは事実として確認済みの訴求（オンライン相談）に差し替える */}
            {telHref ? (
              <p className="mt-6 text-sm text-brand-ink">
                お電話でのご相談：
                <a
                  href={telHref}
                  {...analyticsAttributes('cta_click', {
                    cta_name: CTA_NAMES.HERO_TEL,
                    cta_location: CTA_LOCATIONS.HERO,
                    link_url: telHref,
                  })}
                  className="rounded font-medium text-brand-navy underline underline-offset-4 hover:text-brand-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy"
                >
                  {siteConfig.tel}
                </a>
              </p>
            ) : siteConfig.consultation.online ? (
              <p className="mt-6 text-sm text-brand-ink">
                ご相談はフォームから承っています。オンライン相談にも対応しています。
              </p>
            ) : null}
          </div>
        </Container>
      </section>

      {/* 当社の特徴（ファーストビューのすぐ下）。
          以降は 白（特徴）→ 水色（ブログ）→ 白（事業内容）→ 水色（進め方）の縞模様。 */}
      <section className="bg-brand-surface py-16 sm:py-24">
        <Container>
          <Strengths />
        </Container>
      </section>

      {/* 最近のブログ。水色地にして、前後の白いセクションと縞模様を作る。 */}
      {recentPosts.length > 0 ? (
        <section className="border-t border-brand-line bg-brand-bg py-14 sm:py-20">
          <Container>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <SectionHeading label="Blog">最近のブログ</SectionHeading>
              <Link
                href="/blog"
                className="inline-flex shrink-0 justify-center rounded-full border border-brand-navy px-6 py-3 text-sm font-medium text-brand-navy transition-colors hover:bg-brand-navy hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
              >
                もっと見る
              </Link>
            </div>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recentPosts.map((post) => (
                <li key={post.id}>
                  {/* list_name でトップページ経由の記事クリックを区別する */}
                  <BlogCard post={post} listName="home_recent" />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {/* 事業内容。白地にして、前後の水色のセクションと縞模様を作る */}
      <section className="border-t border-brand-line bg-brand-surface py-16 sm:py-24">
        <Container>
          <SectionHeading label="Services">事業内容</SectionHeading>
          {/*
            文を短くしている。「いまの経営状況に合わせて必要な支援を組み合わせます」のように長いと、
            PC幅（max-w-2xl）でちょうど「組み合わせます」の途中で折り返され、不自然に見えるため。
          */}
          <p className="mt-6 max-w-2xl text-sm leading-loose text-brand-ink sm:text-base">
            お金・人・売上・仕組みの4領域から、必要な支援を組み合わせてご提供します。
          </p>
          <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((service, index) => (
              <ServiceListItem key={service.id} service={service} index={index} />
            ))}
          </div>
          <div className="mt-10">
            <Link
              href="/services"
              className="inline-flex rounded-full border border-brand-navy px-6 py-3 text-sm font-medium text-brand-navy transition-colors hover:bg-brand-navy hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              事業内容の詳細
            </Link>
          </div>
        </Container>
      </section>

      {/* 支援の進め方。水色地 */}
      <section className="border-y border-brand-line bg-brand-bg py-16 sm:py-24">
        <Container>
          <SectionHeading label="Approach">
            「{siteConfig.catchphrase}」の進め方
          </SectionHeading>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {APPROACHES.map((approach, index) => (
              <div key={approach.title} className="border-t border-brand-accentsoft pt-6">
                <p className="font-display text-sm text-brand-accent">
                  Step {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-3 font-display text-lg font-bold tracking-jp text-brand-navy">
                  {approach.title}
                </h3>
                <p className="mt-3 text-sm leading-loose text-brand-ink">{approach.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-sm text-brand-muted">
            事務所の基本情報と代表者の考え方は
            <Link
              href="/about"
              className="mx-1 rounded font-medium text-brand-accent underline underline-offset-4 hover:text-brand-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              基本情報
            </Link>
            ページ、日々の支援で気づいたことは
            <Link
              href="/blog"
              className="mx-1 rounded font-medium text-brand-accent underline underline-offset-4 hover:text-brand-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
            >
              ブログ
            </Link>
            でご紹介しています。
          </p>
        </Container>
      </section>

      {/* お問い合わせ導線（コンテンツを読み終えた後の CTA） */}
      <CtaSection
        heading="まずは今の状況を教えてください"
        lead="「何から手をつければいいのか分からない」という段階でも大丈夫です。財務・人・売上・仕組み、どこから話しても構いません。お話を聞きながら一緒に整理していきます。"
        buttonLabel="現状を相談する"
      />
    </>
  );
}
