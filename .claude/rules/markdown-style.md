---
paths:
  - "docs/**/*.md"
  - "blog/**/*.md"
---

# Markdown Style Rules

## Frontmatter
- `title` を明記する（トップページのみ `slug: /`）。
- SEO・検索結果向けに簡潔な `description` を付ける。

## 読者層と構成（2層構造）
- **ガイド（`docs/getting-started/`, `docs/features/`, `docs/advanced/`）**: アーティスト・TA・初見ユーザー向け。UEエディタ操作と実機動画を軸にし、C++の `UPROPERTY` / 構造体定義やエッジケースは `<details>` に格納するかリファレンスへ分離する。
- **リファレンス（`docs/parameters/`, `docs/api/`）**: 冒頭に1画面で俯瞰できる「早見表」を置き、詳細仕様は `<ParamMeta>` と `<details>` で高密度に整理する。
- **内部設計（`docs/internals/`）**: プラグイン調査・改造プログラマー向け。

## 機能ガイドの標準レイアウト
1. **`<FeatureLead>`**: 1文で何ができるかを言い切り、`since` / `experimental` / `audience` / `sample` のバッジを添える。
2. **`<ProblemSolution>`**: 「よくある課題 → この機能で解決」を2〜3項目で視覚的に対比し、使うメリットを3秒で伝える（長い2段落の散文導入は書かない）。
3. **実機動画（`<DocVideo>`）または実画面**: テキストの壁より先に結果を見せる。キャプションは1〜2行に絞る。
4. **最短手順（3〜5ステップ）＋ よく使う設定表**: まず動かせる最小構成を先に書く。
5. **詳細・制約・C++補足**: `<details><summary>...</summary>...</details>` に退避する。

## グローバル登録コンポーネント（`src/theme/MDXComponents.tsx`）
以下は import 不要でそのまま使える:
- `<FeatureLead>`, `<ProblemSolution>`, `<VersionBadge>`, `<DocCardGrid>`, `<DocCard>`, `<RecipeGrid>`, `<ParamMeta>`
- `<DocVideo>`, `<DocFigure>`, `<Tabs>`, `<TabItem>`, `<Link>`

## 禁止・注意パターン
- 巨大な `:::tip バージョン情報` ボックスは使わない（`<VersionBadge>v1.22+</VersionBadge>` または `<FeatureLead since="v1.22+">` を使う）。
- 「このページは設定のガイドです。仕様は〜」のようなメタ注意書きは置かない（サイドバー構造と関連リンクで案内する）。
- C++テンプレート型（例: `` `TArray<FBoneReference>` ``）は必ずバッククォートで囲み、MDXのJSX誤解釈を防ぐ。
- 日本語の括弧や記号で終わる太字の直後にスペースなしで日本語が続く場合（例: `**ロック（動かない）**を意味し`）は CommonMark の仕様で `**` がそのまま出力されるため、`<strong>...</strong>` を使うか語順を調整する。
- JSX の文字列属性（例: `DocVideo` の `caption="..."`）内では Markdown 記法（`` `...` `` や `**...**`）が解釈されないため使わない。
- `<details>` 内の `<summary>...</summary>` 直後と `</details>` 直前には必ず空行を入れる。

## 日本語テキスト・リンク・コード
- 自然な日本語で記述し、句読点は「、」「。」を使用する。技術用語は英語のままでOK。
- コードブロックには言語タグ（`cpp`, `bash`, `json`, `ini`, `text`）を必ず指定する。
- 内部リンクは `/docs/path/to/page` 形式（末尾 `/` なし、`trailingSlash: false`）。
- プレースホルダー: `<!-- IMAGE_NEEDED: 説明 -->` / `<!-- VIDEO_NEEDED: 説明 -->`
