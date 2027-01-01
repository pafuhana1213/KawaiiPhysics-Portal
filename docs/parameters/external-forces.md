---
sidebar_position: 5
title: "外力パラメータ"
---

# 外力パラメータ

<!-- AUTO-GENERATED: このページはソースコードから自動生成されます -->

外部から適用される力（外力）に関するパラメータです。

[ソースを見る](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## Gravity

### Gravity

**重力** - ボーンに適用される重力ベクトルです。

| プロパティ | 値 |
|-----------|-----|
| 型 | FVector |
| デフォルト | (0, 0, 0) |
| カテゴリ | Force |

```cpp
// 下向きの重力を適用（cm/s^2）
Gravity = FVector(0, 0, -980.0f);

// bUseDefaultGravityZProjectSetting = true のときは向きだけを指定し、
// 大きさはプロジェクト設定の DefaultGravityZ（絶対値）が掛かる
Gravity = FVector(0, 0, -1.0f);
```

録画は [風と外力](/docs/features/wind-and-forces#重力) を参照してください。

### bUseLegacyGravity

**旧版の重力との互換設定** - 旧版（v1.19以前）の重力の挙動に合わせるための互換設定です。新規のセットアップでは `false` のまま使います。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | false |
| カテゴリ | Force（AdvancedDisplay） |

| 値 | 説明 |
|-----|------|
| true | 従来互換（位置に 0.5 * Gravity * dt^2 を加算） |
| false | AnimDynamics互換（速度に Gravity * dt を加算してから位置更新） |

v1.22でDetailsの詳細項目（AdvancedDisplay）に移りました（公式サンプルプロジェクトにはこの設定の専用展示はありません）。詳しくは [風と外力](/docs/features/wind-and-forces#legacy-gravity) を参照してください。

### bUseDefaultGravityZProjectSetting

**プロジェクト設定の重力使用** - `Gravity` ベクトルにプロジェクト設定の `DefaultGravityZ`（絶対値）を乗算するフラグです。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | false |
| カテゴリ | Force |

### bUseWorldSpaceGravity

**ワールド空間重力** - 重力をワールド座標系で扱うかどうかのフラグです。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | true |
| カテゴリ | Force |

## Wind

### bEnableWind

**風の有効化** - 外力として WindDirectionalSource の影響を受けるかどうかのフラグです。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | false |
| カテゴリ | Force |

### WindScale

**風のスケール** - WindDirectionalSource による風の影響度です。同じレベルの Cloth や SpeedTree と風の強さのバランスを合わせたい場合などに調整します。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 1.0 |
| 編集条件 | `bEnableWind == true` |
| カテゴリ | Force |

![Wind External Force](/img/features/wind-externalforce.png)

*Wind Directional Source との連携イメージです。*

:::note
`WindScale` は `bEnableWind` が `true` の場合のみ有効です。
:::

### WindDirectionNoiseAngle

**風方向ノイズ** - WindDirectionalSource による風方向に与えるノイズ（角度）です。風向きにランダムなゆらぎを与え、機械的な揺れを和らげます。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 0.0 |
| 単位 | 度 |
| 範囲 | 0 以上 |
| 編集条件 | `bEnableWind == true` |
| カテゴリ | Force |

## Simple External Force

### SimpleExternalForce

**単純な外力ベクトル** - 任意の方向へボーンを押します。毎ステップ、位置に `SimpleExternalForce * DeltaTime` を加えます。Verlet積分のため、加えた変位は次のステップの速度にも残り、一定の向きに押し続ける力として働きます（[画像](/docs/features/wind-and-forces#simpleexternalforce直接プロパティ)）。

| プロパティ | 値 |
|-----------|-----|
| 型 | FVector |
| デフォルト | (0, 0, 0) |
| カテゴリ | Force&#124;External Force |

### bUseWorldSpaceSimpleExternalForce

**ワールド空間外力** - 単純な外力をワールド座標系で扱うかどうかのフラグです。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | true |
| カテゴリ | Force&#124;External Force |

## External Force プリセット

:::tip バージョン情報
v1.16.0で追加
:::

![External Forceプリセットシステム](/img/generated/external-force-presets.svg)

*プリセットの種類と適用フローです。*

![External Force設定1](/img/features/externalforce-settings1.png)

![External Force設定2](/img/features/externalforce-settings2.png)

![External Forceデモ](/img/features/externalforce-demo.webp)

*External Force プリセットによる揺れの制御例です。*

### ExternalForces

**外力プリセット（Instanced Struct）** - 外力のプリセット配列です。C++で独自のプリセットを追加できます。

```cpp
UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Force|External Force",
    meta = (BaseStruct = "/Script/KawaiiPhysics.KawaiiPhysics_ExternalForce", ExcludeBaseStruct))
TArray<FInstancedStruct> ExternalForces;
```

### CustomExternalForces（実験的機能）

**カスタム外力（Instanced Property）** - Blueprint・C++で独自のプリセットを追加できます。

```cpp
UPROPERTY(EditAnywhere, BlueprintReadWrite, Instanced, Category = "Force|External Force",
    meta=(DisplayName="CustomExternalForces(EXPERIMENTAL)"))
TArray<TObjectPtr<UKawaiiPhysics_CustomExternalForce>> CustomExternalForces;
```

:::warning
この機能は実験段階のため、動作が不安定な場合があります。AnimNode をクリックするか、Animation Blueprint をコンパイルしないと正常に動作しないことがあります。
:::

## タグ

### KawaiiPhysicsTag

**フィルタリング用タグ** - External Force などで使用するフィルタリング用の GameplayTag です。

| プロパティ | 値 |
|-----------|-----|
| 型 | FGameplayTag |
| カテゴリ | Tag |

![Filter Tag](/img/features/filter-tag.png)

*GameplayTag によるフィルタリング設定です。*

```cpp
// タグを使用した外力の適用
FGameplayTagContainer FilterTags;
FilterTags.AddTag(FGameplayTag::RequestGameplayTag("KawaiiPhysics.Hair"));
UKawaiiPhysicsLibrary::AddExternalForcesOnComponent(MeshComp, ExternalForces, Owner, FilterTags);
```

## AnimNotifyによる外力制御

:::tip バージョン情報
v1.17.0で追加
:::

AnimNotifyを使用してアニメーション中に外力を制御できます。

![AnimNotifyState External Force](/img/features/animnotify-externalforce.webp)

*AnimNotifyState による外力の適用例です。*

## ランタイム制御・Blueprint API

外力はBlueprintから動的に追加・除去できます（`AddExternalForce` / `AddExternalForcesOnComponent` / `RemoveExternalForcesOnComponent`）。

![Blueprint Nodes](/img/features/bp-externalforce-nodes.png)

*Blueprint 用の外力制御ノードです。*

手順とシグネチャは以下を参照してください。

- 使い方の流れ: [ランタイム制御](/docs/advanced/runtime-control)
- 全関数の一覧: [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library#external-force-api)

## 関連ページ

このページは外力パラメータの**リファレンス**です。実際の使い方は以下のガイドを参照してください。

- [風と外力](/docs/features/wind-and-forces) — 風・重力・外力の基本的な使い方（入門）
- [外力プリセット](/docs/features/external-force-presets) — Basic / Curve / Gravity / Wind プリセットの詳細
- [カスタム重力](/docs/advanced/custom-gravity) — 重力方向のカスタマイズ
- [AnimNotify](/docs/features/animnotify) — アニメーション中の外力制御
