---
paths:
  - "docs/parameters/**/*.md"
  - "docs/api/**/*.md"
---

# Unreal Engine Documentation Rules

## パラメータリファレンス記述
- 冒頭に `<FeatureLead>` とカテゴリ別の**1行早見表**（名前・型・デフォルト・役割）を配置する。
- 個別パラメータには縦長テーブル（`| プロパティ | 値 |`）を使わず、コンパクトな `<ParamMeta>` を使う:

```mdx
### Damping

<ParamMeta type="float" defaultValue="0.1" range="0.0 以上" category="KawaiiPhysics" />

揺れの収束速度を制御します。大きいほど早く止まり、小さいほど長く揺れ続けます。
```

- 構造体定義（`USTRUCT`）や深いエッジケース仕様は `<details><summary>...</summary>...</details>` に格納する。

## APIリファレンス記述
- 冒頭に「やりたいこと別早見表」を配置する。
- 関数一覧はカテゴリごとの要約表で俯瞰できるようにし、長い `UFUNCTION(...)` 生宣言はカテゴリ単位の `<details>` へ格納する。
- Blueprint と C++ の両方の使用例がある場合は `<Tabs>` / `<TabItem>` で切り替えられるようにする。

## UPROPERTYからの抽出
- `Category` → ドキュメントのセクション分け
- `meta=(ClampMin, ClampMax)` → `range` 属性
- `DisplayName` → `displayName` 属性
- コメント → 簡潔な説明文

## ソースコードへのリンク
GitHub上のファイルへのリンクを提供:
`[ソースコードを見る](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/path/to/file.h#L123)`
