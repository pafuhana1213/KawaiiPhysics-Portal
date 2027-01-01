---
sidebar_position: 2
title: "デバッグ"
---

# デバッグ

KawaiiPhysicsの問題を調査・解決する方法を説明します。

## デバッグ表示

### コリジョンの可視化

エディタ上でコリジョン形状を表示できます。

![コリジョンデバッグ表示](/img/collision-example.webp)

*デバッグ表示を有効にすると、コリジョン形状がワイヤーフレームで可視化されます。*

### 対応コリジョン形状

| 形状 | デバッグ表示 | バージョン |
|-----|-------------|----------|
| Sphere | ワイヤーフレーム球 | - |
| Capsule | ワイヤーフレームカプセル | - |
| Tapered Capsule | ワイヤーフレームテーパードカプセル | v1.22.0で追加 |
| Planar | 平面グリッド | v1.20.0で改善 |
| Box | ワイヤーフレームボックス | v1.20.0で追加 |

![Debug Draw改善](/img/features/debug-draw-box-plane.png)

*Box LimitとPlanar Limitのデバッグ表示（v1.20.0）です。*

### ボーンチェーンの確認

物理が適用されているボーンを視覚的に確認できます。AnimGraphでKawaiiPhysicsノードを選ぶと、Animation Blueprint（AnimBP）のプレビューにボーン、コリジョン、角度制限などが表示されます。

表示する項目は、Detailsの **デバッグ表示** のボタンで切り替えます。緑のボタンが表示中の項目です。

![Detailsのデバッグ表示。CommonにBone、Length Rate、Limit Angle、CollisionにSphere、Capsule、Box、Plane、Tapered Capsule、AdvancedにSync Bone、Bone Constraint、External Forceのボタンが並んでいる](/img/editor/debug-display-toggles-ja.webp)

*Tapered Capsuleのボタンはv1.22.0で追加されました。*

| ボタン | 表示する内容 |
|--------|------------|
| Bone | 物理が適用されているボーン |
| Length Rate | 各ボーンの `RootBone` からの長さの割合（0〜1）。[カーブ](/docs/features/curve-editor#reading-the-curve)の横軸と同じ値 |
| Limit Angle | 角度制限の範囲 |
| Sphere / Capsule / Box / Plane / Tapered Capsule | 各形状のコリジョン |
| Sync Bone | Sync Boneの設定 |
| Bone Constraint | ボーン拘束のペア |
| External Force | 外力の向き |

### GameplayTagによるフィルタリング {#gameplaytag-filtering}

:::tip バージョン情報
v1.17.0で追加、v1.20.0で強化
:::

GameplayTagを使用してデバッグ表示の対象をフィルタリングできます。多数のキャラクターがいるシーンで、特定のキャラクターだけをデバッグ表示したいときに便利です。

![Filter Tag](/img/features/filter-tag.png)

*GameplayTagによるフィルタリング設定です。*

## よくある問題

### ボーンが動かない

**原因1**: Root Boneの設定ミス

- Root Bone自体には物理が適用されません。
- 子ボーンが存在するか確認してください。

**原因2**: パラメータが極端

```cpp
// Stiffnessが高すぎる
Stiffness = 1.0f; // ほぼ動かない

// 適切な値
Stiffness = 0.05f;
```

### ボーンが暴れる

**原因**: Dampingが低すぎる

```cpp
// 収束しない
Damping = 0.0f;

// 適切な値
Damping = 0.1f;
```

### 体を貫通する

**原因**: コリジョンが設定されていない、または小さすぎる

- コリジョンのサイズを確認してください。
- Driving Boneが正しいか確認してください。

### パフォーマンス低下

- ボーン数を確認してください。
- コリジョン数を確認してください。
- 詳しくは [パフォーマンス最適化](/docs/advanced/performance) を参照してください。

## コンソールコマンド

実行中のデバッグや調査には、以下のコンソール変数・コマンドを利用できます。

```bash
# デバッグ描画を有効化
a.AnimNode.KawaiiPhysics.Debug 1

# 実行中のノードの主な設定をログへ出力（v1.22.0で追加）
p.KawaiiPhysics.DumpNodes

# 処理負荷の統計を表示
stat Anim
```

KawaiiPhysicsの統計は `STATGROUP_Anim` に含まれます。`stat Anim` を実行し、表示された一覧で `KawaiiPhysics_` から始まる項目を確認してください。その他のデバッグ用 CVar や詳細は [コンソールコマンド / 変数](/docs/advanced/console-variables) を参照してください。

## ログ出力

コンソールから以下のコマンドを実行すると、`LogKawaiiPhysics` カテゴリの詳細ログを有効化できます。

```bash
# 詳細ログを有効化
Log LogKawaiiPhysics Verbose
```

## 問題報告

解決しない場合は [GitHub Issues](https://github.com/pafuhana1213/KawaiiPhysics/issues) で報告してください。

報告時に含める情報:
- UEバージョン
- KawaiiPhysicsバージョン
- 再現手順
- スクリーンショット / 動画
