---
sidebar_position: 4
title: "リミットパラメータ"
description: "KawaiiPhysicsノードのBone Constraint（ボーン間拘束）、Sync Bone（移動同期）、角度制限、制限用Data Assetのリファレンス。"
---

# リミットパラメータ

<!-- AUTO-GENERATED: このページはソースコードから自動生成されます -->

<FeatureLead audience="リファレンス">
ボーン間の距離維持（Bone Constraint）、他ボーンからの移動同期（Sync Bone）、および回転角度制限に関する全パラメータ仕様です。実践的な使い方は <Link to="/docs/features/bone-constraint">Bone Constraint</Link>・<Link to="/docs/features/sync-bone">Sync Bone</Link>・<Link to="/docs/features/bone-subdivision">ボーン細分化</Link> をご覧ください。
</FeatureLead>

[ソースコードを見る（AnimNode_KawaiiPhysics.h）](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## パラメータ早見表

| パラメータ | カテゴリ | 型 | デフォルト | 役割 |
|---|---|---|---|---|
| [`BoneConstraintGlobalComplianceType`](#boneconstraintglobalcompliancetype) | Bone Constraint | `EXPBDComplianceType` | `Leather` | ボーン拘束の剛性マテリアルタイプ |
| [`BoneConstraintIterationCountBeforeCollision`](#boneconstraintiterationcountbeforecollision) | Bone Constraint | `int32` | `1` | コリジョン処理前の拘束反復回数 |
| [`BoneConstraintIterationCountAfterCollision`](#boneconstraintiterationcountaftercollision) | Bone Constraint | `int32` | `1` | コリジョン処理後の拘束反復回数 |
| [`bAutoAddChildDummyBoneConstraint`](#bautoaddchilddummyboneconstraint) | Bone Constraint | `bool` | `true` | 末端ボーンのダミーボーンにも拘束を自動追加 |
| [`BoneConstraints`](#boneconstraints) | Bone Constraint | `TArray<FModifyBoneConstraint>` | — | 拘束するボーンペアのリスト |
| [`BoneConstraintsDataAsset`](#boneconstraintsdataasset) | Bone Constraint | `TObjectPtr<UKawaiiPhysicsBoneConstraintsDataAsset>` | `nullptr` | ボーン拘束を読み込む Data Asset |
| [`SyncBones`](#syncbones) | Sync Bone | `TArray<FKawaiiPhysicsSyncBone>` | — | 同期元・同期先ボーンの設定リスト |
| [`LimitAngle`](#limitangle) | Angle Limit | `float` | `0.0` | 円錐での回転制限角度（`0` で無制限） |
| [`LimitAngleMode` / `PerAxisLimitAngle`](#limitanglemode-と-peraxislimitangle) <VersionBadge>v1.22+</VersionBadge> | Angle Limit | `Enum` / `Struct` | `Cone` / `±30°` | 親ボーン軸ごとの回転制限 |

---

## Bone Constraint {#bone-constraint}

ボーン間の距離を一定に維持する拘束設定です。スカートのように隣り合うチェーン同士の広がりや脚の突き抜けを防ぎたい場合に使用します。

<DocVideo
  src="/video/sample/bone-constraint.mp4"
  poster="/video/sample/bone-constraint.jpg"
  alt="拘束なしのスカートは脚が突き抜け、BoneConstraintsとSubdivisionを併用したスカートは裾が持ち上がって脚を通す録画"
  caption="公式サンプル展示 5.1：左（拘束なし）は脚がスカートを突き抜けます。右は BoneConstraints に BoneSubdivisionCount = 1 と BoneConstraintSubdivisionCount = 2 を加えた設定で、裾が持ち上がって脚を通します。"
/>

### BoneConstraintGlobalComplianceType

<ParamMeta type="EXPBDComplianceType" defaultValue="Leather" displayName="剛性タイプ" category="Limits|Bone Constraint" />

Bone Constraint で用いる XPBD 剛性タイプです（理論背景: [XPBD Stiffness について](http://blog.mmacklin.com/2016/10/12/xpbd-slides-and-stiffness/)）。

| 値 | 硬さのイメージ |
|---|---|
| `Concrete` | コンクリート（最も硬い） |
| `Wood` | 木材 |
| `Leather` | 革（デフォルト） |
| `Tendon` | 腱 |
| `Rubber` | ゴム |
| `Muscle` | 筋肉 |
| `Fat` | 脂肪（最も柔らかい） |

<details>
<summary>剛性タイプの比較図を見る</summary>

![剛性タイプの比較](/img/generated/compliance-type-comparison.svg)

*各剛性タイプの硬さの違いと使用イメージです。*

</details>

### BoneConstraintIterationCountBeforeCollision

<ParamMeta type="int32" defaultValue="1" displayName="コリジョン前処理回数" category="Limits|Bone Constraint" />

コリジョン処理の**前**に行う Bone Constraint の反復回数です。

### BoneConstraintIterationCountAfterCollision

<ParamMeta type="int32" defaultValue="1" displayName="コリジョン後処理回数" category="Limits|Bone Constraint" />

コリジョン処理の**後**に行う Bone Constraint の反復回数です。

<details>
<summary>反復処理の効果図を見る</summary>

![反復処理の効果](/img/generated/bone-constraint-iteration.svg)

*反復回数が多いほどボーン間距離が均等に収束します。*

</details>

### bAutoAddChildDummyBoneConstraint

<ParamMeta type="bool" defaultValue="true" displayName="ダミーボーン自動追加" category="Limits|Bone Constraint" />

末端ボーンを Bone Constraint の対象にした場合、その先に生成されたダミーボーン同士にも拘束を自動追加します。

### BoneConstraints

<ParamMeta type="TArray<FModifyBoneConstraint>" displayName="ボーン拘束リスト" category="Limits|Bone Constraint" />

拘束対象となるボーンペアの配列です。

| `FModifyBoneConstraint` プロパティ | 型 | 説明 |
|---|---|---|
| `Bone1` | `FBoneReference` | 拘束の1つ目のボーン |
| `Bone2` | `FBoneReference` | 拘束の2つ目のボーン |
| `bOverrideCompliance` | `bool` | 剛性タイプを個別オーバーライドするか |
| `ComplianceType` | `EXPBDComplianceType` | オーバーライド時の剛性タイプ |
| `bExcludeFromSubdivision` | `bool` | BoneConstraint Subdivision（bridge dummy）の対象から除外するか |

### BoneConstraintsDataAsset

<ParamMeta type="TObjectPtr<UKawaiiPhysicsBoneConstraintsDataAsset>" displayName="ボーン拘束Data Asset" category="Limits|Bone Constraint" />

ボーンペア設定を外部 Data Asset から読み込みます。別の AnimNode や Animation Blueprint で拘束設定を流用したい場合に推奨されます。

<details>
<summary>C++ 宣言を見る</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Limits|Bone Constraint")
TArray<FModifyBoneConstraint> BoneConstraints;

UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Limits|Bone Constraint")
TObjectPtr<UKawaiiPhysicsBoneConstraintsDataAsset> BoneConstraintsDataAsset;
```

</details>

---

## Sync Bone

同期元ボーンの移動（参照ポーズからの位置差分）を物理制御下のボーンへ適用します。同期元の回転は適用しません。スカートが脚などを貫通するのを防ぐ用途に有効です（v1.21.0 で適用方向・距離減衰・スケールカーブを追加）。詳しくは [Sync Bone ガイド](/docs/features/sync-bone) を参照してください。

### SyncBones

<ParamMeta type="TArray<FKawaiiPhysicsSyncBone>" displayName="同期ボーンリスト" category="Force|Sync Bone" />

| `FKawaiiPhysicsSyncBone` 主なプロパティ | 型 | 説明 |
|---|---|---|
| `Bone` | `FBoneReference` | 同期元のボーン |
| `TargetRoots` | `TArray<FKawaiiPhysicsSyncTargetRoot>` | 同期先のボーン / チェーン（`bIncludeChildBones` で子孫も対象） |
| `GlobalScale` | `FVector` | 全体の適用度（`0.0〜1.0`、デフォルト `(1, 1, 1)`） |
| `ScaleCurveByDeltaDistance` | `FRuntimeFloatCurve` | 同期元の移動距離に応じた補正スケール |
| `ApplyDirectionX` / `Y` / `Z` | `ESyncBoneDirection` | 各軸の適用方向（`Both` / `Positive` / `Negative` / `None`） |
| `bEnableDistanceAttenuation` | `bool` | 距離に応じた適用量の減衰を有効化 |
| `AttenuationInnerRadius` / `OuterRadius` | `float` | 減衰の内半径 / 外半径（cm） |
| `MaxAttenuationRate` | `float` | 最大減衰量（`0〜1`） |

<details>
<summary>C++ 宣言を見る</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Force|Sync Bone")
TArray<FKawaiiPhysicsSyncBone> SyncBones;
```

</details>

---

## 角度制限

### LimitAngle

<ParamMeta type="float" defaultValue="0.0（制限なし）" range="0.0 以上" category="KawaiiPhysics" />

入力アニメーションの「親から子への方向」と、シミュレーション後の同じ方向との角度差（度）を制限します。正の値を大きくすると許容角度が広がり、`0` で制限無効になります。

### LimitAngleMode と PerAxisLimitAngle

`LimitAngleMode` を `Per Axis` にすると、`LimitAngle` の代わりに `PerAxisLimitAngle` を用いて親ボーンのローカル軸ごとに回転範囲を指定できます（ヒンジや片側のみの曲げに対応）。仕様と動画は [物理パラメータ（PerAxisLimitAngle）](/docs/parameters/physics#peraxislimitangle) を参照してください。

---

## Data Asset からの読み込み

### UKawaiiPhysicsLimitsDataAsset

コリジョン設定を管理する Data Asset です。エディタで Skeleton を設定するとボーンプレビューが可能です。

| プロパティ | 型 | 説明 |
|---|---|---|
| `SphericalLimits` | `TArray<FSphericalLimit>` | 球体コリジョンリスト |
| `CapsuleLimits` | `TArray<FCapsuleLimit>` | カプセルコリジョンリスト |
| `TaperedCapsuleLimits` <VersionBadge>v1.22+</VersionBadge> | `TArray<FTaperedCapsuleLimit>` | テーパードカプセルコリジョンリスト |
| `BoxLimits` | `TArray<FBoxLimit>` | ボックスコリジョンリスト |
| `PlanarLimits` | `TArray<FPlanarLimit>` | 平面コリジョンリスト |

### UKawaiiPhysicsBoneConstraintsDataAsset

Bone Constraint のボーンペア設定を管理する Data Asset です。複数 AnimNode / Animation Blueprint での流用に使用します。詳しくは [Data Assets](/docs/features/data-assets) を参照してください。

<details>
<summary>C++ クラス宣言を見る</summary>

```cpp
UCLASS(Blueprintable)
class KAWAIIPHYSICS_API UKawaiiPhysicsLimitsDataAsset : public UDataAsset
```

</details>
