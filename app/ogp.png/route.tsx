import { ImageResponse } from 'next/og';

import { SITE_URL, siteConfig } from '@/lib/siteConfig';

/**
 * 共有用の標準画像（OGP 画像）を /ogp.png として自動生成する。
 *
 * X・Facebook・LINE などにページの URL を貼ったとき、記事以外のページではこの画像がサムネイルとして表示される
 * （記事ページは microCMS のサムネイル画像を使う。lib/metadata.ts / app/blog/[id]/page.tsx）。
 * 事務所名・キャッチフレーズは lib/siteConfig.ts から取るため、変わっても自動で追従する。
 *
 * - サイズは X の大きいカード（summary_large_image）・Facebook の推奨に合わせて 1200×630px。
 * - ビルド時に 1 回だけ生成し、静的ファイルとして配信する（アクセスのたびには作らない）。
 * - 自前の画像を使いたい場合は public/og-image.png（または .jpg）を置けば、そちらが優先される。
 */
export const dynamic = 'force-static';

const WIDTH = 1200;
const HEIGHT = 630;

/** ブランドの配色（tailwind.config.ts と同じ値） */
const NAVY = '#0F5486';
const INK = '#33414F';
const SKY_GRADIENT = 'linear-gradient(170deg, #EAF7FF 0%, #C7E7FB 48%, #9BD6F6 100%)';

const DOMAIN = new URL(SITE_URL).host;

/**
 * Google Fonts から、画像に使う文字だけを含むフォントを取得する。
 * 画像の生成（satori）は woff2 を読めないため、TrueType / OpenType の URL を取り出して使う。
 * （Vercel の公式例と同じ方法。text= で文字を絞るので、日本語でも数十 KB で済む）
 */
async function loadGoogleFont(family: string, weight: number, text: string): Promise<ArrayBuffer> {
  const cssUrl = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, '+')}:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(cssUrl)).text();
  const fontUrl = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
  if (!fontUrl) {
    throw new Error(`フォントの URL を取得できませんでした: ${family} ${weight}`);
  }
  const response = await fetch(fontUrl);
  if (!response.ok) {
    throw new Error(`フォントを取得できませんでした: ${family} ${weight}（${response.status}）`);
  }
  return response.arrayBuffer();
}

export async function GET() {
  const label = `中小企業診断士　${siteConfig.representative.name}`;
  const catchphrase = siteConfig.catchphrase;
  const name = siteConfig.name;

  // フォントが取得できなくてもビルド（＝サイト全体の公開）は止めない。
  // その場合は日本語を出さず、背景とドメインだけの画像にする（ログに残す）。
  let fonts: { name: string; data: ArrayBuffer; weight: 400 | 700 | 800; style: 'normal' }[] = [];
  try {
    const [serif, sans] = await Promise.all([
      loadGoogleFont('Noto Serif JP', 800, `${catchphrase}${name}`),
      loadGoogleFont('Noto Sans JP', 700, `${label}${DOMAIN}`),
    ]);
    fonts = [
      { name: 'Noto Serif JP', data: serif, weight: 800, style: 'normal' },
      { name: 'Noto Sans JP', data: sans, weight: 700, style: 'normal' },
    ];
  } catch (error) {
    console.error('[ogp.png] フォントの取得に失敗したため、文字なしの画像を生成します', error);
  }
  const hasFonts = fonts.length > 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 88px',
          backgroundImage: SKY_GRADIENT,
          color: NAVY,
        }}
      >
        {/* 左上：サイトのアイコンと同じ「右肩上がりの線」のマーク＋肩書き */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <svg width="56" height="56" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="7" fill="#14304F" />
            <polyline
              points="8,22 14,17 19,20 25,10"
              fill="none"
              stroke="#7FB2DA"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="25" cy="10" r="2.8" fill="#7FB2DA" />
          </svg>
          {hasFonts && (
            <div style={{ display: 'flex', fontFamily: 'Noto Sans JP', fontWeight: 700, fontSize: 30, color: INK }}>
              {label}
            </div>
          )}
        </div>

        {/* 中央：キャッチフレーズと事務所名 */}
        {hasFonts ? (
          <div style={{ display: 'flex', flexDirection: 'column', fontFamily: 'Noto Serif JP', fontWeight: 800 }}>
            <div style={{ display: 'flex', fontSize: 128, lineHeight: 1.1, letterSpacing: '0.02em' }}>{catchphrase}</div>
            <div style={{ display: 'flex', marginTop: 28, fontSize: 52, letterSpacing: '0.02em' }}>{name}</div>
          </div>
        ) : (
          <div style={{ display: 'flex' }} />
        )}

        {/* 下：ドメイン（上に細い線） */}
        <div
          style={{
            display: 'flex',
            borderTop: `3px solid ${NAVY}`,
            paddingTop: 20,
            fontFamily: hasFonts ? 'Noto Sans JP' : undefined,
            fontWeight: 700,
            fontSize: 28,
            color: INK,
          }}
        >
          {DOMAIN}
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      ...(hasFonts ? { fonts } : {}),
    },
  );
}
