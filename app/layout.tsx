import type { Metadata } from 'next';
import { Noto_Sans_JP, Noto_Serif_JP } from 'next/font/google';

import AnalyticsProvider from '@/components/analytics/AnalyticsProvider';
import GoogleTagManager, { GoogleTagManagerNoScript } from '@/components/analytics/GoogleTagManager';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { SITE_URL, siteConfig } from '@/lib/siteConfig';

import './globals.css';

/**
 * サイトの書体（tailwind.config.ts の fontFamily で使い分ける）。
 *
 * - 本文・メニュー・ボタン：Noto Sans JP（ゴシック体）
 * - 見出し・キャッチフレーズ・ロゴ横の事務所名：Noto Serif JP（明朝体）
 *   士業としての信頼感を出すため、2026-11 にユーザーの選択で見出しを明朝体にした。
 *
 * どちらも可変フォントのため weight は指定せず、太字（font-bold 等）は同じフォントファイルの太さで表現される。
 * 日本語の文字は Google Fonts 側で細かく分割されており、ページで使われている文字の分だけ読み込まれる。
 * display: 'swap' で、フォント待ちによる文字の非表示（FOIT）を避ける。
 */
const notoSansJp = Noto_Sans_JP({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-noto-sans-jp',
});

const notoSerifJp = Noto_Serif_JP({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-noto-serif-jp',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    // 各ページは title に「事業内容」のようなページ名だけを指定すればよい
    default: `${siteConfig.name}｜${siteConfig.catchphrase}`,
    template: `%s｜${siteConfig.name}`,
  },
  description: siteConfig.description,
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${notoSansJp.variable} ${notoSerifJp.variable}`}>
      <head>
        {/* microCMS の画像配信ドメインへの接続を先に確立し、記事サムネイルの表示を早める */}
        <link rel="preconnect" href="https://images.microcms-assets.io" crossOrigin="" />
        <link rel="dns-prefetch" href="https://images.microcms-assets.io" />
      </head>
      <body className="flex min-h-screen flex-col bg-brand-bg font-sans text-brand-ink antialiased">
        {/* 計測タグ（Google Tag Manager）。GA4 への送信は GTM 側で設定する。本番ビルドのみ読み込む。 */}
        <GoogleTagManagerNoScript />
        <GoogleTagManager />

        {/* サイト全体の計測基盤。配下では useAnalytics().trackEvent() が使える。 */}
        <AnalyticsProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-brand-navy focus:px-4 focus:py-2 focus:text-sm focus:text-white"
          >
            本文へスキップ
          </a>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </AnalyticsProvider>
      </body>
    </html>
  );
}
