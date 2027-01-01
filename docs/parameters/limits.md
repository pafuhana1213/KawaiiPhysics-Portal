---
sidebar_position: 4
title: "リミットパラメータ"
---

import DocVideo from '@site/src/components/DocVideo';

# リミットパラメータ

<!-- AUTO-GENERATED: このページはソースコードから自動生成されます -->

ボーンの移動・回転を制限するパラメータです（Bone Constraint / Sync Bone / 角度制限）。

[ソースを見る](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

:::tip このページについて
ここは**リミット系パラメータの網羅的なリファレンス**です。使い方は [Bone Constraint](/docs/features/bone-constraint)（ボーン間拘束）、[Sync Bone](/docs/features/sync-bone)（同期による貫通対策）、[ボーン細分化](/docs/features/bone-subdivision)（BoneConstraint Subdivision）を参照してください。
:::

## Bone Constraint

ボーン間の距離を維持するための拘束設定です。スカートのように、ボーン間の距離を一定に保ちたい場合に使用します。

<DocVideo src="/video/sample/bone-constraint.mp4" poster="/video/sample/bone-constraint.jpg" alt="拘束なしのスカートは脚が突き抜け、BoneConstraintsとSubdivisionを併用したスカートは裾が持ち上がって脚を通す録画" caption="公式サンプル展示5.1を使った寄りの比較録画。左の拘束なしは脚がスカートを突き抜けます。右はBoneConstraintsにBoneSubdivisionCount = 1とBoneConstraintSubdivisionCount = 2を加えた設定で、裾が持ち上がって脚を下から通します。" />

### BoneConstraintGlobalComplianceType

**剛性タイプ** - Bone Constraintで用いる剛性タイプを指定します。

| プロパティ | 値 |
|-----------|-----|
| 型 | EXPBDComplianceType |
| デフォルト | Leather |
| カテゴリ | Limits&#124;Bone Constraint |

[XPBD Stiffnessについて](http://blog.mmacklin.com/2016/10/12/xpbd-slides-and-stiffness/)

### EXPBDComplianceType

| 値 | 説明 |
|-----|------|
| Concrete | コンクリート（最も硬い） |
| Wood | 木材 |
| Leather | 革 |
| Tendon | 腱 |
| Rubber | ゴム |
| Muscle | 筋肉 |
| Fat | 脂肪（最も柔らかい） |

![剛性タイプの比較](/img/generated/compliance-type-comparison.svg)

*各剛性タイプの硬さの違いと使用イメージです。*

### BoneConstraintIterationCountBeforeCollision

**コリジョン前処理回数** - Bone Constraintの処理回数（コリジョン処理前）です。

| プロパティ | 値 |
|-----------|-----|
| 型 | int32 |
| デフォルト | 1 |
| カテゴリ | Limits&#124;Bone Constraint |

### BoneConstraintIterationCountAfterCollision

**コリジョン後処理回数** - Bone Constraintの処理回数（コリジョン処理後）です。

| プロパティ | 値 |
|-----------|-----|
| 型 | int32 |
| デフォルト | 1 |
| カテゴリ | Limits&#124;Bone Constraint |

![反復処理の効果](/img/generated/bone-constraint-iteration.svg)

*反復回数による収束の違いです。回数が多いほどボーン間距離が均等になります。*

### bAutoAddChildDummyBoneConstraint

**ダミーボーン自動追加** - 末端ボーンをBone Constraint処理の対象にした場合、自動的にダミーボーンも処理対象にするフラグです。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | true |
| カテゴリ | Limits&#124;Bone Constraint |

### BoneConstraints

**ボーン拘束リスト** - Bone Constraint処理の対象となるボーンのペアを設定します。

```cpp
UPROPERTY(EditAnywhere, Category = "Limits|Bone Constraint")
TArray<FModifyBoneConstraint> BoneConstraints;
```

### FModifyBoneConstraint

| プロパティ | 型 | 説明 |
|-----------|-----|------|
| Bone1 | FBoneReference | 拘束の1つ目のボーン |
| Bone2 | FBoneReference | 拘束の2つ目のボーン |
| bOverrideCompliance | bool | 剛性タイプをオーバーライドするか |
| ComplianceType | EXPBDComplianceType | オーバーライド時の剛性タイプ |
| bExcludeFromSubdivision | bool | この拘束を BoneConstraint Subdivision（bridge dummy）の対象から除外するか |

### BoneConstraintsDataAsset

**ボーン拘束Data Asset** - Bone Constraint処理の対象となるボーンのペアをData Assetから設定します。別のAnimNodeやAnimation Blueprintで設定を流用したい場合に推奨されます。

```cpp
UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Limits|Bone Constraint")
TObjectPtr<UKawaiiPhysicsBoneConstraintsDataAsset> BoneConstraintsDataAsset;
```

## Sync Bone

同期元のボーンの移動（参照ポーズからの位置の差分）を物理制御下のボーンに適用します。同期元の回転は適用しません。スカートが脚などを貫通するのを防ぐのに役立ちます。v1.21.0で適用方向・距離減衰・スケールカーブが追加されました。

### SyncBones

**同期ボーンリスト** - 同期元のボーン（`Bone`）と同期先（`TargetRoots`）を設定します。

```cpp
UPROPERTY(EditAnywhere, Category = "Force|Sync Bone")
TArray<FKawaiiPhysicsSyncBone> SyncBones;
```

#### FKawaiiPhysicsSyncBone の主なプロパティ

| プロパティ | 型 | 説明 |
|-----------|-----|------|
| Bone | FBoneReference | 同期元のボーン |
| TargetRoots | TArray\<FKawaiiPhysicsSyncTargetRoot\> | 同期先のボーン / チェーン（`bIncludeChildBones` で子も対象に含める） |
| GlobalScale | FVector | 全体の適用度（0.0〜1.0、デフォルト (1, 1, 1)） |
| ScaleCurveByDeltaDistance | FRuntimeFloatCurve | 同期元の移動距離に応じた補正スケール |
| ApplyDirectionX / Y / Z | ESyncBoneDirection | 各軸の適用方向（Both / Positive / Negative / None） |
| bEnableDistanceAttenuation | bool | 距離に応じた適用量の減衰 |
| AttenuationInnerRadius / OuterRadius | float | 減衰の内半径 / 外半径（cm） |
| MaxAttenuationRate | float | 最大減衰量（0〜1） |

詳しくは [Sync Bone](/docs/features/sync-bone) を参照してください。

## 角度制限

### LimitAngle

物理挙動による回転制限です。適切に設定することで荒ぶり（過度な振動）を抑制できます。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 0.0（制限なし） |
| 範囲 | 0.0 以上 |
| カテゴリ | KawaiiPhysics |

:::tip
LimitAngleは、入力アニメーションの親から子への方向と、シミュレーション中の同じ方向との角度差を制限します。正の値を大きくすると許容角度が広がります。`0` は角度制限を無効にします。
:::

### LimitAngleMode と PerAxisLimitAngle

`LimitAngleMode` を `Per Axis` にすると、`LimitAngle` の代わりに `PerAxisLimitAngle` を使い、親ボーンのローカル軸ごとに範囲を指定できます。ヒンジや片側だけの曲げを作れます。詳しくは [PerAxisLimitAngle](/docs/parameters/physics#peraxislimitangle) を参照してください。

## Data Assetからの読み込み

制限パラメータは以下のData Assetから読み込むことができます。

### UKawaiiPhysicsLimitsDataAsset

コリジョン設定を管理するData Assetです。

```cpp
UCLASS(Blueprintable)
class KAWAIIPHYSICS_API UKawaiiPhysicsLimitsDataAsset : public UDataAsset
```

#### プロパティ

| プロパティ | 型 | 説明 |
|-----------|-----|------|
| SphericalLimits | TArray\<FSphericalLimit\> | 球体コリジョンリスト |
| CapsuleLimits | TArray\<FCapsuleLimit\> | カプセルコリジョンリスト |
| TaperedCapsuleLimits | TArray\<FTaperedCapsuleLimit\> | テーパードカプセルコリジョンリスト（v1.22.0で追加） |
| BoxLimits | TArray\<FBoxLimit\> | ボックスコリジョンリスト |
| PlanarLimits | TArray\<FPlanarLimit\> | 平面コリジョンリスト |

エディタでは、Skeletonを設定することでボーンプレビューが可能です。

### UKawaiiPhysicsBoneConstraintsDataAsset

Bone Constraintのボーンペア設定を管理するData Assetです。複数のAnimNodeやAnimation Blueprintでボーン拘束の設定を流用したい場合に使用します。

詳しくは [Data Assets](/docs/features/data-assets) を参照してください。
