---
sidebar_position: 2
title: "UKawaiiPhysicsLibrary"
description: "Complete Blueprint Function Library (UKawaiiPhysicsLibrary) quick reference, thread safety notes, C++ signatures, and usage examples."
---

# UKawaiiPhysicsLibrary

<!-- AUTO-GENERATED: This page is auto-generated from source code -->

<FeatureLead audience="Blueprint / C++ Reference">
Complete function reference for the <code>UBlueprintFunctionLibrary</code> that controls running KawaiiPhysics nodes from Blueprint and C++. For task-oriented workflows, see the <Link to="/docs/advanced/runtime-control">Runtime Control guide</Link>.
</FeatureLead>

[View Source (KawaiiPhysicsLibrary.h)](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/KawaiiPhysicsLibrary.h)

## APIs by Task {#api-by-task}

| Goal | Key APIs | Section / Page |
|---|---|---|
| Obtain or collect node references | `ConvertToKawaiiPhysics` / `CollectKawaiiPhysicsNodes*` | [Getting Node References](#getting-node-references) |
| Reset physics after teleports or transitions | `ResetDynamics` | [Physics Reset and Warm-up](#physics-reset-and-warm-up) |
| Modify physics settings, bones, subdivision, or collisions | `SetPhysicsSettings` / `SetRootBoneName` / `SetBoneSubdivision*` | [Bone and Subdivision Settings](#bone-and-subdivision-settings) / [Physics Settings and Teleport Thresholds](#physics-settings-and-teleport-thresholds) |
| Control external forces, gravity, wind, or Shared Collision | `AddExternalForceWithExecResult` / `SetGravity` / `SetSharedCollision*` | [External Forces, Collision, and Shared Collision](#external-forces-collision-and-shared-collision) / [External Force API](#external-force-api) |
| Read/write arbitrary node properties or apply presets <VersionBadge>v1.22+</VersionBadge> | `SetNode*Property` / `ApplyPresetDataAsset` / `*OnComponent` | [Node Properties and Presets](/docs/api/runtime-properties) |
| Control temporary multipliers, gusts, wind presets, or Shared Publisher <VersionBadge>v1.22+</VersionBadge> | `StartPhysicsSettingsMultiplier*` / `StartProceduralWindGust*` | [Transient Effects and Wind](/docs/api/transient-effects) |
| Query evaluated bone positions and collision diagnostics <VersionBadge>v1.22+</VersionBadge> | `GetRuntimeNodeInfosOnComponent` / `Get*DebugInfo` | [Runtime Diagnostic Data](/docs/api/runtime-diagnostics) |

<details>
<summary>View class definition</summary>

```cpp
UCLASS()
class KAWAIIPHYSICS_API UKawaiiPhysicsLibrary : public UBlueprintFunctionLibrary
```

</details>

---

## Getting Node References

| Function | Type / Threading | Description |
|---|---|---|
| `ConvertToKawaiiPhysics` | `BlueprintCallable` / `BlueprintThreadSafe` | Converts `FAnimNodeReference` to `FKawaiiPhysicsReference` with `Result` exec branch |
| `ConvertToKawaiiPhysicsPure` | `BlueprintPure` / `BlueprintThreadSafe` | Pure version of `FAnimNodeReference` to `FKawaiiPhysicsReference` conversion |
| `CollectKawaiiPhysicsNodes` | **C++ Only** | Collects node references from `UAnimInstance*` or `USkeletalMeshComponent*` filtered by `FilterTags` |

:::note Bulk collection and component operations from Blueprint
`CollectKawaiiPhysicsNodes` is a C++-only helper without `UFUNCTION`. From Blueprint, use `CollectKawaiiPhysicsNodesFromAnimInstance` / `CollectKawaiiPhysicsNodesFromComponent`, or component-level helpers such as `AddExternalForcesOnComponent` and `SetAlphaOnComponent` ([Node Properties and Presets](/docs/api/runtime-properties#details-changes)).
:::

<details>
<summary>View C++ signatures (Getting Node References)</summary>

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

// C++ only: Collect from AnimInstance (ABP)
static bool CollectKawaiiPhysicsNodes(
    TArray<FKawaiiPhysicsReference>& Nodes,
    UAnimInstance* AnimInstance,
    const FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch
);

// C++ only: Collect from SkeletalMeshComponent
static bool CollectKawaiiPhysicsNodes(
    TArray<FKawaiiPhysicsReference>& Nodes,
    USkeletalMeshComponent* MeshComp,
    const FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch
);
```

</details>

---

## Physics Reset and Warm-up

| Function | Type / Threading | Description |
|---|---|---|
| `ResetDynamics` | `BlueprintCallable` / `BlueprintThreadSafe` | Resets physics state (e.g., after teleport, animation switch, or scene transition) |
| `SetNeedWarmUp` / `GetNeedWarmUp` | `Callable` / `Pure` (`BlueprintThreadSafe`) | Sets or gets the warm-up trigger flag |

<details>
<summary>View C++ signatures (Physics Reset and Warm-up)</summary>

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

## Bone and Subdivision Settings

Changing subdivision counts (`BoneSubdivisionCount`, `BoneConstraintSubdivisionCount`) schedules bone-chain re-initialization on the next Evaluate (`FeedbackScale` does not require re-initialization). See [Bone Subdivision](/docs/features/bone-subdivision) for details.

| Function Pair (Set / Get) | Type | Threading / Notes |
|---|---|---|
| `SetRootBoneName` / `GetRootBoneName` | `FName` | `BlueprintThreadSafe` / Root bone name |
| `SetExcludeBoneNames` / `GetExcludeBoneNames` | `TArray<FName>` | `BlueprintThreadSafe` / Excluded bone names |
| `SetBoneSubdivisionCount` / `GetBoneSubdivisionCount` | `int32` | `BlueprintThreadSafe` / Vertical dummy count (clamped `0`–`10`, triggers re-init) |
| `SetBoneSubdivisionCollisionOnly` / `GetBoneSubdivisionCollisionOnly` | `bool` | `BlueprintThreadSafe` / Collision-only mode |
| `SetBoneConstraintSubdivisionCount` / `GetBoneConstraintSubdivisionCount` | `int32` | `BlueprintThreadSafe` / Horizontal bridge dummy count (clamped `0`–`10`, triggers re-init) |
| `SetBoneConstraintSubdivisionFeedbackScale` / `GetBoneConstraintSubdivisionFeedbackScale` | `float` | `BlueprintThreadSafe` / Feedback strength (dynamic scalar, no re-init required) |

<details>
<summary>View C++ signatures (Bone and Subdivision Settings)</summary>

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

## Physics Settings and Teleport Thresholds

| Function Pair (Set / Get) | Type | Threading / Description |
|---|---|---|
| `SetPhysicsSettings` / `GetPhysicsSettings` | `FKawaiiPhysicsSettings` | `BlueprintThreadSafe` / Complete core physics settings struct |
| `SetDummyBoneLength` / `GetDummyBoneLength` | `float` | `BlueprintThreadSafe` / Tip dummy bone length |
| `SetTeleportDistanceThreshold` / `GetTeleportDistanceThreshold` | `float` | `BlueprintThreadSafe` / Teleport distance threshold |
| `SetTeleportRotationThreshold` / `GetTeleportRotationThreshold` | `float` | `BlueprintThreadSafe` / Teleport rotation threshold |

<details>
<summary>View C++ signatures (Physics Settings and Teleport Thresholds)</summary>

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

## External Forces, Collision, and Shared Collision

Shared Collision setters (category `Kawaii Physics|Shared Collision`) internally invoke `RequestSharedCollisionReinit()`, re-initializing thread-safely on the next Evaluate (worker thread) without going through `PreUpdate` ([Shared Collision](/docs/features/shared-collision)).

| Function Pair (Set / Get) | Type | Threading / Description |
|---|---|---|
| `SetGravity` / `GetGravity` | `FVector` | `BlueprintThreadSafe` / Gravity vector |
| `SetEnableWind` / `GetEnableWind` | `bool` | `BlueprintThreadSafe` / Enable WindDirectionalSource |
| `SetWindScale` / `GetWindScale` | `float` | `BlueprintThreadSafe` / Wind influence scale |
| `SetAllowWorldCollision` / `GetAllowWorldCollision` | `bool` | `BlueprintThreadSafe` / Enable World Collision |
| `SetLimitsDataAsset` / `GetLimitsDataAsset` | `UKawaiiPhysicsLimitsDataAsset*` | `BlueprintThreadSafe` / Collision Data Asset |
| `SetSharedCollisionSource` / `GetSharedCollisionSource` | `bool` | `BlueprintThreadSafe` / Toggle Shared Collision Source |
| `SetUseSharedCollision` / `GetUseSharedCollision` | `bool` | `BlueprintThreadSafe` / Toggle Shared Collision Target |
| `SetSharedCollisionGroupTag` / `GetSharedCollisionGroupTag` | `FGameplayTag` | `BlueprintThreadSafe` / Shared Collision group tag |

<details>
<summary>View C++ signatures (External Forces, Collision, and Shared Collision)</summary>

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

### AddExternalForceWithExecResult and Deprecated APIs {#addexternalforcewithexecresult}

v1.22.0 standardized naming across single-node and component-wide APIs. Legacy names remain available for compatibility, but new code should use the recommended APIs ([Changes since v1.21](/docs/api/runtime-properties#details-changes)).

| Function | Status | Threading / Role |
|---|---|---|
| `AddExternalForceWithExecResult` | **Recommended** | `BlueprintThreadSafe` / Adds an external force with `ExecResult` exec branches |
| `AddExternalForce` | Deprecated (v1.22.0) | `BlueprintThreadSafe` / Adds an external force (`bool` return) → use `AddExternalForceWithExecResult` |
| `AddExternalForcesToComponent` | Deprecated (v1.22.0) | `BlueprintThreadSafe` / Adds forces to component → use `AddExternalForcesOnComponent` |
| `RemoveExternalForcesFromComponent` | Deprecated (v1.22.0) | `BlueprintThreadSafe` / Removes forces from component → use `RemoveExternalForcesOnComponent` |
| `SetAlphaToComponent` | Deprecated (v1.22.0) | `BlueprintThreadSafe` / Sets Alpha on component nodes → use `SetAlphaOnComponent` |
| `GetAlphaFromComponent` | Deprecated (v1.22.0) | `BlueprintThreadSafe` / Gets Alpha from first matching node → use `GetAlphaOnComponent` |

### External Force Property Access

Reads and writes properties on an external force entry by index in a type-safe manner. `Set*` returns `FKawaiiPhysicsReference` (chainable) and `Get*` returns the typed value; all output `ExecResult` (`EKawaiiPhysicsAccessExternalForceResult`) via `ExpandEnumAsExecs`.

| Value Type | Set / Get Functions |
|---|---|
| `bool` | `SetExternalForceBoolProperty` / `GetExternalForceBoolProperty` |
| `int32` | `SetExternalForceIntProperty` / `GetExternalForceIntProperty` |
| `float` | `SetExternalForceFloatProperty` / `GetExternalForceFloatProperty` |
| `FVector` | `SetExternalForceVectorProperty` / `GetExternalForceVectorProperty` |
| `FRotator` | `SetExternalForceRotatorProperty` / `GetExternalForceRotatorProperty` |
| `FTransform` | `SetExternalForceTransformProperty` / `GetExternalForceTransformProperty` |
| Wildcard (any type) | `SetExternalForceWildcardProperty` / `GetExternalForceWildcardProperty` |

:::note Wildcard variant notes
The Wildcard functions use Blueprint `CustomThunk`, return `void` (passing values by reference), and do not return `FKawaiiPhysicsReference`. Prefer the dedicated typed variants when the property type is known.
:::

<details>
<summary>View C++ signatures (External Force / Alpha / Property Access)</summary>

```cpp
// Deprecated (v1.22.0): Prefer AddExternalForceWithExecResult in new code
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static bool AddExternalForce(
    const FKawaiiPhysicsReference& KawaiiPhysics,
    FInstancedStruct& ExternalForce,
    UObject* Owner,
    bool bIsOneShot = false
);

// Recommended: Exposes Valid/NotValid exec branches
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics",
    meta=(BlueprintThreadSafe, ExpandEnumAsExecs = "ExecResult"))
static FKawaiiPhysicsReference AddExternalForceWithExecResult(
    EKawaiiPhysicsAccessExternalForceResult& ExecResult,
    const FKawaiiPhysicsReference& KawaiiPhysics,
    FInstancedStruct& ExternalForce,
    UObject* Owner
);

// Deprecated (v1.22.0): Prefer AddExternalForcesOnComponent in new code
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static bool AddExternalForcesToComponent(
    USkeletalMeshComponent* MeshComp,
    UPARAM(ref) TArray<FInstancedStruct>& ExternalForces,
    UObject* Owner,
    UPARAM(ref) FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch = false,
    bool bIsOneShot = false
);

// Deprecated (v1.22.0): Prefer RemoveExternalForcesOnComponent in new code
UFUNCTION(BlueprintCallable, Category = "Kawaii Physics", meta=(BlueprintThreadSafe))
static bool RemoveExternalForcesFromComponent(
    USkeletalMeshComponent* MeshComp,
    UObject* Owner,
    UPARAM(ref) FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch = false
);

// Deprecated (v1.22.0): Prefer SetAlphaOnComponent / GetAlphaOnComponent in new code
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

// External Force property access (bool example; Int / Float / Vector / Rotator / Transform follow the same pattern)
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

## Usage Examples

<Tabs>
<TabItem value="bp" label="Blueprint" default>

### Reset After Teleport

```text
Event: On Teleport
  → Get Anim Instance from Mesh
  → Get Linked Anim Graph Instance by Tag
  → Get Anim Node By Tag
  → Convert to Kawaii Physics
  → Call ResetDynamics
```

### Apply External Force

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

This example assumes the Linked Anim Graph tag is `HairPhysics` and the target node's `KawaiiPhysicsTag` is `KawaiiPhysics.Hair`.

```cpp
#include "KawaiiPhysicsLibrary.h"

void AMyCharacter::OnTeleport()
{
    UAnimInstance* AnimInstance = GetMesh()->GetAnimInstance();
    if (!AnimInstance)
    {
        return;
    }

    // The Linked Anim Graph tag is specified as an FName.
    UAnimInstance* LinkedAnimInstance =
        AnimInstance->GetLinkedAnimGraphInstanceByTag(FName(TEXT("HairPhysics")));
    if (!LinkedAnimInstance)
    {
        return;
    }

    // Use a Gameplay Tag to filter KawaiiPhysics nodes.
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
    // Configure external forces...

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

## Related

- [FAnimNode_KawaiiPhysics](/docs/api/animnode-kawaiiphysics)
- [Node Properties and Presets](/docs/api/runtime-properties)
- [Transient Effects and Wind](/docs/api/transient-effects)
- [Runtime Diagnostic Data](/docs/api/runtime-diagnostics)
- [External Forces Parameters](/docs/parameters/external-forces)
