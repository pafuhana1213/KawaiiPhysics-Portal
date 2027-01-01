---
sidebar_position: 1
title: "パラメータ概要"
description: "KawaiiPhysicsの全パラメータ一覧。物理、コリジョン、リミット、外力の設定リファレンス。"
---

# パラメータ概要

<!-- AUTO-GENERATED: このページはソースコードから自動生成されます -->

<FeatureLead audience="リファレンス">
KawaiiPhysics ノードで設定可能な全パラメータの目次と早見表です。目的別の調整手順は <Link to="/docs/guides">ガイド一覧</Link> をご覧ください。
</FeatureLead>

## パラメータカテゴリ

<DocCardGrid columns={2}>
  <DocCard
    to="/docs/parameters/physics"
    eyebrow="Physics"
    title="物理パラメータ"
    description="Damping・Stiffness・角度制限・シミュレーション空間・ボーン構成・細分化・ウォームアップ・カーブ設定。"
  />
  <DocCard
    to="/docs/parameters/collision"
    eyebrow="Collision"
    title="コリジョンパラメータ"
    description="球・カプセル・テーパードカプセル・ボックス・平面、Data Asset / PhysicsAsset 読み込み、World / Shared Collision。"
  />
  <DocCard
    to="/docs/parameters/limits"
    eyebrow="Limits"
    title="リミットパラメータ"
    description="Bone Constraint（ボーン間拘束）、Sync Bone（移動同期）、角度制限、制限用 Data Asset。"
  />
  <DocCard
    to="/docs/parameters/external-forces"
    eyebrow="External Forces"
    title="外力パラメータ"
    description="重力・風（WindDirectionalSource）・単純外力・External Force プリセット・フィルタリング用タグ。"
  />
</DocCardGrid>

<details>
<summary>パラメータカテゴリ全体マップを見る</summary>

![パラメータカテゴリ全体像](/img/generated/parameter-categories-map.svg)

*主要パラメータを Physics / Collision / Limits / External Forces の4カテゴリで整理した全体像です。*

</details>

## よく使うパラメータ早見表

| パラメータ | 掲載ページ | 型 | デフォルト | 役割 |
|---|---|---|---|---|
| `RootBone` | [物理パラメータ](/docs/parameters/physics#rootbone) | `FBoneReference` | — | 物理を適用するボーンチェーンの親 |
| `Damping` | [物理パラメータ](/docs/parameters/physics#damping) | `float` | `0.1` | 揺れの収まりやすさ（減衰係数） |
| `Stiffness` | [物理パラメータ](/docs/parameters/physics#stiffness) | `float` | `0.05` | 元ポーズへの戻りやすさ（剛性） |
| `Radius` | [物理パラメータ](/docs/parameters/physics#radius) | `float` | `3.0` | コリジョン判定用のボーン半径（UI名: Collision Radius） |
| `LimitAngle` | [物理パラメータ](/docs/parameters/physics#limitangle) | `float` | `0.0` | 円錐での回転制限角度（度、`0` は無制限） |
| `Gravity` | [外力パラメータ](/docs/parameters/external-forces#gravity) | `FVector` | `(0, 0, 0)` | 重力方向と強度 |

## Data Asset / プリセットによる管理

用途に応じて設定をアセット化し、複数の AnimNode や Animation Blueprint 間で共有できます。

| アセット | 保存対象 | 詳細 |
|---|---|---|
| `UKawaiiPhysicsLimitsDataAsset` | 球・カプセル・テーパードカプセル・ボックス・平面のコリジョン設定と編集用 Skeleton（`Damping`・`Stiffness`・`Gravity` などのノード設定は保存しない） | [Data Assets](/docs/features/data-assets) |
| `UKawaiiPhysicsBoneConstraintsDataAsset` | Bone Constraint のボーンペア設定 | [BoneConstraintsDataAsset](/docs/features/data-assets#boneconstraintsdataasset) |
| `UKawaiiPhysicsPresetDataAsset` | ノードの物理・シミュレーション設定一式 | [設定プリセット](/docs/features/settings-presets) |
| External Force プリセット | Basic / Curve / Gravity / Procedural Wind などの外力設定 | [外力プリセット](/docs/features/external-force-presets) |
