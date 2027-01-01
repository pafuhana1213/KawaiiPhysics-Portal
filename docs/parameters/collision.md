---
sidebar_position: 3
title: "コリジョンパラメータ"
description: "KawaiiPhysicsノードのコリジョン形状（球・カプセル・テーパードカプセル・ボックス・平面）、Data Asset / PhysicsAsset 読み込み、World Collision、Shared Collision のリファレンス。"
---

# コリジョンパラメータ

<!-- AUTO-GENERATED: このページはソースコードから自動生成されます -->

<FeatureLead audience="リファレンス">
KawaiiPhysics ノードの衝突判定（ローカル形状・外部ソース・World Collision・Shared Collision）に関する全パラメータ仕様です。実践的な配置手順は <Link to="/docs/features/collision-setup">コリジョン設定ガイド</Link>、複数メッシュ間での共有は <Link to="/docs/features/shared-collision">共有コリジョン</Link> をご覧ください。
</FeatureLead>

[ソースコードを見る（AnimNode_KawaiiPhysics.h）](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## パラメータ早見表

### コリジョン形状・ソース

| パラメータ | 型 | デフォルト | 役割 |
|---|---|---|---|
| [`SphericalLimits`](#fsphericallimit球体コリジョン) | `TArray<FSphericalLimit>` | — | 球体コリジョン（内側/外側の制限に対応） |
| [`CapsuleLimits`](#fcapsulelimitカプセルコリジョン) | `TArray<FCapsuleLimit>` | — | カプセルコリジョン |
| [`TaperedCapsuleLimits`](#tapered-capsule) <VersionBadge>v1.22+</VersionBadge> | `TArray<FTaperedCapsuleLimit>` | — | 両端で半径が異なるテーパードカプセル |
| [`BoxLimits`](#fboxlimitボックスコリジョン) | `TArray<FBoxLimit>` | — | ボックスコリジョン |
| [`PlanarLimits`](#fplanarlimit平面コリジョン) | `TArray<FPlanarLimit>` | — | 平面コリジョン |
| [`LimitsDataAsset`](#limitsdataasset) | `TObjectPtr<UKawaiiPhysicsLimitsDataAsset>` | `nullptr` | コリジョン設定を読み込む Data Asset |
| [`PhysicsAssetForLimits`](#physicsassetforlimits) | `TObjectPtr<UPhysicsAsset>` | `nullptr` | コリジョンソースとして取り込む Physics Asset |

### World Collision / Shared Collision

| パラメータ | 型 | デフォルト | 役割 |
|---|---|---|---|
| [`bAllowWorldCollision`](#ballowworldcollision) | `bool` | `false` | レベル上のコリジョンとの衝突判定を有効化（高負荷） |
| [`bIgnoreSelfComponent`](#bignoreselfcomponent) | `bool` | `true` | World Collision で自身コンポーネントの PhysicsAsset を無視 |
| [`IgnoreBones`](#ignorebones) | `TArray<FBoneReference>` | — | 自身の PhysicsAsset から無視するボーン |
| [`IgnoreBoneNamePrefix`](#ignorebonenameprefix) | `TArray<FName>` | — | 自身の PhysicsAsset から無視するボーン名プレフィックス |
| [`bOverrideCollisionParams`](#boverridecollisionparams) | `bool` | `false` | World Collision で独自のコリジョン設定を使用 |
| [`bSharedCollisionSource`](#bsharedcollisionsource) | `bool` | `false` | 同一ファミリー内へコリジョンを公開（Source） |
| [`bUseSharedCollision`](#busesharedcollision) | `bool` | `false` | 公開済み共有コリジョンを使用（Target、Source と排他） |
| [`SharedCollisionGroupTag`](#sharedcollisiongrouptag) | `FGameplayTag` | — | 共有コリジョンのグループ識別タグ |

形状ごとの当たり方は [コリジョン設定（コリジョンの種類）](/docs/features/collision-setup#コリジョンの種類) の録画で確認できます。

---

## FCollisionLimitBase（全形状の共通プロパティ）

すべてのコリジョン形状が継承する共通配置プロパティです。

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `DrivingBone` | `FBoneReference` | — | コリジョンを追従させるボーン |
| `OffsetLocation` | `FVector` | `ZeroVector` | ボーンからのオフセット位置 |
| `OffsetRotation` | `FRotator` | `ZeroRotator` | ボーンからのオフセット回転（範囲: `-360〜360`） |

---

## コリジョン形状

### FSphericalLimit（球体コリジョン）

<ParamMeta type="TArray<FSphericalLimit>" category="Limits" />

球形の衝突判定を追加します。

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `Radius` | `float` | `5.0` | 球の半径（`0` 以上） |
| `LimitType` | `ESphericalLimitType` | `Outer` | `Outer`: 球の外側へ押し出す / `Inner`: 球の内側へ押し込む |

<details>
<summary>C++ 宣言・LimitType 比較図を見る</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Limits")
TArray<FSphericalLimit> SphericalLimits;
```

![Limit Typeの比較](/img/generated/collision-limit-type.svg)

*Inner（内側制限）と Outer（外側制限）の違いです。*

</details>

### FCapsuleLimit（カプセルコリジョン）

<ParamMeta type="TArray<FCapsuleLimit>" category="Limits" />

カプセル形状の衝突判定を追加します。

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `Radius` | `float` | `5.0` | カプセルの半径（`0` 以上） |
| `Length` | `float` | `10.0` | カプセルの長さ（`0` 以上） |

<details>
<summary>C++ 宣言を見る</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Limits")
TArray<FCapsuleLimit> CapsuleLimits;
```

</details>

### FTaperedCapsuleLimit（テーパードカプセル） {#tapered-capsule}

<ParamMeta type="TArray<FTaperedCapsuleLimit>" category="Limits" since="v1.22.0+" />

両端で半径が異なるカプセル形状の衝突判定を追加します。Simple World Collision の取り込みに加え、ノードの `Collision > Tapered Capsule Collision`、Limits DataAsset、PhysicsAsset 由来の設定でも使えます。詳しい配置手順と図解は [コリジョン設定（テーパードカプセル）](/docs/features/collision-setup#tapered-capsule) を参照してください。

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `Radius0` | `float` | `5.0` | 形状ローカル `+Z` 端の半径（cm、`0` 以上） |
| `Radius1` | `float` | `5.0` | 形状ローカル `-Z` 端の半径（cm、`0` 以上） |
| `Length` | `float` | `10.0` | 両端の球の中心間距離（cm、`0` 以上。全長ではない） |

<details>
<summary>詳細仕様（退化条件・補間・Simple World Collision・ミラーリング）</summary>

- **配置と退化条件**: 他のコリジョンと同様に `DrivingBone` とオフセット位置・回転で配置します。`Radius0` と `Radius1` が等しい場合は通常のカプセルとして扱われます。半径・長さは `0` 以上にクランプされ、`Length <= abs(Radius0 - Radius1)`（実装上は微小な許容差を加算）のときは小さい端球が大きい端球に包含されるため、大きい端球1つとして扱われます。衝突判定・編集表示・デバッグ表示のすべてでこの同じ条件が使われます。
- **補間と Chaos との差異**: 通常の押し出し判定では、軸線分上の最近点で半径を線形補間します。Chaos の形状との完全な接触の一致は保証されないため、強いテーパーや細い部位では実際の当たり方を確認してください。
- **Simple World Collision / ミラーリング**: Simple World Collision への変換では Query 対応形状を使用し、Cloth 用の Width / 片面衝突属性は扱いません。[Mirror Data Table for Collision](/docs/features/collision-mirroring) では、端点の意味に合わせて必要に応じて `Radius0` と `Radius1` が交換されます。

</details>

### FBoxLimit（ボックスコリジョン）

<ParamMeta type="TArray<FBoxLimit>" category="Limits" />

ボックス形状の衝突判定を追加します。

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `Extent` | `FVector` | `(5.0, 5.0, 5.0)` | ボックスのエクステント（各軸の半サイズ） |

<details>
<summary>C++ 宣言を見る</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Limits")
TArray<FBoxLimit> BoxLimits;
```

</details>

### FPlanarLimit（平面コリジョン）

<ParamMeta type="TArray<FPlanarLimit>" category="Limits" />

平面による衝突判定を追加します。

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `Plane` | `FPlane` | `(0, 0, 0, 0)` | 平面の定義 |

<details>
<summary>C++ 宣言を見る</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Limits")
TArray<FPlanarLimit> PlanarLimits;
```

</details>

---

## Data Asset / Physics Asset からの読み込み

### LimitsDataAsset

<ParamMeta type="TObjectPtr<UKawaiiPhysicsLimitsDataAsset>" category="Limits" />

コリジョン設定を Data Asset から読み込みます。別の AnimNode や Animation Blueprint で設定を流用したい場合に推奨されます。詳しくは [Data Assets](/docs/features/data-assets) を参照してください。

### PhysicsAssetForLimits

<ParamMeta type="TObjectPtr<UPhysicsAsset>" displayName="コリジョン用Physics Asset（Physics Asset for Collision）" category="Limits" />

Physics Asset からコリジョン設定を読み込みます。設定例と録画は [コリジョン設定（PhysicsAsset）](/docs/features/collision-setup#physicsasset) を参照してください。

:::warning
このノードが揺らすボーンに付いたボディも取り込むため、揺れもの自身が押し出されることがあります。その場合は、そのボディを除いた PhysicsAsset を使ってください。
:::

<details>
<summary>C++ 宣言と ECollisionSourceType 定義を見る</summary>

```cpp
UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Limits")
TObjectPtr<UKawaiiPhysicsLimitsDataAsset> LimitsDataAsset;

UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Limits")
TObjectPtr<UPhysicsAsset> PhysicsAssetForLimits;

UENUM()
enum class ECollisionSourceType : uint8
{
    AnimNode,      // AnimNodeで設定された値を使用
    DataAsset,     // DataAssetで設定された値を使用
    PhysicsAsset,  // PhysicsAssetで設定された値を使用
};
```

</details>

---

## World Collision {#world-collision}

レベル上のコリジョンとの衝突判定に関する設定です。録画は [コリジョン設定（World Collision）](/docs/features/collision-setup#world-collision) を参照してください。

### bAllowWorldCollision

<ParamMeta type="bool" defaultValue="false" displayName="World Collisionを許可" category="Limits|World Collision" />

レベル上の各コリジョンとの判定を行うフラグです。

:::warning
有効にすると物理処理の負荷が大幅に上がります。
:::

### bIgnoreSelfComponent

<ParamMeta type="bool" defaultValue="true" category="Limits|World Collision" />

`bAllowWorldCollision == true` で編集可能。World Collision で、自身の SkeletalMeshComponent が持つコリジョン（PhysicsAsset）を無視します。

### IgnoreBones

<ParamMeta type="TArray<FBoneReference>" category="Limits|World Collision" />

`bIgnoreSelfComponent == false` で編集可能。自身の SkeletalMeshComponent の PhysicsAsset から無視するボーンを指定します。

### IgnoreBoneNamePrefix

<ParamMeta type="TArray<FName>" category="Limits|World Collision" />

`bIgnoreSelfComponent == false` で編集可能。自身の SkeletalMeshComponent の PhysicsAsset から無視するボーン名のプレフィックスを指定します。

### bOverrideCollisionParams

<ParamMeta type="bool" defaultValue="false" category="Limits|World Collision" />

SkeletalMeshComponent が持つコリジョン設定の代わりに、独自のコリジョン設定（`CollisionChannelSettings`）を World Collision で使用します。

---

## Shared Collision（共有コリジョン）

同一 Actor / ChildActor ファミリー内の別メッシュ間で、1つのコリジョン形状セットを共有する設定です。詳しくは [Shared Collision](/docs/features/shared-collision) を参照してください。

### bSharedCollisionSource

<ParamMeta type="bool" defaultValue="false" displayName="コリジョンの公開" category="Limits|Shared Collision" />

このノードのコリジョンを同じ Actor / ChildActor ファミリー内の KawaiiPhysics に共有します（Source として動作）。

### bUseSharedCollision

<ParamMeta type="bool" defaultValue="false" displayName="共有コリジョンの使用" category="Limits|Shared Collision" />

`!bSharedCollisionSource` で編集可能（Source とは排他）。同じファミリー内の Source ノードが公開したコリジョンを使用します（Target として動作）。

### SharedCollisionGroupTag

<ParamMeta type="FGameplayTag" displayName="グループタグ" category="Limits|Shared Collision" />

`bSharedCollisionSource || bUseSharedCollision` で編集可能。共有コリジョンのグループを識別する GameplayTag です。Source / Target 両方で同じタグを使用します。

:::tip
同じ AnimGraph 内で同一フレームのコリジョンを使うには、Source ノードを Target ノードより先に評価される位置へ配置してください。
:::

## 関連するUE公式ドキュメント {#ue-docs}

- [Physics Asset Editor](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/physics-asset-editor-in-unreal-engine) — Skeletal Mesh に使う PhysicsAsset と形状編集の入口を確認できます（UE 5.8）。
