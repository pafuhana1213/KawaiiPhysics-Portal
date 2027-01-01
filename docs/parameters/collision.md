---
sidebar_position: 3
title: "コリジョンパラメータ"
---

# コリジョンパラメータ

<!-- AUTO-GENERATED: このページはソースコードから自動生成されます -->

コリジョン（衝突判定）に関するパラメータです。

:::tip このページについて
ここは**コリジョンパラメータの網羅的なリファレンス**です。実際の設定手順や形状の選び方は [コリジョン設定ガイド](/docs/features/collision-setup)、複数メッシュ間での共有は [共有コリジョン](/docs/features/shared-collision) を参照してください。
:::

## コリジョンタイプ

KawaiiPhysicsでは以下の5種類のコリジョン形状をサポートしています。

| タイプ | 説明 |
|-------|------|
| Spherical | 球体コリジョン |
| Capsule | カプセルコリジョン |
| Tapered Capsule | テーパードカプセルコリジョン（v1.22.0で追加） |
| Box | ボックスコリジョン |
| Planar | 平面コリジョン |

形状ごとの当たり方は [コリジョン設定](/docs/features/collision-setup#コリジョンの種類) の録画で確認できます。テーパードカプセルの詳細は[後述](#tapered-capsule)します。

## FCollisionLimitBase（共通プロパティ）

すべてのコリジョンタイプに共通する基本プロパティです。

| プロパティ | 型 | 説明 |
|-----------|-----|------|
| DrivingBone | FBoneReference | コリジョンを追従させるボーン |
| OffsetLocation | FVector | ボーンからのオフセット位置（デフォルト: ZeroVector） |
| OffsetRotation | FRotator | ボーンからのオフセット回転（デフォルト: ZeroRotator、範囲: -360〜360） |

## FSphericalLimit（球体コリジョン）

球形の衝突判定を追加します。

```cpp
UPROPERTY(EditAnywhere, Category = "Limits")
TArray<FSphericalLimit> SphericalLimits;
```

### プロパティ

| 名前 | 型 | デフォルト | 説明 |
|-----|-----|-----------|------|
| Radius | float | 5.0 | 球の半径（0以上） |
| LimitType | ESphericalLimitType | Outer | 内側/外側の制限タイプ |

### ESphericalLimitType

| 値 | 説明 |
|-----|------|
| Inner | 球の内側に制限（ボーンを球の内側に押し込む） |
| Outer | 球の外側に制限（ボーンを球から押し出す） |

![Limit Typeの比較](/img/generated/collision-limit-type.svg)

*Inner（内側制限）とOuter（外側制限）の違いです。*

## FCapsuleLimit（カプセルコリジョン）

カプセル形状の衝突判定を追加します。

```cpp
UPROPERTY(EditAnywhere, Category = "Limits")
TArray<FCapsuleLimit> CapsuleLimits;
```

### プロパティ

| 名前 | 型 | デフォルト | 説明 |
|-----|-----|-----------|------|
| Radius | float | 5.0 | カプセルの半径（0以上） |
| Length | float | 10.0 | カプセルの長さ（0以上） |

## FTaperedCapsuleLimit（テーパードカプセル） {#tapered-capsule}

:::tip バージョン情報
v1.22.0で追加
:::

両端で半径が異なるカプセル形状の衝突判定を追加します。Simple World Collision の取り込みに加え、ノードの `Collision > Tapered Capsule Collision`、Limits DataAsset、PhysicsAsset 由来の設定でも使えます。

### プロパティ

| 名前 | 型 | デフォルト | 説明 |
|-----|-----|-----------|------|
| Radius0 | float | 5.0 | 形状ローカル +Z 端の半径（cm、0以上） |
| Radius1 | float | 5.0 | 形状ローカル -Z 端の半径（cm、0以上） |
| Length | float | 10.0 | 両端の球の中心間距離（cm、0以上。全長ではない） |

他のコリジョンと同様に、`DrivingBone` とオフセット位置・回転で配置します。`Radius0` と `Radius1` が等しい場合は通常のカプセルとして扱われます。半径・長さは 0 以上にクランプされ、`Length <= abs(Radius0 - Radius1)`（実装上は微小な許容差を加算）のときは小さい端球が大きい端球に包含されるため、大きい端球1つとして扱われます。衝突判定・編集表示・デバッグ表示のすべてでこの同じ条件が使われます。

通常の押し出し判定では、軸線分上の最近点で半径を線形補間します。Chaos の形状との完全な接触の一致は保証されないため、強いテーパーや細い部位では実際の当たり方を確認してください。Simple World Collision への変換では Query 対応形状を使用し、Cloth 用の Width / 片面衝突属性は扱いません。[Mirror Data Table for Collision](/docs/features/collision-mirroring) では、端点の意味に合わせて必要に応じて `Radius0` と `Radius1` が交換されます。

詳しい配置手順や図解は [コリジョン設定（テーパードカプセル）](/docs/features/collision-setup#tapered-capsule) を参照してください。

## FBoxLimit（ボックスコリジョン）

ボックス形状の衝突判定を追加します。

```cpp
UPROPERTY(EditAnywhere, Category = "Limits")
TArray<FBoxLimit> BoxLimits;
```

### プロパティ

| 名前 | 型 | デフォルト | 説明 |
|-----|-----|-----------|------|
| Extent | FVector | (5.0, 5.0, 5.0) | ボックスのエクステント（各軸の半分のサイズ） |

## FPlanarLimit（平面コリジョン）

平面による衝突判定を追加します。

```cpp
UPROPERTY(EditAnywhere, Category = "Limits")
TArray<FPlanarLimit> PlanarLimits;
```

### プロパティ

| 名前 | 型 | デフォルト | 説明 |
|-----|-----|-----------|------|
| Plane | FPlane | (0, 0, 0, 0) | 平面の定義 |

## Data Assetからの読み込み

### LimitsDataAsset

コリジョン設定をData Assetから読み込むことができます。別のAnimNodeやAnimation Blueprintで設定を流用したい場合に推奨されます。

```cpp
UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Limits")
TObjectPtr<UKawaiiPhysicsLimitsDataAsset> LimitsDataAsset;
```

### PhysicsAssetForLimits

Physics Assetからコリジョン設定を読み込むこともできます。エディタ上の表示名は **コリジョン用Physics Asset**（英語UIでは Physics Asset for Collision）です。設定例と録画は [コリジョン設定](/docs/features/collision-setup#physicsasset) を参照してください。

```cpp
UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Limits")
TObjectPtr<UPhysicsAsset> PhysicsAssetForLimits;
```

:::warning
このノードが揺らすボーンに付いたボディも取り込むため、揺れもの自身が押し出されることがあります。その場合は、そのボディを除いたPhysicsAssetを使ってください。
:::

## World Collision

### bAllowWorldCollision

**ワールドコリジョン** - レベル上の各コリジョンとの判定を行うフラグです。エディタ上の表示名は **World Collisionを許可** です。録画は [コリジョン設定](/docs/features/collision-setup#world-collision) を参照してください。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | false |

:::warning
有効にすると物理処理の負荷が大幅に上がります。
:::

### bIgnoreSelfComponent

**自己コリジョン無視** - World Collision で、自身の SkeletalMeshComponent が持つコリジョン（PhysicsAsset）を無視するフラグです。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | true |
| 編集条件 | `bAllowWorldCollision == true` |

### IgnoreBones

**無視ボーン** - World Collision で、自身の SkeletalMeshComponent が持つコリジョン（PhysicsAsset）から無視するボーンを指定します。

| プロパティ | 値 |
|-----------|-----|
| 型 | TArray\<FBoneReference\> |
| 編集条件 | `bIgnoreSelfComponent == false` |

### IgnoreBoneNamePrefix

**無視ボーン名プレフィックス** - World Collision で、自身の SkeletalMeshComponent が持つコリジョン（PhysicsAsset）から無視するボーン名のプレフィックスを指定します。

| プロパティ | 値 |
|-----------|-----|
| 型 | TArray\<FName\> |
| 編集条件 | `bIgnoreSelfComponent == false` |

### bOverrideCollisionParams

**コリジョンパラメータオーバーライド** - SkeletalMeshComponent が持つコリジョン設定の代わりに、独自のコリジョン設定を World Collision で使用する場合に有効にします。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | false |

## Shared Collision（共有コリジョン）

複数の KawaiiPhysics ノードが、1つのコリジョン形状セットを共有するための設定です。同一 Actor/ChildActor ファミリー内の別メッシュ間でコリジョンを共有できます。詳しくは [Shared Collision](/docs/features/shared-collision) を参照してください。

### bSharedCollisionSource

**コリジョンの公開** - このノードのコリジョンを同じActor/ChildActorファミリー内の KawaiiPhysics に共有します（Source として動作）。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | false |
| カテゴリ | Limits&#124;Shared Collision |

### bUseSharedCollision

**共有コリジョンの使用** - 同じファミリー内の Source ノードが公開したコリジョンを使用します（Target として動作）。Source とは排他です。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | false |
| 編集条件 | `!bSharedCollisionSource` |
| カテゴリ | Limits&#124;Shared Collision |

### SharedCollisionGroupTag

**グループタグ** - 共有コリジョンのグループを識別する GameplayTag です。Source / Target 両方で同じタグを使用します。

| プロパティ | 値 |
|-----------|-----|
| 型 | FGameplayTag |
| 編集条件 | `bSharedCollisionSource &#124;&#124; bUseSharedCollision` |
| カテゴリ | Limits&#124;Shared Collision |

:::tip
同じAnimGraph内で同一フレームのコリジョンを使うには、Source ノードを Target ノードより先に評価される位置へ配置してください。
:::

## コリジョンソースタイプ

コリジョンの設定元を示す列挙型です。

```cpp
UENUM()
enum class ECollisionSourceType : uint8
{
    AnimNode,      // AnimNodeで設定された値を使用
    DataAsset,     // DataAssetで設定された値を使用
    PhysicsAsset,  // PhysicsAssetで設定された値を使用
};
```

:::tip
Data Assetを使用することで、複数のAnimNodeやAnimation Blueprint間でコリジョン設定を共有できます。
:::

詳しくは [Data Assets](/docs/features/data-assets) を参照してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [Physics Asset Editor](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/physics-asset-editor-in-unreal-engine) — Skeletal Meshに使うPhysicsAssetと形状編集の入口を確認できます（UE 5.8）。
