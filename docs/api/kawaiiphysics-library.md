---
sidebar_position: 2
title: "UKawaiiPhysicsLibrary"
description: "KawaiiPhysicsのBlueprint Function Library（UKawaiiPhysicsLibrary）の全関数早見表、スレッド安全性、C++シグネチャと使用例。"
---

# UKawaiiPhysicsLibrary

<!-- AUTO-GENERATED: このページはソースコードから自動生成されます -->

<FeatureLead audience="Blueprint / C++ リファレンス">
実行中の KawaiiPhysics ノードを Blueprint・C++ から制御する <code>UBlueprintFunctionLibrary</code> の全関数リファレンスです。実践的な利用フローは <Link to="/docs/advanced/runtime-control">ランタイム制御ガイド</Link> をご覧ください。
</FeatureLead>

[ソースコードを見る（KawaiiPhysicsLibrary.h）](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/KawaiiPhysicsLibrary.h)

## やりたいこと別早見表 {#api-by-task}

| やりたいこと | 主な API | 詳細セクション / ページ |
|---|---|---|
| ノード参照を取得・収集する | `ConvertToKawaiiPhysics` / `CollectKawaiiPhysicsNodes*` | [ノード参照の取得](#ノード参照の取得) |
| テレポート・遷移後に物理をリセットする | `ResetDynamics` | [物理リセット・ウォームアップ](#物理リセットウォームアップ) |
| 物理設定・ボーン・細分化・コリジョンを書き換える | `SetPhysicsSettings` / `SetRootBoneName` / `SetBoneSubdivision*` 等 | [ボーン・細分化](#ボーン細分化設定) / [物理・テレポート](#物理設定テレポートしきい値) |
| 外力や重力・風・Shared Collision を操作する | `AddExternalForceWithExecResult` / `SetGravity` / `SetSharedCollision*` | [外力・コリジョン・Shared Collision](#外力コリジョンshared-collision) / [External Force API](#external-force-api) |
| ノードの任意プロパティ・プリセットを操作する <VersionBadge>v1.22+</VersionBadge> | `SetNode*Property` / `ApplyPresetDataAsset` / `*OnComponent` | [ノード属性とプリセット](/docs/api/runtime-properties) |
| 一時設定倍率・突風・風プリセット・Shared Publisher を制御する <VersionBadge>v1.22+</VersionBadge> | `StartPhysicsSettingsMultiplier*` / `StartProceduralWindGust*` 等 | [一時効果・風](/docs/api/transient-effects) |
| 実行中のボーン位置やコリジョン診断データを取得する <VersionBadge>v1.22+</VersionBadge> | `GetRuntimeNodeInfosOnComponent` / `Get*DebugInfo` | [実行時の診断データ](/docs/api/runtime-diagnostics) |

<details>
<summary>クラス定義を見る</summary>

```cpp
UCLASS()
class KAWAIIPHYSICS_API UKawaiiPhysicsLibrary : public UBlueprintFunctionLibrary
```

</details>

---

## ノード参照の取得

| 関数 | 種別 / スレッド | 説明 |
|---|---|---|
| `ConvertToKawaiiPhysics` | `BlueprintCallable` / `BlueprintThreadSafe` | `FAnimNodeReference` から `FKawaiiPhysicsReference` を取得（`Result` 実行ピン分岐付き） |
| `ConvertToKawaiiPhysicsPure` | `BlueprintPure` / `BlueprintThreadSafe` | `FAnimNodeReference` から `FKawaiiPhysicsReference` を取得（Pure 版） |
| `CollectKawaiiPhysicsNodes` | **C++ 専用** | `UAnimInstance*` または `USkeletalMeshComponent*` から `FilterTags` で絞り込んで一括収集 |

:::note Blueprint からの一括収集・一括操作
`CollectKawaiiPhysicsNodes` は `UFUNCTION` ではない C++ 専用ヘルパーです。Blueprint から収集する場合は `CollectKawaiiPhysicsNodesFromAnimInstance` / `CollectKawaiiPhysicsNodesFromComponent` を、Component 単位の一括操作には `AddExternalForcesOnComponent` / `SetAlphaOnComponent` などの `*OnComponent` 系関数を使用してください（[ノード属性とプリセット](/docs/api/runtime-properties#details-changes)）。
:::

<details>
<summary>C++ シグネチャを見る（ノード参照の取得）</summary>

```cpp
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics",
    meta = (BlueprintThreadSafe, ExpandEnumAsExecs = "Result"))
static FKawaiiPhysicsReference ConvertToKawaiiPhysics(
    const FAnimNodeReference& Node,
    EAnimNodeReferenceConversionResult& Result
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics",
    meta = (BlueprintThreadSafe, DisplayName = "Convert to Kawaii Physics (Pure)"))
static void ConvertToKawaiiPhysicsPure(
    const FAnimNodeReference& Node,
    FKawaiiPhysicsReference& KawaiiPhysics,
    bool& Result
);

// C++ 専用: AnimInstance（AnimBP）から収集
static bool CollectKawaiiPhysicsNodes(
    TArray<FKawaiiPhysicsReference>& Nodes,
    UAnimInstance* AnimInstance,
    const FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch
);

// C++ 専用: SkeletalMeshComponent から収集
static bool CollectKawaiiPhysicsNodes(
    TArray<FKawaiiPhysicsReference>& Nodes,
    USkeletalMeshComponent* MeshComp,
    const FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch
);
```

</details>

---

## 物理リセット・ウォームアップ

| 関数 | 種別 / スレッド | 説明 |
|---|---|---|
| `ResetDynamics` | `BlueprintCallable` / `BlueprintThreadSafe` | 物理状態をリセット（テレポート後・アニメ切替・シーン遷移時など） |
| `SetNeedWarmUp` / `GetNeedWarmUp` | `Callable` / `Pure` (`BlueprintThreadSafe`) | ウォームアップ有効化フラグの設定・取得 |

<details>
<summary>C++ シグネチャを見る（物理リセット・ウォームアップ）</summary>

```cpp
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference ResetDynamics(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetNeedWarmUp(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    bool bNeedWarmUp
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static bool GetNeedWarmUp(const FKawaiiPhysicsReference& KawaiiPhysics);
```

</details>

---

## ボーン・細分化設定

`BoneSubdivisionCount` / `BoneConstraintSubdivisionCount` などの Count 系を変更すると、次回 Evaluate でボーンチェーンが再初期化されます（`FeedbackScale` は再初期化不要）。詳細は [Bone Subdivision](/docs/features/bone-subdivision) を参照してください。

| 関数ペア（Set / Get） | 型 | スレッド / 備考 |
|---|---|---|
| `SetRootBoneName` / `GetRootBoneName` | `FName` | `BlueprintThreadSafe` / ルートボーン名 |
| `SetExcludeBoneNames` / `GetExcludeBoneNames` | `TArray<FName>` | `BlueprintThreadSafe` / 除外ボーン名配列 |
| `SetBoneSubdivisionCount` / `GetBoneSubdivisionCount` | `int32` | `BlueprintThreadSafe` / 縦方向ダミー数（`0〜10` にクランプ、再初期化あり） |
| `SetBoneSubdivisionCollisionOnly` / `GetBoneSubdivisionCollisionOnly` | `bool` | `BlueprintThreadSafe` / コリジョン専用モード |
| `SetBoneConstraintSubdivisionCount` / `GetBoneConstraintSubdivisionCount` | `int32` | `BlueprintThreadSafe` / 横方向 Bridge ダミー数（`0〜10` にクランプ、再初期化あり） |
| `SetBoneConstraintSubdivisionFeedbackScale` / `GetBoneConstraintSubdivisionFeedbackScale` | `float` | `BlueprintThreadSafe` / フィードバック強度（動的変更可・再初期化不要） |

<details>
<summary>C++ シグネチャを見る（ボーン・細分化設定）</summary>

```cpp
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetRootBoneName(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    UPARAM(ref) FName& RootBoneName
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FName GetRootBoneName(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetExcludeBoneNames(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    UPARAM(ref) TArray<FName>& ExcludeBoneNames
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static TArray<FName> GetExcludeBoneNames(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetBoneSubdivisionCount(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    int32 BoneSubdivisionCount
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static int32 GetBoneSubdivisionCount(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetBoneSubdivisionCollisionOnly(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    bool bBoneSubdivisionCollisionOnly
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static bool GetBoneSubdivisionCollisionOnly(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetBoneConstraintSubdivisionCount(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    int32 BoneConstraintSubdivisionCount
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static int32 GetBoneConstraintSubdivisionCount(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetBoneConstraintSubdivisionFeedbackScale(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    float BoneConstraintSubdivisionFeedbackScale
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static float GetBoneConstraintSubdivisionFeedbackScale(const FKawaiiPhysicsReference& KawaiiPhysics);
```

</details>

---

## 物理設定・テレポートしきい値

| 関数ペア（Set / Get） | 型 | スレッド / 説明 |
|---|---|---|
| `SetPhysicsSettings` / `GetPhysicsSettings` | `FKawaiiPhysicsSettings` | `BlueprintThreadSafe` / 物理基本設定一式 |
| `SetDummyBoneLength` / `GetDummyBoneLength` | `float` | `BlueprintThreadSafe` / 末端ダミーボーン長 |
| `SetTeleportDistanceThreshold` / `GetTeleportDistanceThreshold` | `float` | `BlueprintThreadSafe` / テレポート距離しきい値 |
| `SetTeleportRotationThreshold` / `GetTeleportRotationThreshold` | `float` | `BlueprintThreadSafe` / テレポート回転しきい値 |

<details>
<summary>C++ シグネチャを見る（物理設定・テレポートしきい値）</summary>

```cpp
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetPhysicsSettings(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    UPARAM(ref) FKawaiiPhysicsSettings& PhysicsSettings
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsSettings GetPhysicsSettings(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetDummyBoneLength(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    float DummyBoneLength
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static float GetDummyBoneLength(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetTeleportDistanceThreshold(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    float TeleportDistanceThreshold
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static float GetTeleportDistanceThreshold(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetTeleportRotationThreshold(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    float TeleportRotationThreshold
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static float GetTeleportRotationThreshold(const FKawaiiPhysicsReference& KawaiiPhysics);
```

</details>

---

## 外力・コリジョン・Shared Collision

Shared Collision の各 Setter（カテゴリ: `Kawaii Physics|Shared Collision`）は内部で `RequestSharedCollisionReinit()` を呼び出し、次回の Evaluate（ワーカースレッド）で `PreUpdate` を介さずスレッドセーフに再初期化されます（[Shared Collision](/docs/features/shared-collision)）。

| 関数ペア（Set / Get） | 型 | スレッド / 説明 |
|---|---|---|
| `SetGravity` / `GetGravity` | `FVector` | `BlueprintThreadSafe` / 重力ベクトル |
| `SetEnableWind` / `GetEnableWind` | `bool` | `BlueprintThreadSafe` / WindDirectionalSource の有効化 |
| `SetWindScale` / `GetWindScale` | `float` | `BlueprintThreadSafe` / 風スケール |
| `SetAllowWorldCollision` / `GetAllowWorldCollision` | `bool` | `BlueprintThreadSafe` / World Collision の有効化 |
| `SetLimitsDataAsset` / `GetLimitsDataAsset` | `UKawaiiPhysicsLimitsDataAsset*` | `BlueprintThreadSafe` / コリジョン Data Asset |
| `SetSharedCollisionSource` / `GetSharedCollisionSource` | `bool` | `BlueprintThreadSafe` / 共有コリジョン Source 切替 |
| `SetUseSharedCollision` / `GetUseSharedCollision` | `bool` | `BlueprintThreadSafe` / 共有コリジョン Target 切替 |
| `SetSharedCollisionGroupTag` / `GetSharedCollisionGroupTag` | `FGameplayTag` | `BlueprintThreadSafe` / 共有コリジョン グループタグ |

<details>
<summary>C++ シグネチャを見る（外力・コリジョン・Shared Collision）</summary>

```cpp
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetGravity(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    FVector Gravity
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FVector GetGravity(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetEnableWind(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    bool bEnableWind
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static bool GetEnableWind(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetWindScale(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    float WindScale
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static float GetWindScale(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetAllowWorldCollision(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    bool bAllowWorldCollision
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static bool GetAllowWorldCollision(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetLimitsDataAsset(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    UKawaiiPhysicsLimitsDataAsset* LimitsDataAsset
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static UKawaiiPhysicsLimitsDataAsset* GetLimitsDataAsset(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics|Shared Collision", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetSharedCollisionSource(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    bool bSharedCollisionSource
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics|Shared Collision", meta=(BlueprintThreadSafe))
static bool GetSharedCollisionSource(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics|Shared Collision", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetUseSharedCollision(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    bool bUseSharedCollision
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics|Shared Collision", meta=(BlueprintThreadSafe))
static bool GetUseSharedCollision(const FKawaiiPhysicsReference& KawaiiPhysics);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics|Shared Collision", meta=(BlueprintThreadSafe))
static FKawaiiPhysicsReference SetSharedCollisionGroupTag(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    FGameplayTag SharedCollisionGroupTag
);

UFUNCTION(BlueprintPure, Category = "Kawaii Physics|Shared Collision", meta=(BlueprintThreadSafe))
static FGameplayTag GetSharedCollisionGroupTag(const FKawaiiPhysicsReference& KawaiiPhysics);
```

</details>

---

## External Force API {#external-force-api}

### AddExternalForceWithExecResult と非推奨 API {#addexternalforcewithexecresult}

v1.22.0 で単一ノード追加と Component 系一括 API の名称が整理されました。旧名称の関数も互換性のため引き続き動作しますが、新規実装では推奨 API を使用してください（[v1.21 との違い](/docs/api/runtime-properties#details-changes)）。

| 関数 | 状態 | スレッド / 役割 |
|---|---|---|
| `AddExternalForceWithExecResult` | **推奨** | `BlueprintThreadSafe` / 外力を追加（`ExecResult` 実行ピンで成否分岐） |
| `AddExternalForce` | 非推奨（v1.22.0） | `BlueprintThreadSafe` / 外力を追加（`bool` 返し）→ `AddExternalForceWithExecResult` を推奨 |
| `AddExternalForcesToComponent` | 非推奨（v1.22.0） | `BlueprintThreadSafe` / Component へ外力を追加 → `AddExternalForcesOnComponent` を推奨 |
| `RemoveExternalForcesFromComponent` | 非推奨（v1.22.0） | `BlueprintThreadSafe` / Component から外力を削除 → `RemoveExternalForcesOnComponent` を推奨 |
| `SetAlphaToComponent` | 非推奨（v1.22.0） | `BlueprintThreadSafe` / Component 内ノードへ Alpha 設定 → `SetAlphaOnComponent` を推奨 |
| `GetAlphaFromComponent` | 非推奨（v1.22.0） | `BlueprintThreadSafe` / 最初に一致したノードの Alpha 取得 → `GetAlphaOnComponent` を推奨 |

### External Force プロパティアクセス

指定インデックスの外力プロパティを型安全に読み書きします。`Set〜` は `FKawaiiPhysicsReference` を返しチェーン可能、`Get〜` は対応型の値を返します。いずれも `ExecResult`（`EKawaiiPhysicsAccessExternalForceResult`）を `ExpandEnumAsExecs` で出力します。

| 対象型 | Set / Get 関数 |
|---|---|
| `bool` | `SetExternalForceBoolProperty` / `GetExternalForceBoolProperty` |
| `int32` | `SetExternalForceIntProperty` / `GetExternalForceIntProperty` |
| `float` | `SetExternalForceFloatProperty` / `GetExternalForceFloatProperty` |
| `FVector` | `SetExternalForceVectorProperty` / `GetExternalForceVectorProperty` |
| `FRotator` | `SetExternalForceRotatorProperty` / `GetExternalForceRotatorProperty` |
| `FTransform` | `SetExternalForceTransformProperty` / `GetExternalForceTransformProperty` |
| Wildcard（任意型） | `SetExternalForceWildcardProperty` / `GetExternalForceWildcardProperty` |

:::note Wildcard 版の注意点
Wildcard 版は任意の型を扱う `CustomThunk` 実装で、戻り値は `void`（値は参照引数で受け渡し）であり、`FKawaiiPhysicsReference` を返しません。型が事前に分かっている場合は型付き専用版の使用を推奨します。
:::

<details>
<summary>C++ シグネチャを見る（External Force / Alpha / プロパティアクセス）</summary>

```cpp
// 非推奨（v1.22.0）: 新規実装では AddExternalForceWithExecResult を使用
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static bool AddExternalForce(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    FInstancedStruct& ExternalForce,
    UObject* Owner,
    bool bIsOneShot = false
);

// 推奨: 実行結果ピン付き
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics",
    meta=(BlueprintThreadSafe, ExpandEnumAsExecs = "ExecResult"))
static FKawaiiPhysicsReference AddExternalForceWithExecResult(
    EKawaiiPhysicsAccessExternalForceResult& ExecResult,
    const FKawaiiPhysicsReference& KawaiiPhysics,
    FInstancedStruct& ExternalForce,
    UObject* Owner
);

// 非推奨（v1.22.0）: 新規実装では AddExternalForcesOnComponent を使用
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static bool AddExternalForcesToComponent(
    USkeletalMeshComponent* MeshComp,
    UPARAM(ref) TArray<FInstancedStruct>& ExternalForces,
    UObject* Owner,
    UPARAM(ref) FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch = false,
    bool bIsOneShot = false
);

// 非推奨（v1.22.0）: 新規実装では RemoveExternalForcesOnComponent を使用
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static bool RemoveExternalForcesFromComponent(
    USkeletalMeshComponent* MeshComp,
    UObject* Owner,
    UPARAM(ref) FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch = false
);

// 非推奨（v1.22.0）: 新規実装では SetAlphaOnComponent / GetAlphaOnComponent を使用
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static bool SetAlphaToComponent(
    USkeletalMeshComponent* MeshComp,
    float Alpha,
    UPARAM(ref) FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch = false
);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static bool GetAlphaFromComponent(
    USkeletalMeshComponent* MeshComp,
    float& OutAlpha,
    UPARAM(ref) FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch = false
);

// External Force プロパティアクセス（bool 例。Int / Float / Vector / Rotator / Transform も同様）
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics",
    meta=(BlueprintThreadSafe, ExpandEnumAsExecs = "ExecResult"))
static FKawaiiPhysicsReference SetExternalForceBoolProperty(
    EKawaiiPhysicsAccessExternalForceResult& ExecResult,
    const FKawaiiPhysicsReference& KawaiiPhysics,
    int ExternalForceIndex,
    FName PropertyName,
    bool Value
);

UFUNCTION(BlueprintCallable, Category = "Kawaii Physics",
    meta=(BlueprintThreadSafe, ExpandEnumAsExecs = "ExecResult"))
static bool GetExternalForceBoolProperty(
    EKawaiiPhysicsAccessExternalForceResult& ExecResult,
    const FKawaiiPhysicsReference& KawaiiPhysics,
    int ExternalForceIndex,
    FName PropertyName
);
```

</details>

---

## 使用例

<Tabs>
<TabItem value="bp" label="Blueprint" default>

### テレポート後のリセット

```text
Event: On Teleport
  → Get Anim Instance from Mesh
  → Get Linked Anim Graph Instance by Tag
  → Get Anim Node By Tag
  → Convert to Kawaii Physics
  → Call ResetDynamics
```

### 外力の適用

```text
Event: On Impact
  → Create External Force (Instanced Struct)
  → Add External Forces on Component
    → Mesh Comp: Self
    → Owner: Self
    → Filter Tags: "KawaiiPhysics.Hair"
```

</TabItem>
<TabItem value="cpp" label="C++">

Linked Anim Graph のタグに `HairPhysics`、対象ノードの `KawaiiPhysicsTag` に `KawaiiPhysics.Hair` を設定している前提の例です。

```cpp
#include "KawaiiPhysicsLibrary.h"

void AMyCharacter::OnTeleport()
{
    UAnimInstance* AnimInstance = GetMesh()->GetAnimInstance();
    if (!AnimInstance)
    {
        return;
    }

    // Linked Anim GraphのタグはFNameで指定します。
    UAnimInstance* LinkedAnimInstance =
        AnimInstance->GetLinkedAnimGraphInstanceByTag(FName(TEXT("HairPhysics")));
    if (!LinkedAnimInstance)
    {
        return;
    }

    // Gameplay TagでKawaiiPhysicsノードを絞り込みます。
    const FGameplayTag KawaiiPhysicsTag =
        FGameplayTag::RequestGameplayTag(FName(TEXT("KawaiiPhysics.Hair")), false);
    if (!KawaiiPhysicsTag.IsValid())
    {
        return;
    }

    FGameplayTagContainer FilterTags;
    FilterTags.AddTag(KawaiiPhysicsTag);

    TArray<FKawaiiPhysicsReference> Nodes;
    if (!UKawaiiPhysicsLibrary::CollectKawaiiPhysicsNodes(
            Nodes, LinkedAnimInstance, FilterTags, false))
    {
        return;
    }

    for (const FKawaiiPhysicsReference& Node : Nodes)
    {
        UKawaiiPhysicsLibrary::ResetDynamics(Node);
    }
}

void AMyCharacter::ApplyImpact(FVector Direction, float Force)
{
    FGameplayTagContainer FilterTags;
    FilterTags.AddTag(FGameplayTag::RequestGameplayTag("KawaiiPhysics.Hair"));

    TArray<FInstancedStruct> ExternalForces;
    // 外力を設定...

    UKawaiiPhysicsLibrary::AddExternalForcesOnComponent(
        GetMesh(),
        ExternalForces,
        this,
        FilterTags
    );
}
```

</TabItem>
</Tabs>

## 関連

- [FAnimNode_KawaiiPhysics](/docs/api/animnode-kawaiiphysics)
- [ノード属性とプリセット](/docs/api/runtime-properties)
- [一時効果・風](/docs/api/transient-effects)
- [実行時の診断データ](/docs/api/runtime-diagnostics)
- [外力パラメータ](/docs/parameters/external-forces)
