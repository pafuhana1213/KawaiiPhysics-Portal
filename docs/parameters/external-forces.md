---
sidebar_position: 5
title: "外力パラメータ"
description: "KawaiiPhysicsノードの重力・風（WindDirectionalSource）・単純外力・外力プリセット・フィルタリング用タグのリファレンス。"
---

# 外力パラメータ

<!-- AUTO-GENERATED: このページはソースコードから自動生成されます -->

<FeatureLead audience="リファレンス">
KawaiiPhysics ノードへ外部から力を加えるパラメータ仕様一覧です。基本的な使い方は <Link to="/docs/features/wind-and-forces">風と外力ガイド</Link>、プリセットごとの設定は <Link to="/docs/features/external-force-presets">外力プリセット</Link> をご覧ください。
</FeatureLead>

[ソースコードを見る（AnimNode_KawaiiPhysics.h）](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## パラメータ早見表

| パラメータ | カテゴリ | 型 | デフォルト | 役割 |
|---|---|---|---|---|
| [`Gravity`](#gravity) | Force | `FVector` | `(0, 0, 0)` | ボーンに適用する重力ベクトル |
| [`bUseLegacyGravity`](#buselegacygravity) | Force (Advanced) | `bool` | `false` | v1.19 以前の重力挙動との互換設定 |
| [`bUseDefaultGravityZProjectSetting`](#busedefaultgravityzprojectsetting) | Force | `bool` | `false` | `Gravity` にプロジェクト設定の `DefaultGravityZ` 絶対値を乗算 |
| [`bUseWorldSpaceGravity`](#buseworldspacegravity) | Force | `bool` | `true` | 重力をワールド座標系で適用 |
| [`bEnableWind`](#benablewind) | Force | `bool` | `false` | `WindDirectionalSource` の影響を有効化 |
| [`WindScale`](#windscale) | Force | `float` | `1.0` | `WindDirectionalSource` の影響倍率 |
| [`WindDirectionNoiseAngle`](#winddirectionnoiseangle) | Force | `float` | `0.0` | 風向に与えるランダムなノイズ角度（度） |
| [`SimpleExternalForce`](#simpleexternalforce) | External Force | `FVector` | `(0, 0, 0)` | 毎ステップ一定方向へ押し続ける単純外力 |
| [`bUseWorldSpaceSimpleExternalForce`](#buseworldspacesimpleexternalforce) | External Force | `bool` | `true` | 単純外力をワールド座標系で適用 |
| [`ExternalForces`](#externalforces) <VersionBadge>v1.16+</VersionBadge> | External Force | `TArray<FInstancedStruct>` | — | Instanced Struct による外力プリセット配列 |
| [`CustomExternalForces`](#customexternalforces実験的機能) <VersionBadge variant="experimental">実験的機能</VersionBadge> | External Force | `TArray<TObjectPtr<UKawaiiPhysics_CustomExternalForce>>` | — | Blueprint / C++ 拡張用のカスタム外力配列 |
| [`KawaiiPhysicsTag`](#kawaiiphysicstag) | Tag | `FGameplayTag` | — | 外力適用・ランタイム制御時のフィルタリング用タグ |

---

## Gravity（重力）

### Gravity

<ParamMeta type="FVector" defaultValue="(0, 0, 0)" displayName="重力" category="Force" />

ボーンに適用される重力ベクトルです。録画は [風と外力（重力）](/docs/features/wind-and-forces#重力) を参照してください。

```cpp
// 下向きの重力を適用（cm/s^2）
Gravity = FVector(0, 0, -980.0f);

// bUseDefaultGravityZProjectSetting = true のときは向きだけを指定し、
// 大きさはプロジェクト設定の DefaultGravityZ（絶対値）が掛かる
Gravity = FVector(0, 0, -1.0f);
```

### bUseLegacyGravity

<ParamMeta type="bool" defaultValue="false" displayName="旧版の重力との互換設定" category="Force（AdvancedDisplay）" />

旧版（v1.19 以前）の重力挙動に合わせる互換設定です。新規セットアップでは `false` のままにします（v1.22 で AdvancedDisplay に移動。詳細は [風と外力（Legacy Gravity）](/docs/features/wind-and-forces#legacy-gravity)）。

| 値 | 計算方式 |
|---|---|
| `false` | AnimDynamics 互換（速度に `Gravity * dt` を加算してから位置更新） |
| `true` | 従来互換（位置に `0.5 * Gravity * dt^2` を加算） |

### bUseDefaultGravityZProjectSetting

<ParamMeta type="bool" defaultValue="false" displayName="プロジェクト設定の重力使用" category="Force" />

`Gravity` ベクトルにプロジェクト設定の `DefaultGravityZ`（絶対値）を乗算します。

### bUseWorldSpaceGravity

<ParamMeta type="bool" defaultValue="true" displayName="ワールド空間重力" category="Force" />

重力をワールド座標系で扱います（`false` でコンポーネント空間）。

---

## Wind（WindDirectionalSource 連携）

### bEnableWind

<ParamMeta type="bool" defaultValue="false" displayName="風の有効化" category="Force" />

レベル上の `WindDirectionalSource` の影響を受けるかどうかのフラグです。

### WindScale

<ParamMeta type="float" defaultValue="1.0" displayName="風のスケール" category="Force" />

`bEnableWind == true` で有効。`WindDirectionalSource` による風の影響度です。同じレベルの Cloth や SpeedTree と強さを合わせる際に調整します。

### WindDirectionNoiseAngle

<ParamMeta type="float" defaultValue="0.0" range="0.0 以上（度）" displayName="風方向ノイズ" category="Force" />

`bEnableWind == true` で有効。風向きに与えるランダムなゆらぎ角度（度）で、機械的な揺れを和らげます。

![Wind External Force](/img/features/wind-externalforce.png)

*Wind Directional Source との連携イメージです。*

---

## Simple External Force（単純外力）

### SimpleExternalForce

<ParamMeta type="FVector" defaultValue="(0, 0, 0)" displayName="単純な外力ベクトル" category="Force|External Force" />

任意の方向へボーンを押すベクトルです。毎ステップ、位置に `SimpleExternalForce * DeltaTime` を加算します。Verlet 積分のため加えた変位が次ステップの速度にも残り、一定の向きに押し続ける力として働きます（[画像](/docs/features/wind-and-forces#simpleexternalforce直接プロパティ)）。

### bUseWorldSpaceSimpleExternalForce

<ParamMeta type="bool" defaultValue="true" displayName="ワールド空間外力" category="Force|External Force" />

`SimpleExternalForce` をワールド座標系で扱います。

---

## External Force プリセット

### ExternalForces

<ParamMeta type="TArray<FInstancedStruct>" displayName="外力プリセット（Instanced Struct）" category="Force|External Force" since="v1.16.0+" />

外力プリセット（Basic / Curve / Gravity / Procedural Wind 等）の配列です。C++ で独自プリセットを追加できます。

### CustomExternalForces（実験的機能）

<ParamMeta type="TArray<TObjectPtr<UKawaiiPhysics_CustomExternalForce>>" displayName="CustomExternalForces(EXPERIMENTAL)" category="Force|External Force" />

<VersionBadge variant="experimental">実験的機能</VersionBadge> Blueprint・C++ で独自プリセットを追加できるオブジェクト型の配列です。

:::warning
実験段階のため、動作が不安定な場合があります。AnimNode をクリックするか、Animation Blueprint をコンパイルしないと正常に動作しないことがあります。
:::

<details>
<summary>C++ 宣言・プリセット設定画面とデモを見る</summary>

```cpp
UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Force|External Force",
    meta = (BaseStruct = "/Script/KawaiiPhysics.KawaiiPhysics_ExternalForce", ExcludeBaseStruct))
TArray<FInstancedStruct> ExternalForces;

UPROPERTY(EditAnywhere, BlueprintReadWrite, Instanced, Category = "Force|External Force",
    meta=(DisplayName="CustomExternalForces(EXPERIMENTAL)"))
TArray<TObjectPtr<UKawaiiPhysics_CustomExternalForce>> CustomExternalForces;
```

![External Forceプリセットシステム](/img/generated/external-force-presets.svg)

*プリセットの種類と適用フローです。*

![External Force設定1](/img/features/externalforce-settings1.png)

![External Force設定2](/img/features/externalforce-settings2.png)

![External Forceデモ](/img/features/externalforce-demo.webp)

*External Force プリセットによる揺れの制御例です。*

</details>

---

## タグ・AnimNotify・ランタイム API

### KawaiiPhysicsTag

<ParamMeta type="FGameplayTag" displayName="フィルタリング用タグ" category="Tag" />

External Force の適用やランタイム API で対象ノードを絞り込むための GameplayTag です。

![Filter Tag](/img/features/filter-tag.png)

```cpp
// タグを使用した外力の適用
FGameplayTagContainer FilterTags;
FilterTags.AddTag(FGameplayTag::RequestGameplayTag("KawaiiPhysics.Hair"));
UKawaiiPhysicsLibrary::AddExternalForcesOnComponent(MeshComp, ExternalForces, Owner, FilterTags);
```

### AnimNotify / ランタイム制御との連携

- **AnimNotify** <VersionBadge>v1.17.0+</VersionBadge>：アニメーション中の任意タイミングで外力を適用できます（[AnimNotify ガイド](/docs/features/animnotify)）。
- **Blueprint / C++ API**：`AddExternalForceWithExecResult` / `AddExternalForcesOnComponent` / `RemoveExternalForcesOnComponent` で動的に外力を追加・削除できます（[ランタイム制御](/docs/advanced/runtime-control) / [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library#external-force-api)）。

<details>
<summary>AnimNotify / Blueprint ノードの画面例を見る</summary>

![AnimNotifyState External Force](/img/features/animnotify-externalforce.webp)

*AnimNotifyState による外力の適用例です。*

![Blueprint Nodes](/img/features/bp-externalforce-nodes.png)

*Blueprint 用の外力制御ノードです。*

</details>

## 関連ページ

- [風と外力](/docs/features/wind-and-forces) — 風・重力・外力の基本的な使い方（入門）
- [外力プリセット](/docs/features/external-force-presets) — Basic / Curve / Gravity / Wind プリセットの詳細
- [カスタム重力](/docs/advanced/custom-gravity) — 重力方向のカスタマイズ
- [AnimNotify](/docs/features/animnotify) — アニメーション中の外力制御
