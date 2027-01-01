---
sidebar_position: 2
title: "デバッグ"
description: "エディタのデバッグ表示トグル、GameplayTagフィルタリング、症状別トラブルシューティング、コンソールコマンドによる調査手順。"
---

# デバッグ

<FeatureLead audience="アーティスト・TA・プログラマー向け">
AnimBP プレビューのデバッグ表示・GameplayTag フィルタ・コンソールコマンドを活用して、「動かない」「貫通する」「暴れる」の原因を素早く切り分けられます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'どのボーンが物理対象になっているか、コリジョンが正しい位置にあるか見た目で分からない',
      solution: 'Details の「デバッグ表示」トグルで、ボーン・Length Rate・コリジョン・角度制限・外力を即座に可視化できます',
    },
    {
      problem: '画面内にキャラクターが大勢いて、デバッグ表示を ON にすると線が重なって見づらい',
      solution: 'GameplayTag フィルタリングで、調査したいキャラクターや部位のノードだけを表示対象に絞れます',
    },
    {
      problem: '実行中（PIE / 実機）のパラメータ状態や負荷を正確に確認したい',
      solution: 'p.KawaiiPhysics.DumpNodes や stat Anim、LogKawaiiPhysics Verbose でランタイム状態をログ・統計出力できます',
    },
  ]}
/>

## エディタでのデバッグ表示

AnimGraph で KawaiiPhysics ノードを選ぶと、AnimBP プレビューにボーン・コリジョン・角度制限などが描画されます。表示したい項目は、Details の **デバッグ表示** トグルで切り替えます（**緑色のボタン**が表示中）。

![Detailsのデバッグ表示。CommonにBone、Length Rate、Limit Angle、CollisionにSphere、Capsule、Box、Plane、Tapered Capsule、AdvancedにSync Bone、Bone Constraint、External Forceのボタンが並んでいる](/img/editor/debug-display-toggles-ja.webp)

*Details の「デバッグ表示」トグル（Tapered Capsule ボタンは v1.22.0 で追加）。*

| トグル | 確認できる内容 |
|---|---|
| `Bone` | 物理シミュレーション対象のボーンチェーン |
| `Length Rate` | 各ボーンの `RootBone` からの長さの割合（0〜1）。[カーブ](/docs/features/curve-editor#reading-the-curve)の横軸と一致 |
| `Limit Angle` | 角度制限の許容範囲 |
| `Sphere` / `Capsule` / `Box` / `Plane` / `Tapered Capsule` | 各形状のコリジョン（ワイヤーフレーム / 平面グリッド） |
| `Sync Bone` | Sync Bone の参照関係 |
| `Bone Constraint` | ボーン拘束のペア |
| `External Force` | 外力の向き |

### コリジョン形状の可視化

![コリジョンデバッグ表示](/img/collision-example.webp)

*デバッグ表示 ON 時のコリジョン可視化例です。*

<details>
<summary>対応コリジョン形状一覧と Box / Planar 表示例</summary>

| 形状 | デバッグ表示 | 備考 |
|---|---|---|
| Sphere | ワイヤーフレーム球 | - |
| Capsule | ワイヤーフレームカプセル | - |
| Tapered Capsule | ワイヤーフレームテーパードカプセル | v1.22.0 で追加 |
| Planar | 平面グリッド | v1.20.0 で改善 |
| Box | ワイヤーフレームボックス | v1.20.0 で追加 |

![Debug Draw改善](/img/features/debug-draw-box-plane.png)

*Box Limit と Planar Limit のデバッグ表示（v1.20.0）。*

</details>

### GameplayTagによるフィルタリング {#gameplaytag-filtering}

<VersionBadge>v1.17+（v1.20で強化）</VersionBadge>

多数のキャラクターがいるシーンで特定キャラや特定部位だけをデバッグ描画したいときは、GameplayTag で表示対象を絞り込めます。

![Filter Tag](/img/features/filter-tag.png)

*GameplayTag によるデバッグ表示フィルタリングの設定画面です。*

---

## よくある症状と切り分け

| 症状 | 主な原因 | 確認・修正ポイント |
|---|---|---|
| **ボーンが動かない** | `Root Bone` の設定ミス / `Stiffness` が高すぎる | `Root Bone` 自体は動かず**子ボーン**が揺れるため子が存在するか確認。`Stiffness` は `1.0` だとほぼ動かないため `0.05` 付近から試す |
| **ボーンが暴れる・収まらない** | `Damping` が低すぎる | `Damping = 0.0` では収束しないため、`0.1` 以上に上げる |
| **体を貫通する** | コリジョン未設定・サイズ不足・`Driving Bone` の指定ミス | コリジョンをデバッグ表示し、位置・半径と `Driving Bone` を確認する |
| **処理が重い** | ボーン数・コリジョン数の過剰 | 対象ボーン数とコリジョン数を点検。詳しくは [パフォーマンス最適化](/docs/advanced/performance) へ |

---

## 実行時の調査（コンソールコマンド・ログ）

PIE や実機ビルドのコンソールから、以下のコマンドでデバッグ描画・ノード設定ダンプ・統計・詳細ログを確認できます。

```bash
# 実行中のデバッグ描画を有効化
a.AnimNode.KawaiiPhysics.Debug 1

# 実行中のノードの主な設定をログへ出力（v1.22+）
p.KawaiiPhysics.DumpNodes

# 処理負荷の統計オーバーレイを表示（STATGROUP_Anim の KawaiiPhysics_ 項目を確認）
stat Anim

# LogKawaiiPhysics カテゴリの詳細ログを有効化
Log LogKawaiiPhysics Verbose
```

その他のデバッグ用 CVar や詳細は [コンソールコマンド / 変数](/docs/advanced/console-variables) を参照してください。

## 問題報告

解決しない不具合を見つけた場合は、[GitHub Issues](https://github.com/pafuhana1213/KawaiiPhysics/issues) へ以下の情報を添えて報告してください。

- UE バージョン
- KawaiiPhysics バージョン
- 再現手順
- スクリーンショット / 動画
