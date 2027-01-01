---
sidebar_position: 1
title: "FAnimNode_KawaiiPhysics"
description: "KawaiiPhysicsのメインAnimGraphノード（FAnimNode_KawaiiPhysics）のクラス構成、プロパティ一覧、主要メソッド、型リファレンス。"
---

# FAnimNode_KawaiiPhysics

<!-- AUTO-GENERATED: このページはソースコードから自動生成されます -->

<FeatureLead audience="C++ / API リファレンス">
KawaiiPhysics のメイン AnimGraph ノード（<code>FAnimNode_KawaiiPhysics : public FAnimNode_SkeletalControlBase</code>）のクラス定義・プロパティ・主要仮想関数・列挙型リファレンスです。ランタイムからの Blueprint / C++ 制御は <Link to="/docs/api/kawaiiphysics-library">UKawaiiPhysicsLibrary</Link> をご覧ください。
</FeatureLead>

[ソースコードを見る（AnimNode_KawaiiPhysics.h）](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## やりたいこと別早見表

| やりたいこと | 参照セクション / 主なメンバ |
|---|---|
| ボーン構成・細分化のプロパティを確認する | [Bones / Bone Subdivision](#bonesボーン設定)（`RootBone`, `BoneSubdivisionCount` 等） |
| 物理設定・カーブ・TimeScale を確認する | [Physics Settings](#physics-settings物理設定)（`PhysicsSettings`, `TimeScale`, `*CurveData`） |
| コリジョン・共有コリジョン・Bone Constraint を確認する | [Limits（コリジョン・拘束）](#limitsコリジョン)（`SphericalLimits`, `BoneConstraints` 等） |
| 重力・風・外力・Sync Bone を確認する | [Force（外力・Sync Bone）](#force外力)（`Gravity`, `ExternalForces`, `SyncBones`） |
| AnimGraph 評価サイクルとスレッド境界を確認する | [主要メソッド](#主要メソッド)（`PreUpdate`, `EvaluateSkeletalControl_AnyThread`） |
| ランタイム変更後にボーン・共有コリジョンを再構築する | [ランタイム再初期化](#ランタイム再初期化)（`RequestModifyBonesReinit` 等） |
| シミュレーション空間間で Transform を変換する | [座標変換ヘルパー](#座標変換ヘルパー)（`ConvertSimulationSpaceTransform` 等） |
| Enum / `FKawaiiPhysicsSettings` の定義を確認する | [型リファレンス](#型リファレンスenum--struct) |

<details>
<summary>C++ クラス定義を見る</summary>

```cpp
USTRUCT(BlueprintType)
struct KAWAIIPHYSICS_API FAnimNode_KawaiiPhysics : public FAnimNode_SkeletalControlBase
```

</details>

---

## Bones（ボーン設定）

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `RootBone` | `FBoneReference` | — | 制御対象のルートボーン（子孫ボーンも対象） |
| `ExcludeBones` | `TArray<FBoneReference>` | — | 制御から除外するボーン（指定ボーンとその子孫） |
| `AdditionalRootBones` | `TArray<FKawaiiPhysicsRootBoneSetting>` | — | 追加のルートボーン設定 |
| `DummyBoneLength` | `float` | `0.0` | 末端ボーンの回転を改善する末端ダミーボーン長（`0` で無効、`ClampMin=0`） |
| `BoneForwardAxis` | [`EBoneForwardAxis`](#eboneforwardaxis) | `X_Positive` | ボーンの前方向軸（ダミーボーン配置・角度制限に影響） |
| `ModifyBones` | `TArray<FKawaiiPhysicsModifyBone>` | — | （ランタイム / Transient）物理制御対象ボーンのキャッシュ |

### Bones | Bone Subdivision（ボーン細分化）

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `BoneSubdivisionCount` | `int32` | `0` | ボーン間の細分化ダミー数（`0〜10`、`0` で無効） |
| `bBoneSubdivisionCollisionOnly` | `bool` | `true` | ボーン間ダミーを速度積分から除外し、コリジョン/制約専用として扱う |
| `bBoneSubdivisionDensifyByRadius` | `bool` | `false` | `BoneSubdivisionCount` を下限として半径比でダミーを追加配置（1区間最大50本。有効中の `Radius` / `RadiusCurve` 変更時は再コンパイル等で再初期化が必要） |
| `BoneConstraintSubdivisionCount` | `int32` | `0` | 横方向の Bone Constraint に沿ったコリジョンプロキシ用ダミー数（`0〜10`、`0` で無効） |
| `BoneConstraintSubdivisionFeedbackScale` | `float` | `1.0` | Bridge ダミーのコリジョン変位を端点ボーンへフィードバックする強度（`0.0〜2.0`） |

---

## Physics Settings（物理設定）

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `PhysicsSettings` | [`FKawaiiPhysicsSettings`](#fkawaiiphysicssettings) | — | 物理制御の基本設定（`Damping` / `Stiffness` / `Radius` 等） |
| `SimulationSpace` | [`EKawaiiPhysicsSimulationSpace`](#ekawaiiphysicssimulationspace) | `ComponentSpace` | シミュレーション空間 |
| `SimulationBaseBone` | `FBoneReference` | — | `BaseBoneSpace` 選択時の基準ボーン |
| `TargetFramerate` | `int32` | `60` | 物理ステップのターゲットフレームレート（`ClampMin=1`） |
| `TimeScale` <VersionBadge>v1.22+</VersionBadge> | `float` | `1.0` | このノードの物理時間倍率（`ClampMin=0.01`, `ClampMax=10`, UI `0.01〜2`, `PinHiddenByDefault`, `BlueprintReadWrite`。[詳細](/docs/parameters/physics#timescale)） |
| `TeleportDistanceThreshold` | `float` | `300.0` | 直前フレームからの移動量がこの距離を超えるとテレポートとみなす |
| `TeleportRotationThreshold` | `float` | `10.0` | 直前フレームからの回転量がこの角度を超えるとテレポートとみなす |
| `PlanarConstraint` | [`EPlanarConstraint`](#eplanarconstraint) | `None` | 各ボーンを親ボーンの軸に垂直な平面上へ固定する制約 |
| `SkelCompMoveScale` | `FVector` | `(1, 1, 1)` | コンポーネント移動を物理へ反映する際のスケール |
| `WarmUpFrames` | `int32` | `0` | ウォームアップフレーム数（`bNeedWarmUp` 有効時、または `bUseWarmUpWhenResetDynamics` 有効時の `ResetDynamics` で使用） |
| `bNeedWarmUp` | `bool` | `false` | ウォームアップの有効化 |
| `bUseWarmUpWhenResetDynamics` | `bool` | `true` | `ResetDynamics` 時のウォームアップ実行（`bNeedWarmUp = false` でも `WarmUpFrames >= 1` なら実行） |
| `bUpdatePhysicsSettingsInGame` | `bool` | `true` | 毎フレーム各ボーンの物理パラメータを更新（AdvancedDisplay、無効化で軽量化） |
| `ResetBoneTransformWhenBoneNotFound` | `bool` | `false` | 制御対象ボーンが見つからない場合に Transform をリセット（AdvancedDisplay） |

### Physics Settings | Curves（カーブ）

すべて RootBone からのボーン長比（`0.0〜1.0`）に応じて各パラメータへ乗算されます（`FRuntimeFloatCurve`, AdvancedDisplay）。

| プロパティ | エディタ表示名 | 補正対象 |
|---|---|---|
| `DampingCurveData` | Damping Rate by Bone Length Rate | `Damping` |
| `StiffnessCurveData` | Stiffness Rate by Bone Length Rate | `Stiffness` |
| `WorldDampingLocationCurveData` | World Damping Location Rate by Bone Length Rate | `WorldDampingLocation` |
| `WorldDampingRotationCurveData` | World Damping Rotation Rate by Bone Length Rate | `WorldDampingRotation` |
| `RadiusCurveData` | Radius Rate by Bone Length Rate | `Radius` |
| `LimitAngleCurveData` | LimitAngle Rate by Bone Length Rate | `LimitAngle` / `PerAxisLimitAngle` |

---

## Limits（コリジョン）

| プロパティ | 型 | 説明 |
|---|---|---|
| `SphericalLimits` | `TArray<FSphericalLimit>` | 球体コリジョン |
| `CapsuleLimits` | `TArray<FCapsuleLimit>` | カプセルコリジョン |
| `BoxLimits` | `TArray<FBoxLimit>` | ボックスコリジョン |
| `PlanarLimits` | `TArray<FPlanarLimit>` | 平面コリジョン |
| `LimitsDataAsset` | `UKawaiiPhysicsLimitsDataAsset*` | コリジョン Data Asset（共有可能） |
| `PhysicsAssetForLimits` | `UPhysicsAsset*` | コリジョンソースとして使用する Physics Asset（揺らすボーンに付いたボディも取り込み対象） |

:::note 読み取り専用プレビュー配列
`SphericalLimitsData` / `CapsuleLimitsData` / `BoxLimitsData` / `PlanarLimitsData` は、`LimitsDataAsset` や `PhysicsAssetForLimits` から取り込んだコリジョンをプレビュー表示する **Transient / VisibleAnywhere（読み取り専用）** 配列です。
:::

### Limits | Shared Collision（共有コリジョン）

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `bSharedCollisionSource` | `bool` | `false` | コリジョンを公開する設定（Source） |
| `bUseSharedCollision` | `bool` | `false` | 共有コリジョンを使用する設定（Target） |
| `SharedCollisionGroupTag` | `FGameplayTag` | — | 共有グループの識別タグ |

### Limits | Bone Constraint（ボーン拘束）

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `BoneConstraintGlobalComplianceType` | [`EXPBDComplianceType`](#expbdcompliancetype) | `Leather` | 剛性タイプ |
| `BoneConstraintIterationCountBeforeCollision` | `int32` | `1` | コリジョン前処理の反復回数 |
| `BoneConstraintIterationCountAfterCollision` | `int32` | `1` | コリジョン後処理の反復回数 |
| `bAutoAddChildDummyBoneConstraint` | `bool` | `true` | 子ダミーボーン拘束の自動追加 |
| `BoneConstraints` | `TArray<FModifyBoneConstraint>` | — | ボーン拘束リスト |
| `BoneConstraintsDataAsset` | `UKawaiiPhysicsBoneConstraintsDataAsset*` | — | ボーン拘束 Data Asset |

### Limits | World Collision（ワールドコリジョン）

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `bAllowWorldCollision` | `bool` | `false` | ワールドコリジョンの有効化（物理負荷が大幅に増加） |
| `bOverrideCollisionParams` | `bool` | `false` | 独自のコリジョン設定を使用（`CollisionChannelSettings` のインライントグル） |
| `CollisionChannelSettings` | `FBodyInstance` | — | 独自のコリジョン設定（表示名: Override SkelComp Collision Params、`bOverrideCollisionParams` 有効時のみ） |
| `bIgnoreSelfComponent` | `bool` | `true` | 自己コリジョン（PhysicsAsset）の無視（編集条件: `bAllowWorldCollision`） |
| `IgnoreBones` | `TArray<FBoneReference>` | — | 無視ボーンリスト（編集条件: `!bIgnoreSelfComponent`） |
| `IgnoreBoneNamePrefix` | `TArray<FName>` | — | 無視ボーン名プレフィックス（編集条件: `!bIgnoreSelfComponent`） |

---

## Force（外力）・Tag・ランタイム {#force外力}

### Force（重力・風・外力プリセット・Sync Bone）

| プロパティ | カテゴリ | 型 | デフォルト | 説明 |
|---|---|---|---|---|
| `Gravity` | Force | `FVector` | `ZeroVector` | 重力ベクトル |
| `bUseLegacyGravity` | Force (Advanced) | `bool` | `false` | v1.19 以前の重力互換設定（新規では `false` 推奨） |
| `bUseDefaultGravityZProjectSetting` | Force | `bool` | `false` | プロジェクト設定の重力値を使用 |
| `bUseWorldSpaceGravity` | Force | `bool` | `true` | ワールド空間での重力適用 |
| `bEnableWind` | Force | `bool` | `false` | 風の有効化（`WindDirectionalSource` の影響） |
| `WindScale` | Force | `float` | `1.0` | 風のスケール（編集条件: `bEnableWind`） |
| `WindDirectionNoiseAngle` | Force | `float` | `0.0` | 風方向ノイズ角度（度、編集条件: `bEnableWind`） |
| `SimpleExternalForce` | Force \| External Force | `FVector` | `ZeroVector` | 単純な外力（毎ステップ `SimpleExternalForce * DeltaTime` を位置へ加算） |
| `bUseWorldSpaceSimpleExternalForce` | Force \| External Force | `bool` | `true` | ワールド空間での単純外力適用 |
| `ExternalForces` | Force \| External Force | `TArray<FInstancedStruct>` | — | 外力プリセット（Instanced Struct、C++ で拡張可能） |
| `CustomExternalForces` | Force \| External Force | `TArray<UKawaiiPhysics_CustomExternalForce*>` | — | BP/C++ オブジェクト型の外力プリセット（<VersionBadge variant="experimental">実験的機能</VersionBadge>） |
| `SyncBones` | Force \| Sync Bone | `TArray<FKawaiiPhysicsSyncBone>` | — | 同期ボーンリスト（[Sync Bone](/docs/features/sync-bone)） |

### Tag / ランタイム

| プロパティ | カテゴリ | 型 | 説明 |
|---|---|---|---|
| `KawaiiPhysicsTag` | Tag | `FGameplayTag` | フィルタリング用タグ |
| `DeltaTime` | KawaiiPhysics | `float` | フレームのデルタタイム（`BlueprintReadOnly`） |

---

## 主要メソッド

| メソッド | 実行スレッド | 役割 |
|---|---|---|
| `Initialize_AnyThread` | AnyThread | ノード初期化。ボーンチェーン構築やパラメータ初期化を実行 |
| `CacheBones_AnyThread` | AnyThread | ボーン参照のキャッシュ処理 |
| `UpdateInternal` | AnyThread | フレーム更新。v1.22+ では `DeltaTime = Context.GetDeltaTime() * GetEffectiveTimeScale()` を算出 |
| `GetEffectiveTimeScale` <VersionBadge>v1.22+</VersionBadge> | AnyThread | ピン経由値を含め `TimeScale` を `0.01〜10` にクランプ（NaN/無限大は `1`） |
| `EvaluateSkeletalControl_AnyThread` | AnyThread | 物理シミュレーションの評価とボーン変換の出力 |
| `ResetDynamics` | AnyThread | 物理状態のリセット（テレポート時などに使用） |
| `HasPreUpdate` / `PreUpdate` | **GameThread** | 共有コリジョンの Subsystem 登録（`InitializeSharedCollision`）と、警告ログ用 UObject 識別名の初回キャッシュ |
| `IsValidToEvaluate` | AnyThread | ノードが評価可能かを判定 |
| `GatherDebugData` | AnyThread | デバッグ情報の収集 |
| `NeedsDynamicReset` | AnyThread | `ResetDynamics` が呼ばれるよう常に `true` を返す |

:::note GameThread の `PreUpdate` とワーカースレッドの役割分担
`HasPreUpdate()` が `true` を返すノードのみ `PreUpdate()` が呼ばれます。物理シミュレーション本体はワーカースレッド上の `EvaluateSkeletalControl_AnyThread` で実行され、`PreUpdate` は GameThread 限定の Subsystem 登録・識別名キャッシュに徹しています。
:::

<details>
<summary>主要メソッドの C++ シグネチャを見る</summary>

```cpp
virtual void Initialize_AnyThread(const FAnimationInitializeContext& Context) override;
virtual void CacheBones_AnyThread(const FAnimationCacheBonesContext& Context) override;
virtual void UpdateInternal(const FAnimationUpdateContext& Context) override;
float GetEffectiveTimeScale() const;
virtual void EvaluateSkeletalControl_AnyThread(
    FComponentSpacePoseContext& Output,
    TArray<FBoneTransform>& OutBoneTransforms
) override;
virtual void ResetDynamics(ETeleportType InTeleportType) override;
virtual bool HasPreUpdate() const override;
virtual void PreUpdate(const UAnimInstance* InAnimInstance) override;
virtual bool IsValidToEvaluate(
    const USkeleton* Skeleton,
    const FBoneContainer& RequiredBones
) override;
virtual void GatherDebugData(FNodeDebugData& DebugData) override;
virtual bool NeedsDynamicReset() const override { return true; }
```

</details>

---

## ランタイム再初期化

ランタイムでトポロジやコリジョン構成に影響する設定を変更した際、フラグを立てて次回の Evaluate で安全に再初期化を予約します。[UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library) の各 Setter から内部的に呼ばれます。

| メソッド | 役割 |
|---|---|
| `RequestModifyBonesReinit()` | 次回 Evaluate でボーンチェーンを再構築 |
| `RequestSharedCollisionReinit()` | 次回 Evaluate で共有コリジョンを再初期化 |

## 座標変換ヘルパー

シミュレーション空間と Component / World / BaseBone 空間の間でボーン座標を変換するヘルパーです。

| メソッド | 役割 |
|---|---|
| `GetBoneTransformInSimSpace` | ボーンの Transform をシミュレーション空間で取得 |
| `ConvertSimulationSpaceTransform` | シミュレーション空間間で `FTransform` を変換 |
| `ConvertSimulationSpaceVector` / `Location` / `Rotation` | 方向ベクトル・位置・回転を個別変換 |
| `ConvertSimulationSpace` | 全ボーンを一括で別シミュレーション空間へ変換 |

<details>
<summary>ランタイム再初期化・座標変換ヘルパーの C++ シグネチャを見る</summary>

```cpp
void RequestModifyBonesReinit();
void RequestSharedCollisionReinit();

FTransform GetBoneTransformInSimSpace(
    FComponentSpacePoseContext& Output,
    const FCompactPoseBoneIndex& BoneIndex
) const;

FTransform ConvertSimulationSpaceTransform(
    FComponentSpacePoseContext& Output,
    EKawaiiPhysicsSimulationSpace From,
    EKawaiiPhysicsSimulationSpace To,
    const FTransform& InTransform
) const;

FVector ConvertSimulationSpaceVector(...) const;
FVector ConvertSimulationSpaceLocation(...) const;
FQuat   ConvertSimulationSpaceRotation(...) const;
void    ConvertSimulationSpace(
    FComponentSpacePoseContext& Output,
    EKawaiiPhysicsSimulationSpace From,
    EKawaiiPhysicsSimulationSpace To
);
```

</details>

---

## 型リファレンス（Enum / Struct）

### FKawaiiPhysicsSettings

物理制御の中心となる設定構造体（`PhysicsSettings`）です。各メンバーはボーン長比カーブで乗算補正できます。詳しい解説と動画は [物理パラメータ](/docs/parameters/physics) を参照してください。

| メンバー | 型 | デフォルト | 範囲 | 説明 |
|---|---|---|---|---|
| `Damping` | `float` | `0.1` | `0` 以上 | 減衰度（**小さいほど**揺れが大きい） |
| `Stiffness` | `float` | `0.05` | `0` 以上 | 剛性度（**大きいほど**元ポーズを維持） |
| `WorldDampingLocation` | `float` | `0.8` | `0` 以上 | コンポーネント移動の反映抑制（反映率 = `1 - 値`、`1` で揺れなし） |
| `WorldDampingRotation` | `float` | `0.8` | `0` 以上 | コンポーネント回転の反映抑制（反映率 = `1 - 値`） |
| `Radius` | `float` | `3.0` | `0` 以上 | ボーンのコリジョン半径（表示名: Collision Radius） |
| `LimitAngleMode` | [`EKawaiiPhysicsLimitAngleMode`](#ekawaiiphysicslimitanglemode) | `Cone` | — | 角度制限の形状 |
| `LimitAngle` | `float` | `0.0` | `0` 以上 | `Cone` モードの許容角度上限（度、`0` で無制限） |
| `PerAxisLimitAngle` | `FKawaiiPhysicsPerAxisLimitAngle` | 各軸 `-30〜30` | `Min -180〜0`, `Max 0〜180` | `Per Axis` モードの親ボーン軸別回転制限（`0` でロック） |

### EKawaiiPhysicsLimitAngleMode

- `Cone`（デフォルト）：ポーズ方向を中心とする円錐による制限（`LimitAngle` を使用）
- `PerAxis`（表示名: `Per Axis`）：親ボーンのローカル軸ごとの制限（`PerAxisLimitAngle` を使用）

### EKawaiiPhysicsSimulationSpace

- `ComponentSpace`（デフォルト）：スケルタルメッシュコンポーネント基準
- `WorldSpace`：ワールド空間基準（ルートボーンの急激な移動による問題を回避）
- `BaseBoneSpace`：`SimulationBaseBone` で指定したボーン空間基準

### EPlanarConstraint

- `None`（デフォルト）：制約なし
- `X` / `Y` / `Z`：親ボーンの指定軸に垂直な平面へ固定

### EBoneForwardAxis

`X_Positive`（デフォルト）/ `X_Negative` / `Y_Positive` / `Y_Negative` / `Z_Positive` / `Z_Negative`

### EXPBDComplianceType

`Concrete` / `Wood` / `Leather`（デフォルト）/ `Tendon` / `Rubber` / `Muscle` / `Fat`

:::tip
コリジョン形状（`FSphericalLimit` 等）・Sync Bone（`FKawaiiPhysicsSyncBone`）・Bone Constraint（`FModifyBoneConstraint`）の詳細は [パラメータリファレンス](/docs/parameters/overview) を参照してください。
:::

---

## 使用例

<Tabs>
<TabItem value="bp" label="AnimGraph（基本手順）" default>

1. AnimGraph に KawaiiPhysics ノードを追加します。
2. `RootBone` を設定します。
3. `PhysicsSettings` で `Damping` / `Stiffness` を調整します。
4. 必要に応じてコリジョンを追加します。

</TabItem>
<TabItem value="cpp" label="C++ 直接アクセス例">

```cpp
// C++ からのアクセス例
FAnimNode_KawaiiPhysics* Node = ...;
Node->PhysicsSettings.Damping = 0.2f;
Node->PhysicsSettings.Stiffness = 0.1f;
Node->Gravity = FVector(0, 0, -980.0f);
```

</TabItem>
</Tabs>

## 関連

- [パラメータリファレンス](/docs/parameters/overview)
- [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library)
- [物理パラメータ](/docs/parameters/physics)
- [コリジョンパラメータ](/docs/parameters/collision)
