# 引き継ぎメモ（作業の経緯と現状）

セッションをまたいで作業を続けるための引き継ぎファイルです。
新しい作業を始める前にこのファイルを読み、作業後は末尾の「更新履歴」に追記してください。

- 最終更新：2026-09-28
- プロジェクト：春原中小企業診断士事務所 コーポレートサイト（https://www.sunohara-cs.com）
- 作業フォルダ：`C:\Users\suno_\Desktop\春原功貴\中小企業診断士\春原中小企業診断士事務所HP`
  （※ 以前は `春原中小企業診断士事務所HP_ver.2` という名前だった。リネーム済み）

---

## 1. 現在の状態（最重要）

### Git ブランチ

| ブランチ | 内容 |
|---|---|
| `main` | **「現在の本番相当のHP」**。コミット `f50d127`（文章・配色の見直し）まで |
| `layout/arights-comparison` | arights.com を参考にしたレイアウト改修。`main` から分岐し、以下 4 コミットを追加 |
| `feature/service-pages` | 事業ごとの詳細ページ（本文は microCMS）。`layout/arights-comparison` から分岐 |

**2026-10 時点：ユーザーが `feature/service-pages` を `main` に取り込み済み**（`main` の `99aa78a`「事業内容書き方変更」はユーザー自身のコミット）。
以降の作業は `main` 上で行っている。下の「まだマージしていない」等の記述は取り込み前の経緯として残している。

| `feature/tools-page` | 便利ツール一覧（/tools）＋GA4 計測。**2026-10-23 に `main` へマージ（fast-forward）し push 済み** |

- 現在の作業ブランチは **`main`**（origin/main と同期）。
- 便利ツール一覧を取り消したい場合は、マージ前の `main` の先頭 `1b79cc4` が目印（`git revert` で戻す。履歴の書き換えはしない）。

`layout/arights-comparison` の追加コミット：

1. `c4bb2b7` 事業内容の一覧をカードなしのプレーンなリストに変更
2. `e988efe` セクションの背景色を交互にし、代表者写真をLCP優先読み込みに
3. `2cd98c2` 事業内容の見出しと補足（カッコ書き）を別行に分離
4. `9f66379` 説明文の不自然な改行を修正し、事業内容にイラスト画像の差し込み口を追加

- **まだ `main` にマージしていない。** ユーザーが採用を決めたらマージする。
- 元に戻したいときは `git checkout main` だけでよい（ユーザーの要望「いつでも現在のHPに修復できるように」への対応）。
  詳細ページだけ外したいときは `git checkout layout/arights-comparison`。

### ユーザー待ちの項目

- **事業内容のイラスト画像**：ユーザーが探して `public/services/` に置く予定。
  ファイル名は `finance` / `hr` / `sales` / `it` ＋ 拡張子（webp/png/jpg/jpeg）。
  置けば自動で表示される（コード変更不要）。手順は `public/services/README.md`。
- ~~ブランチのマージ判断~~ → ユーザーが `main` に取り込み済み。
- ~~`feature/tools-page` のマージ判断~~ → 2026-10-23 にマージ・push 済み。
- **microCMS に `tools` API を作成**（手順は README「便利ツール一覧」）。作るまで本番の /tools は「準備中」表示。
- **GTM / GA4 のまとめての修正**：手順は `docs/analytics.md`「6-2」。ユーザーが「11 章（保守・運用）とセットで直す」と決定（2026-10-23）。
  ページビューをコード側の `page_view` に一本化する（Google タグに send_page_view=false、汎用タグ＋トリガー新規、
  GA4 拡張計測の ページビュー/スクロール/離脱クリック/ファイルDL/フォームの操作 をオフ、カスタムディメンション登録）。
  **GTM 公開と GA4 拡張計測の変更は同時に**。
  作るまで /tools は「準備中」表示。ヘッダーメニューには「便利ツール」が出る。
- **microCMS にカスタム class `highlight`（強調枠）、`faq-q` / `faq-a`（Q&A）を追加**：`blogs` の本文の詳細設定。手順は README「強調枠」「よくある質問（Q&A）」。
- **「当社の特徴」の確認**：誤字の修正 2 か所（守備半→守備範囲、クラインとの→クライアントの）。
- **microCMS に「事業内容」API（`services`）を作成し、4 事業分の本文を入力**。
  作り方は README「7. ブログ（microCMS）」→「事業内容の詳細ページ」。
  コンテンツ ID を `finance` / `hr` / `sales` / `it` にするのを忘れると表示されない（仮表示のまま）。
  作成されるまでは `lib/services.ts` の文章で仮表示している。
- **相談の所要時間**：`lib/siteConfig.ts` の `consultation.durationNote` が `null` のまま（実際の目安が決まったら記入）。
- **note / X の URL**：`lib/siteConfig.ts` の `SOCIAL_LINKS` の `url` が `null`（入れると基本情報ページに自動表示＋計測）。

---

## 2. 技術構成

- Next.js 16（App Router / Turbopack）、React 19、TypeScript、Tailwind CSS v3.4 ＋ @tailwindcss/typography
- ブログ：microCMS（API: `blogs` / `categories`）。接続情報は `.env.local`
- お問い合わせ：Server Action ＋ Resend（通知先 `sunohara.shindanshi@gmail.com`、`CONTACT_TO_EMAIL` で変更可）
- 計測：Google Tag Manager（`GTM-56BC4P4W`）→ GA4（`G-VY959R184H`）。詳細は `docs/analytics.md`
- フォント：本文 Noto Sans JP ／ 見出し Noto Serif JP（どちらも `next/font/google` の可変フォント）
- 検証コマンド：`npm run lint` / `npx tsc --noEmit` / `npm run build`

---

## 3. これまでに行った主な作業（要点）

### 初期構築〜ブログ
- 5ページ構成（`/` `/services` `/about` `/blog` `/contact`）、SEO（Metadata API、sitemap、robots、JSON-LD）
- microCMS ブログ：記事詳細、関連記事・最近の投稿・おすすめ記事（記事ごとの `articles` フィールド）、
  「この記事でわかること」（`keyPoints`）、開閉式の目次、コラム枠（本文で class="column"）
- 本文の見出しはサニタイズで1段下げている（microCMS の 見出し1→`h2`、見出し2→`h3`、見出し3→`h4`）
- 見出しデザイン：見出し1＝左の縦線、見出し2＝文字幅の下線、見出し3＝先頭ハイフン（`app/globals.css`）
- 本文の枠（microCMS のカスタム class）：`column`＝コラム（淡い青・ラベル付き。角は 2026-11 にほぼ直角へ）、
  `highlight`＝強調枠（計算式・目立たせたい一文。太い青線の四角＋淡い黄色、太字・中央揃え）、
  `faq-q` / `faq-a`＝よくある質問（Q は青、A は黄色の四角バッジ。組ごとに上罫線。続く faq-a はバッジなし）。すべて `app/globals.css`。
  FAQPage の構造化データは出していない（Google が一般サイトの FAQ リッチリザルトを終了しているため）
- 画像は WebP 配信（`next/image` と microCMS 画像の `fm=webp`）

### 計測（GA4 + GTM）
- `trackEvent()` → `dataLayer.push()` → GTM → GA4 の構成。イベント名は `lib/analytics/events.ts` で一元管理
- 記事パラメータ（article_id / slug / word_count / reading_time / publish_year / is_updated 等）、目次クリック（toc_click）
- カスタムディメンションは高カーディナリティを避け **9個＋指標1個** に絞った（`docs/analytics.md` 6章）
  → 2026-10-15 に便利ツール用の `tool_name` / `tool_category` を足して **11個＋指標1個**
- `article_slug` は URL（`/blog/{id}`）から取得。microCMS の slug フィールドは使わない方針
- 同意管理（Cookie バナー／Consent Mode）は **実装しない方針**（ユーザー決定）

### 各種修正
- 電話番号は **非掲載**（`siteConfig.tel = null`。値を入れれば全ページで復活する作り）
- Google 検索スニペットに自己紹介記事の抜粋が出る問題：一覧カードの抜粋に `data-nosnippet`、トップの description に代表者名
- microCMS の「埋め込み」（Iframely）がサニタイズで消える問題：
  自サイト記事は記事カードに、YouTube は `youtube-nocookie.com/embed/ID` の iframe に、その他はリンク表示に差し替え（`lib/richText.ts`）。
  外部 script は許可していない（XSS 対策）

### 「AIっぽさ」をなくす一連の作業（直近）
1. **文章**：同じ定型句（「会社全体を見ながら、一緒に手を動かします」等）の使い回しを解消、代表者挨拶の「引用→対比」構成をやめた
2. **装飾**：ぼかした円をトップのヒーロー1個だけに削減
3. **配色**：一度彩度を落としたが「青空なのに暗すぎる」と指摘され、**明るい青空の配色に戻した**。CTA の黄色だけ少し落ち着いた `#F7C868`
4. **レイアウト**（arights.com を参考、ブランチ上）：
   - 事業内容をカードなし（角丸・影・背景なし）のプレーンなリストに（`components/ServiceListItem.tsx`、旧 ServiceCard は削除）
   - セクション背景を白／水色で交互に
   - 事業内容の見出しと「（〜にまつわる悩み）」を別行に
   - トップの事業内容説明文を短くして不自然な改行を解消
   - イラスト画像の差し込み口（`lib/serviceImages.ts`）

### 事業ごとの詳細ページ（`feature/service-pages` ブランチ）
- URL は `/services/finance` `/services/hr` `/services/sales` `/services/it`（`app/services/[id]/page.tsx`）
- 本文は microCMS の `services` API（リスト形式、1 コンテンツ = 1 事業、コンテンツ ID = 事業の id）
  - `lead`（冒頭の説明文）＋ `sections`（繰り返し：`heading` / `body` / `image` / `imageAlt`）
  - 「やること」の個数は事業ごとに自由（ユーザー要望：「タイトル＋詳細」が事業によっていくつかある形）
- 事業名・「〜にまつわる悩み」・箇条書き・ページの数は `lib/services.ts` のまま（問い合わせフォームと連動するため）
- ユーザーの選択（2026-09-28）：画像は **PC で左右交互**／`/services` は **一覧＋流れだけ**にして旧「各領域の詳細」ブロックを削除／
  microCMS 未入力の事業は **今の文章で仮表示**
- 一覧（トップ・/services）の見出しと「詳しく見る」、フッター、基本情報ページの「支援できること」から詳細ページへリンク
- パンくず（表示＋ BreadcrumbList）、Service の JSON-LD、sitemap に 4 ページ追加、末尾 CTA の計測名 `service_detail_contact`
- `/services` の「支援開始までの流れ」の白い角丸カードを外し、罫線区切りに（角丸カードを避ける方針）
- 本文の処理は `lib/richText.ts` の `prepareRichTextFragment`（サニタイズ＋埋め込み変換。目次 id は振らない）

### 便利ツール一覧（`feature/tools-page` ブランチ）
- `/tools`、ヘッダーメニュー「便利ツール」（`NAV_ITEMS` に追加 → フッター・sitemap にも自動で載る）
- ユーザーの選択（2026-10-15）：詳細は **一覧の中で開閉＋使い方の記事へのリンク**／管理は **microCMS**／
  分類は **4 領域＋その他を microCMS で作る**／入口は **ヘッダーメニュー**
- **microCMS は無料プランで API 数に上限がある**（ユーザー談：「5 つしか作れない」）。そのため分類専用の API
  （当初の `tool-categories`）はやめ、**`tools` の `category` をセレクトフィールド**にした（2026-10-15、ユーザー指示）。
  分類の並び順はコード側で固定：4 領域（lib/services.ts の順）→ 追加の選択肢（名前順）→「その他」。未選択は「その他」。
  分類名が事業名と一致すれば事業内容の詳細ページへの案内を出す。**今後も API を増やす設計は避ける**
- ユーザーの懸念「記事が薄いと評価が下がるのでは」→ その通りなので `article` は任意にし、
  価値のある記事があるときだけ紐づける運用を README に明記
- 開閉は `<details>`（JS 不要）。公式サイトのリンクは `<summary>` の外（行の右端）に置く。外部リンクは自動計測
- 無料の範囲・機能は変わるため「情報の確認日」（`checkedAt`）と注記を表示（事実でないことを書かない方針）
- **掲載はすべて無料ツール**（ユーザー談）。当初入れた料金区分の `pricing`（完全無料／無料プランあり）は不要とされ削除（2026-10-15）
- microCMS の作成手順は README「便利ツール一覧」に詳しく記載（フィールド 8 個：name / category / summary / url / detail / article / checkedAt / order）
- GA4 計測（2026-10-15）：新イベント `tool_detail_open`（開いたときだけ）/ `tool_link_click` / `tool_article_click`
  （いずれも `tool_name` / `tool_category` 付き）。分類リンクは既存 `category_select`（list_name=`tools_nav`）、
  「〇〇の支援」と末尾 CTA は既存 `cta_click`（`tools_service` / `tools_contact`）。
  `useLinkTracking` に「`<summary>` に付けた計測は開くときだけ送る」処理を追加。
  **ユーザー側で GTM に変数 2 つ＋タグのパラメータ 2 行、GA4 にカスタムディメンション 2 つの追加が必要**（docs/analytics.md）
- API 未作成・0 件は「準備中」表示。分類 API が無くてもツール側の参照から分類を組み立てる

### トップページ「当社の特徴」（`feature/service-pages` ブランチ）
- ヒーローと「最近のブログ」の間に追加（ユーザー指定：「ブログの1個上」）。管理は **コード側**（`lib/strengths.ts` / `components/Strengths.tsx`）
- 最初は 3 項目の一覧＋イラストで作ったが、ユーザーの指示で **「キャッチフレーズを中央上部 → 本文」** の形に変更（一覧・イラストの仕組みは削除）
  - キャッチフレーズ：**「圧倒的な守備範囲×実行力」**。ユーザーの原文は「守備半」で、「守備範囲」の誤字と判断して修正した
  - ユーザー指示で **「圧倒的な守備範囲 / × / 実行力」の縦 3 段・中央揃え** に変更（「×」は小さめの青）
  - 本文は **ユーザーが書いた文章**（2026-09-28 受領）。原文の「クラインとの会社」は「クライアントの会社」の誤字と判断して修正
  - 本文の強調：`lib/strengths.ts` で `**語句**` と書くと太字＋黄色マーカー（`components/Strengths.tsx` の renderEmphasis。HTML としては解釈しない）。
    強調箇所はこちらで選んだ 4 か所（「圧倒的な守備範囲の広さ」「実行力」「実行」してきました／事務所名の最大の強み）
  - 段落は `text-pretty` で、最終行に 1〜2 文字だけ残る折り返しを避けている
  - キャッチフレーズ〜本文を **線だけの四角い枠**（角丸・背景なし、青の 1px 線）で囲む。「当社の特徴」ラベルは枠の外
  - キャッチフレーズは PC で 60px だと「大きすぎる」との指摘で **スマホ 30px／PC 36px** に縮小
  - 強調箇所はユーザー自身が `lib/strengths.ts` を編集して調整済み（2026-09-28）
- 背景の縞模様を 1 つずつずらした：特徴（白）→ ブログ（水色）→ 事業内容（白）→ 進め方（水色）
- イラスト検出は `lib/publicImages.ts` の `findPublicImage` に共通化（現在は事業内容のみで使用）

### 「もう少し固く」：士業としての信頼感（`feature/design-firmer` ブランチ、2026-11-25）
- ユーザー要望：「柔らかい雰囲気を、固くしすぎず今より少し固く。士業としての信頼感を構築する」
- 1 回目は書体を Noto Sans JP のままにして形だけ締めたが、ユーザーから「**ボタンは丸くて良い**」「**書体はもっと固く**」と指示。
  明朝体／BIZ UDPゴシック（見出しのみ・全体）の 3 案を実画面で比較し、ユーザーが **見出しを明朝体** を選んだ
- 書体：**見出し・キャッチフレーズ・ロゴ横の事務所名＝Noto Serif JP（明朝体）、本文・メニュー・ボタン＝Noto Sans JP**。
  `font-display` / `font-mincho` の実体を明朝体に変更（`app/layout.tsx`、`tailwind.config.ts`）
- ボタン・タグ・カテゴリ・コラムのラベル：**楕円（`rounded-full`）のまま**
- カード・枠・画像・入力欄・本文のコラム／埋め込み：`rounded-2xl` / `rounded-xl` → `rounded-sm`（2px）
- 影（`shadow-panel`）を、大きくふんわり → 短く控えめに（`tailwind.config.ts`。以前の値はコメントに残した）
- 見出しの字間（`tracking-jp`）0.04em → 0.02em。ヒーローの「超・現場主義」・各ページの見出し・セクション見出しを `font-extrabold`（800）
- 配色は変えていない（明るい青空のまま）

---

## 4. ユーザーの好み・判断基準（重要）

- **角丸カードの多用は「AI感」が出る**ので避ける（ユーザーの明言）。新しい要素に背景ボックスを付けるときは注意
- 配色は **明るい「青空」基調** を維持（暗くしない）。キャッチフレーズ「超・現場主義」は改変禁止
- 書体は **見出し＝Noto Serif JP（明朝体）、本文＝Noto Sans JP**（2026-11 にユーザーが選択。それ以前は Noto Sans JP で統一）
- 雰囲気は **士業としての信頼感**（2026-11）。ボタンは楕円のままで良い（ユーザー談）、カード・枠は角 2px が基準。大きな角丸のカードに戻さない
- **SEO（表示速度）を重視**。画像・フォントは速度優先で扱う
- 大きな変更は **元に戻せる形**（ブランチ）で行う
- 事実でない情報（費用、初回無料、締切など）は書かない
- **microCMS は無料プラン**。API の数に上限があるので、新機能で API を増やす設計は避け、既存 API のフィールドで済ませる
- 回答・コメントは日本語

---

## 5. ハマりどころ（作業時の注意）

- **GTM は docs/analytics.md 7〜9 章の推奨構成になっていない**（2026-10-23、公開中のコンテナを確認）。
  実際のタグは「Google タグ（send_page_view 未設定）」「スクロール（scroll_.*）」「フォーム送信（form_submit）」の 3 つだけで、
  汎用のイベントタグは無い。cta_click などの多くのイベントは GA4 に届いていなかった。
  **GTM の手順を案内するときは、まず公開中の設定を確認する**（`https://www.googletagmanager.com/gtm.js?id=GTM-56BC4P4W`
  の `"resource"` 部分にタグ・変数・トリガーが載っている）。存在しないタグを前提に案内してしまったことがある

- **フォルダ名を変えた後は `.next` キャッシュを削除**する（`rm -rf .next tsconfig.tsbuildinfo`）。
  残っていると Turbopack が `Next.js package not found` で落ち、全記事が 404 になる
- **ポート 3000 に古い `next dev` が残る**ことがある。`Another next dev server is already running` と出たら
  `Get-NetTCPConnection -LocalPort 3000 -State Listen` で PID を調べて停止する
- ブラウザペインが非表示だと **viewport が 0×0** になり、`getBoundingClientRect` 等の計測値が壊れる。
  `tabs_create`（foreground: true）で新しいタブを開いてから計測する。スクリーンショットは基本的に取れない
- 自動操作のブラウザでは `scroll-behavior: smooth` のスクロールが完了しない。
  アンカー遷移の検証は `document.documentElement.style.scrollBehavior = 'auto'` にしてから行う
- 検証用に `app/api/` にルートを作った場合、削除後は `.next` も削除しないと型チェックで古いルートを参照してビルドが落ちる
- App Router では `_` で始まるフォルダはルーティングされない（検証用ルートの命名に注意）
- **`npx prettier` は使わない**（プロジェクトに入っておらず、実行するとダウンロードされたうえで
  シングルクォートがダブルクォートに書き換わる。このプロジェクトはシングルクォート）
- `next/image` の `priority` は `<img>` の属性ではなく `<head>` の `<link rel="preload" imagesrcset>` として出る

---

## 6. 主要ファイル早見表

| 用途 | ファイル |
|---|---|
| サイト共通情報（屋号・住所・電話・代表者・SNS） | `lib/siteConfig.ts` |
| 便利ツール一覧 | `app/tools/page.tsx` / `components/ToolItem.tsx` / `lib/microcms.ts` の `fetchToolDirectory` / `types/tool.ts` |
| トップ「当社の特徴」 | `lib/strengths.ts`（文章） / `components/Strengths.tsx`（表示） |
| 事業内容の 4 領域 | `lib/services.ts` |
| 事業ごとの詳細ページ | `app/services/[id]/page.tsx` / `components/ServiceSectionBlock.tsx` / `lib/microcms.ts` の `fetchServicePage` / `types/service.ts` |
| 事業内容の一覧項目 | `components/ServiceListItem.tsx` |
| 事業内容イラストの検出 | `lib/serviceImages.ts`（置き場所 `public/services/`） |
| 配色・フォント | `tailwind.config.ts` |
| 見出し・コラム・埋め込みカードの CSS | `app/globals.css` |
| 記事本文の処理（サニタイズ・埋め込み・目次） | `lib/sanitizeHtml.ts` / `lib/richText.ts` |
| microCMS 取得 | `lib/microcms.ts` |
| 計測 | `lib/analytics/*` / `components/analytics/*` / `docs/analytics.md` |
| 全体説明 | `README.md` |

---

## 7. 更新履歴

- 2026-09-28：初版作成（上記までの作業を集約）
- 2026-09-28：事業ごとの詳細ページを追加（`feature/service-pages` ブランチ）。microCMS の API 作成はユーザー待ち
- 2026-09-28：トップページに「当社の特徴」を追加（同ブランチ）
- 2026-09-28：「当社の特徴」をキャッチフレーズ（圧倒的な守備範囲×実行力）＋本文の形に変更
- 2026-09-28：キャッチフレーズを縦 3 段に、本文をユーザーの文章に差し替え、`**` による強調表示を追加
- 2026-09-28：キャッチフレーズ〜本文を四角い枠で囲み、PC でのキャッチフレーズを 60px → 36px に縮小
- 2026-10-07：Search Console「代替ページ（適切な canonical タグあり）」の相談。本番のサイトマップ 23 URL すべてで
  canonical が自己参照・index 可、http／www なしは 308 転送を確認。パラメータ付き URL 等の正常な報告と判断し、コード修正なし
- 2026-10-14：ブログ本文用のカスタム class `highlight`（強調枠）を追加（`main` 上）
- 2026-10-15：ブログ本文用のカスタム class `faq-q` / `faq-a`（よくある質問）を追加（`main` 上）
- 2026-10-15：便利ツール一覧（/tools）を追加（`feature/tools-page` ブランチ）。microCMS の API 作成とマージ判断はユーザー待ち
- 2026-10-15：microCMS 無料プランの API 数の上限のため、分類 API をやめて `tools` の `category`（セレクト）に変更
- 2026-10-15：`pricing`（料金区分）を削除（すべて無料ツールのため）。README に microCMS の詳しい作成手順を記載
- 2026-10-15：便利ツール一覧に GA4 計測を追加（tool_detail_open / tool_link_click / tool_article_click ほか）。GTM・GA4 の設定追加はユーザー待ち
- 2026-10-23：ユーザーの指摘で、GTM に汎用イベントタグが存在しないことが判明。公開中のコンテナを確認し、
  実際の設定と追加手順を docs/analytics.md 6-2 章に記載
- 2026-10-23：11 章（send_page_view=false・拡張計測オフ）とも食い違っていたため、6-2 章を「まとめて修正する手順」に書き直し
  （ページビューをコードに一本化。拡張計測の「フォームの操作」もオフ対象に追加）
- 2026-10-23：ユーザーが GTM（変数・Google タグの send_page_view=false・汎用トリガー・汎用タグ）と
  GA4（拡張計測機能を **すべてオフ**、カスタムディメンション tool_name / tool_category 登録）を設定。
  プレビュー＋DebugView で、記事ページの page_view に article_id / word_count が付いて GA4 に届くことを確認。
  ※ Tag Assistant の一覧には page_view が独立した行で出ず「履歴の変更」の行にまとまって見えるが、GA4 には正しく届いている。
  残り：GTM の「公開」、公開後の確認、便利ツールの公開（microCMS の tools API 作成＋feature/tools-page のマージ・push）
- 2026-10-23：`feature/tools-page` を `main` にマージ（fast-forward）し、origin へ push。lint・型チェック・ビルド確認済み
- 2026-10-23：本番の /tools で 15 件表示を確認。全ツールで `summary`（ひとこと説明）と `order` が空。
  事業名が「営業・マーケティング」に変わったが、サイト内の文章 6 か所（トップ・事業内容・お問い合わせ・ブログ一覧の説明文、siteConfig.description）は
  「営業・売上」のまま → 2026-10-26 にユーザーの指示で「営業・マーケティング」にそろえた
- 2026-10-26：コラム（`column`）の「コラム」ラベルを inline-block → block にし、ラベルを一番上の 1 行に、本文を次の行からにした（`app/globals.css`）
- 2026-11-12：作業フォルダが `C:\Users\suno_\Desktop\中小企業診断士\システム\春原中小企業診断士事務所HP` に移った（ユーザー側の移動）
- 2026-11-12：Google 検索のタイトルが「採用の具体的な手段を教えます」と、microCMS のタイトルの一部だけになる問題。
  原因は「記事タイトル内の｜」＋「末尾の｜屋号」で 3 分割された長いタイトル（約 60 字）を、Google が区切りごとの部品とみなして一部だけ選んだこと。
  全 25 記事中 15 記事のタイトルに「｜」がある。対応：**ブログ記事の `<title>` / og:title から「｜屋号」を外した**
  （`lib/metadata.ts` の `withSiteName: false`。記事以外のページは従来どおり屋号付き）。
  microCMS 側でも、タイトル内の「｜」を避け 32 字程度に収めることを推奨（ユーザーは該当記事を「：」区切りに変更済み）
- 2026-11-25：SEO 対策（`feature/seo-2026-11` ブランチ。Google 検索セントラルの 2026-11 時点の公式ドキュメントを確認して実施）
  - トップに `WebSite`（サイト名）の構造化データを追加。事務所（ProfessionalService）に `@id` を付与
  - 基本情報に代表者の `Person` を追加。記事の `author` を Organization → 代表者の Person（`url` は /about）に変更、`dateModified` を追加
  - 記事ページに更新日を表示（公開日と別の日に更新された場合のみ）
  - sitemap：固定ページのビルド日時の lastmod をやめ、正確な日付だけに（記事・トップ・ブログ一覧）。changefreq / priority を削除
  - `public/og-image.png` を置けば記事以外の全ページの OGP 画像になる仕組み
  - 共通定義は `lib/structuredData.ts`。詳細は README「8. SEO」
  - 最新情報メモ：FAQ リッチリザルトは 2026-05 に終了、llms.txt は Google 検索に不要、AI Overviews に特別な対策は不要（いずれも Google 公式）
- 2026-12-03：「X や他サイトに載せたときにサムネイル画像が出るように」（`feature/seo-2026-11` ブランチに追加）。
  原因：記事以外のページに og:image が無く（og-image.png 未設置のまま）、X では `twitter:card=summary`（画像なし）になっていた。
  対応：`app/ogp.png/route.tsx` で共有用画像（青空のグラデーション＋「超・現場主義」・事務所名・代表者名・ドメイン、1200×630）を
  ビルド時に自動生成し、記事以外の全ページの og:image / twitter:image に。全ページ `twitter:card=summary_large_image`。
  フォントは Google Fonts から画像に使う文字だけ取得（取得失敗時は文字なしの画像にしてビルドは止めない）。
  `public/og-image.png` を置けばそちらが優先。記事のサムネイルは microCMS の画像変換で幅 1200px の JPEG に（1.7MB の PNG → 約 210KB）
