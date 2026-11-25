import typography from '@tailwindcss/typography';
import type { Config } from 'tailwindcss';

/**
 * ブランドの配色・フォントはすべてこのファイルに集約する。
 * コンポーネント側で新しい色や独自クラスを定義せず、ここで定義したユーティリティ
 * （bg-brand-bg / text-brand-navy / text-brand-accent など）を使うこと。
 */
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // よく晴れた青空をイメージした配色。全体を明るく保ち、濃い面はフッターなど最小限にとどめる。
        // ※ 一時的に彩度・明度を落とした案を試したが、「青空のイメージに対して暗すぎる」というフィードバックを受け、
        //   明るさは元の水準に戻した。sun（差し色）だけ、彩度を少し抑えた落ち着いたトーンを採用している。
        brand: {
          /** ページ全体の背景：晴れた日の空の淡い色 */
          bg: '#EFF8FF',
          /** カード・パネルの背景 */
          surface: '#FFFFFF',
          /** 見出し・濃い面（フッター）に使う青。白背景で 7.98:1 */
          navy: '#0F5486',
          /** navy の一段明るいトーン（ホバー） */
          navysoft: '#1E79B8',
          /**
           * アクセント：青空のブルー。
           * 文字色・塗りボタンに使うため、白とのコントラスト比 4.85:1（WCAG AA 適合）を満たす明度にしている。
           * これより明るい空色は装飾（sky / accentsoft）としてのみ使うこと。
           */
          accent: '#1A76B8',
          /** アクセントの淡いトーン（罫線・背景の面。文字色には使わない） */
          accentsoft: '#D6EEFF',
          /** 明るい空色（装飾専用。文字色・文字の背景には使わない） */
          sky: '#7FCDF5',
          /**
           * 差し色：陽だまりの黄色。
           * 彩度の高すぎる黄色（#FFD25E）は避け、少し落ち着いた金色寄りにしている。
           * navy 文字とのコントラスト比 5.10:1（WCAG AA 適合）。
           */
          sun: '#F7C868',
          /** 罫線 */
          line: '#DCEEFB',
          /** 本文テキスト */
          ink: '#33414F',
          /**
           * 補足テキスト。白・淡い背景でのみ使う。
           * ヒーローの空グラデーション上では基準を下回るため、そこでは ink を使うこと。
           */
          muted: '#5C7080',
        },
      },
      fontFamily: {
        // サイト全体を Noto Sans JP に統一する（app/layout.tsx で読み込み）。
        // 読み込み前・失敗時は端末標準のゴシック体へフォールバックする。
        // sans（本文）/ display（見出し）/ mincho（キャッチフレーズ）はすべて同じ書体で、
        // 太さの違い（font-bold 等）だけで見出しを表現する。
        // ※ 3 つの別名は過去の使い分けの名残。className の一括置換を避けるため残しているが、
        //   実体はすべて Noto Sans JP。
        sans: [
          'var(--font-noto-sans-jp)',
          'Hiragino Kaku Gothic ProN',
          'BIZ UDPGothic',
          'Yu Gothic',
          'Meiryo',
          'system-ui',
          'sans-serif',
        ],
        display: [
          'var(--font-noto-sans-jp)',
          'Hiragino Kaku Gothic ProN',
          'BIZ UDPGothic',
          'Yu Gothic',
          'Meiryo',
          'system-ui',
          'sans-serif',
        ],
        mincho: [
          'var(--font-noto-sans-jp)',
          'Hiragino Kaku Gothic ProN',
          'BIZ UDPGothic',
          'Yu Gothic',
          'Meiryo',
          'system-ui',
          'sans-serif',
        ],
      },
      maxWidth: {
        content: '72rem',
      },
      boxShadow: {
        // 控えめな影。士業としての信頼感を出すため、ふんわり大きく浮かせる影（以前の値）はやめ、
        // 輪郭が締まって見える短い影にしている（2026-11）。
        // 以前の値：'0 1px 2px rgba(27, 68, 112, 0.04), 0 14px 34px -22px rgba(27, 68, 112, 0.4)'
        panel: '0 1px 2px rgba(15, 84, 134, 0.06), 0 6px 14px -10px rgba(15, 84, 134, 0.28)',
      },
      // 角の丸みについて：ボタン・タグは rounded（4px）、カード・枠・画像は rounded-sm（2px）にそろえる。
      // 以前は楕円のボタン（rounded-full）と大きく丸いカード（rounded-2xl）で柔らかい印象だったが、
      // 士業としての信頼感を出すため、角をほぼ直角にした（2026-11）。
      backgroundImage: {
        // ヒーロー用の青空グラデーション（上が白に近い空、下にいくほど青が濃くなる）。
        // 「青空」というコンセプトそのものなので、明るさ・彩度は落とさず、実際の晴天に近い発色にしている。
        // 文字は白ではなく brand-navy / brand-ink を重ねる前提で、いちばん濃い色でも
        // 見出し 5.07:1 / 本文 6.64:1 のコントラストを確保している。
        sky: 'linear-gradient(170deg, #EAF7FF 0%, #C7E7FB 48%, #9BD6F6 100%)',
      },
      letterSpacing: {
        // 見出しの字間。以前の 0.04em はゆったり柔らかい印象だったため、少し詰めて引き締めた（2026-11）
        jp: '0.02em',
      },
      // ブログ本文（リッチエディタの HTML）用のタイポグラフィ。prose-brand で適用する。
      typography: {
        brand: {
          css: {
            '--tw-prose-body': '#26313F',
            '--tw-prose-headings': '#14304F',
            '--tw-prose-links': '#2E7BB8',
            '--tw-prose-bold': '#14304F',
            '--tw-prose-quotes': '#24466B',
            '--tw-prose-quote-borders': '#CFE0EF',
            '--tw-prose-bullets': '#2E7BB8',
            '--tw-prose-hr': '#DCE7F1',
            '--tw-prose-th-borders': '#DCE7F1',
            '--tw-prose-td-borders': '#DCE7F1',
            '--tw-prose-captions': '#5A6B7D',
            '--tw-prose-code': '#14304F',
            '--tw-prose-pre-bg': '#14304F',
            lineHeight: '2',
          },
        },
      },
    },
  },
  plugins: [typography],
};

export default config;
