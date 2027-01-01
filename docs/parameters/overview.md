---
sidebar_position: 1
title: "パラメータ概要"
description: "KawaiiPhysicsの全パラメータ一覧。物理、コリジョン、リミット、外力の設定リファレンス。"
---

# パラメータ概要

<!-- AUTO-GENERATED: このページはソースコードから自動生成されます -->

KawaiiPhysicsノードで設定可能なパラメータの概要です。

![パラメータカテゴリ全体像](/img/generated/parameter-categories-map.svg)

*主要パラメータを Physics / Collision / Limits / External Forces の4カテゴリで整理した全体像です。*

## パラメータカテゴリ

| カテゴリ | 説明 |
|---------|------|
| [Physics](/docs/parameters/physics) | 物理演算の基本パラメータ |
| [Collision](/docs/parameters/collision) | コリジョン設定 |
| [Limits](/docs/parameters/limits) | 角度・移動制限 |
| [External Forces](/docs/parameters/external-forces) | 風・重力などの外力 |

## クイックリファレンス

### よく使うパラメータ

| パラメータ | 掲載ページ | 説明 |
|-----------|-----------|------|
| Root Bone | [Physics](/docs/parameters/physics) | 物理を適用するボーンチェーンの親 |
| Damping | [Physics](/docs/parameters/physics) | 減衰係数 |
| Stiffness | [Physics](/docs/parameters/physics) | 剛性 |
| Radius | [Physics](/docs/parameters/physics) | ボーン半径 |
| Gravity | [External Forces](/docs/parameters/external-forces) | 重力方向と強度 |

### デフォルト値

```cpp
// AnimNode_KawaiiPhysics.h より
Damping = 0.1f;
Stiffness = 0.05f;
Radius = 3.0f;  // 表示名: Collision Radius
```

## Data Assetによる管理

**KawaiiPhysicsLimitsDataAsset** は、球・カプセル・テーパードカプセル・ボックス・平面のコリジョン設定と、編集に使うSkeletonを保存します。Damping、Stiffness、Gravityなどのノード設定は保存しません。

BoneConstraintには [専用のData Asset](/docs/features/data-assets#boneconstraintsdataasset)、ノード設定には [設定プリセット](/docs/features/settings-presets)、外力には [外力プリセット](/docs/features/external-force-presets) を使います。
