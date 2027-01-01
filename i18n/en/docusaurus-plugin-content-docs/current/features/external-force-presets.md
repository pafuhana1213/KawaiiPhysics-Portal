---
sidebar_position: 7
title: "External Force Presets"
description: "Guide to combining modular ExternalForces presets—Basic, Curve, Gravity, Wind, and ProceduralWind—plus CustomExternalForces."
---

# External Force Presets

<FeatureLead audience="For Artists, TAs & Programmers" sample="04_Forces (Exhibits 4.3, 4.4, 4.6–4.8)">
Combine modular forces in the `External Forces` array for time-varying curves, interval impulses, tip-weighted wind, and UE 5.3+ Character gravity tracking.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'A single steady force cannot express periodic impulses, curve-driven timelines, or wind that hits tips harder than roots',
      solution: 'Stack Basic, Curve, and Wind presets and shape per-bone strength with the ForceRateByBoneLengthRate curve',
    },
    {
      problem: 'Hair and cloth need to follow UE 5.3+ CharacterMovement custom gravity direction and GravityScale automatically',
      solution: 'Enable the Character tracking flags on the Gravity preset to sync directly with Character gravity',
    },
    {
      problem: 'You need project-specific force logic such as vortexes, attraction, or magnetic fields',
      solution: 'Subclass UKawaiiPhysics_CustomExternalForce in Blueprint or C++ to implement custom per-bone forces',
    },
  ]}
/>

## Preset Overview

![External Force Preset System](/img/generated/external-force-presets.svg)

*Available External Force presets and how they are applied.*

| Preset | Purpose | Coordinate Space |
|---|---|---|
| **Basic** | Steady directional push or periodic interval impulses | Configurable |
| **Curve** | Time-based X/Y/Z curve force for periodic or timeline effects | Configurable |
| **Gravity** | Gravity synced with Character gravity direction and `GravityScale` | Fixed to `WorldSpace` |
| **Wind** | Level `WindDirectionalSource` wind with bone-length curve modulation | Fixed to `WorldSpace` |
| **ProceduralWind** <VersionBadge>v1.22+</VersionBadge> | Self-contained waves, ripples, randomness, and gusts (see [Procedural Wind](/docs/features/procedural-wind)) | Configurable |

<details>
<summary>Class hierarchy & source code</summary>

```text
FKawaiiPhysics_ExternalForce (Base)
├─ FKawaiiPhysics_ExternalForce_Basic (Generic directional force)
├─ FKawaiiPhysics_ExternalForce_Curve (Time-based curve force)
├─ FKawaiiPhysics_ExternalForce_Gravity (Gravity)
├─ FKawaiiPhysics_ExternalForce_Wind (Wind)
└─ FKawaiiPhysics_ExternalForce_ProceduralWind (Procedural wind, v1.22+)
```

[View Source on GitHub](https://github.com/pafuhana1213/KawaiiPhysics/tree/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/ExternalForces)

</details>

## Common Settings & Force Space (ExternalForceSpace) {#external-force-space}

These properties are available on all standard external force presets:

| Parameter | Type | Default | Description |
|---|---|---|---|
| `bIsEnabled` | `bool` | `true` | Enables or disables this external force |
| `bDrawDebug` | `bool` | `false` | Draws force vectors in the viewport for debugging |
| `ApplyBoneFilter` | `TArray<FBoneReference>` | Empty | Restricts force to listed bones (empty applies to all) |
| `IgnoreBoneFilter` | `TArray<FBoneReference>` | Empty | Excludes listed bones from this force |
| `ExternalForceSpace` | `EExternalForceSpace` | `WorldSpace` | Coordinate space used to interpret the force vector (converted into the node's `SimulationSpace`) |
| `RandomForceScaleRange` | `FFloatInterval` | `(1.0, 1.0)` | Random multiplier range applied to force magnitude |

- **`ComponentSpace`**: Relative to the SkeletalMeshComponent axes (rotates with the character).
- **`WorldSpace`**: Relative to world axes (always pushes in the same world direction; default).
- **`BoneSpace`**: Relative to each bone's own axes (an arbitrary reference bone cannot be picked separately).

*Note: `Gravity` and `Wind` are always fixed to `WorldSpace` and do not expose `ExternalForceSpace`.*

<DocVideo
  src="/video/sample/external-force-space.mp4"
  poster="/video/sample/external-force-space.jpg"
  alt="Three characters running on a turntable: ComponentSpace hair rotates with the body, WorldSpace hair streams consistently to the right, and BoneSpace acts along each bone's local axes"
  caption="Official sample exhibit 4.6: ComponentSpace (left) rotates with the character, WorldSpace (center) streams steadily to the right, and BoneSpace (right) follows each bone's axes."
/>

<details>
<summary>C++ example: bone filters (ApplyBoneFilter / IgnoreBoneFilter)</summary>

```cpp
// Apply force only to specific bones
ApplyBoneFilter.Add(FBoneReference("hair_01"));
ApplyBoneFilter.Add(FBoneReference("hair_02"));

// Exclude specific bones
IgnoreBoneFilter.Add(FBoneReference("hair_root"));
```

</details>

## Basic: Directional Force & Interval Pushes

Applies a steady directional force or an impulse every `Interval` seconds. Final magnitude equals `ForceDir × random value in RandomForceScaleRange` (you can encode strength in `ForceDir` or keep it unit-length and control strength via `RandomForceScaleRange`).

| Parameter | Type | Default | Description |
|---|---|---|---|
| `ForceDir` | `FVector` | `(0, 0, 0)` | Force direction (and optional magnitude) |
| `ForceRateByBoneLengthRate` | `FRuntimeFloatCurve` | - | Force scale curve by normalized distance from Root Bone (`0`–`1`) |
| `Interval` | `float` | `0.0` | Application interval in seconds (`0` applies every frame) |

<DocVideo
  src="/video/sample/external-force-basic.mp4"
  poster="/video/sample/external-force-basic.jpg"
  alt="A hanging chain receives a push every 1.5 seconds with randomized strength, creating varied swing amplitudes"
  caption="Official sample exhibit 4.3: Interval = 1.5 s with RandomForceScaleRange = 50–200 applies randomized periodic pushes (compare with steady SimpleExternalForce in exhibit 4.2)."
/>

### Root-to-Tip Weighting Curve (ForceRateByBoneLengthRate)

Available across standard presets (Basic, Curve, Gravity, Wind, etc.). The horizontal axis is the normalized chain length from Root (`0.0` = root, `1.0` = tip), and the vertical axis is the force multiplier.

![Two chains with identical Basic force: without a curve the whole chain tilts straight; with a 0-to-1 curve only the tip is pushed out](/img/sample/force-rate-by-bone-length.webp)

*Official sample exhibit 4.7: without a curve (left, multiplier 1 everywhere) the entire chain tilts uniformly; with a root `0` → tip `1` curve (right) only the lower tip is pushed out.*

<details>
<summary>C++ example: FKawaiiPhysics_ExternalForce_Basic and curve setup</summary>

```cpp
FKawaiiPhysics_ExternalForce_Basic BasicForce;
BasicForce.ForceDir = FVector(100, 0, 0);
BasicForce.Interval = 0.0f; // Apply every frame

// Example: increase force toward the tip
BasicForce.ForceRateByBoneLengthRate.GetRichCurve()->AddKey(0.0f, 0.5f);
BasicForce.ForceRateByBoneLengthRate.GetRichCurve()->AddKey(1.0f, 1.5f);
```

</details>

## Curve: Time-Varying Curve Force

Drives X, Y, and Z force components along curves over time—ideal for rhythmic oscillations or timeline-style accents.

| Parameter | Type | Default | Description |
|---|---|---|---|
| `ForceCurve` | `FRuntimeVectorCurve` | - | Force vector curve over time (X-axis: time, Y-axis: X/Y/Z force) |
| `CurveEvaluateType` | `EExternalForceCurveEvaluateType` | `Single` | Evaluation mode: `Single`, `Average`, `Max`, or `Min` |
| `SubstepCount` | `int32` | `10` | Time subdivisions used when `CurveEvaluateType` is not `Single` |
| `TimeScale` | `float` | `1.0` | Playback time multiplier |
| `ForceRateByBoneLengthRate` | `FRuntimeFloatCurve` | - | Force scale curve by bone length ratio |

<DocVideo
  src="/video/sample/external-force-curve.mp4"
  poster="/video/sample/external-force-curve.jpg"
  alt="A chain swings smoothly left and right under a periodic Curve force"
  caption="Official sample exhibit 4.4: Y-axis force oscillates through 0 → 1 → 0 → -1 → 0 on a 4-second cycle."
/>

<details>
<summary>C++ example: FKawaiiPhysics_ExternalForce_Curve</summary>

```cpp
FKawaiiPhysics_ExternalForce_Curve CurveForce;
CurveForce.TimeScale = 2.0f; // Play at 2x speed
CurveForce.CurveEvaluateType = EExternalForceCurveEvaluateType::Average;
```

</details>

## Gravity: Character-Synced Gravity

Syncs automatically with UE 5.3+ Character gravity settings (custom gravity direction and `GravityScale`). Always fixed to `WorldSpace`. Official sample exhibit 4.8 compares Character `GravityScale` values of `0.1`, `1`, and `5`.

| Parameter | Type | Default | Description |
|---|---|---|---|
| `ForceRateByBoneLengthRate` | `FRuntimeFloatCurve` | - | Force scale curve by bone length ratio |
| `bUseCharacterGravityDirection` | `bool` | `false` | Uses the Character's `CustomGravityDirection` (UE 5.3+; ignored when `bUseOverrideGravityDirection` is on) |
| `bUseCharacterGravityScale` | `bool` | `false` | Multiplies by Character Movement gravity magnitude (including `GravityScale`); uses world gravity for non-Character owners |
| `bUseOverrideGravityDirection` | `bool` | `false` | Enables custom gravity direction override (takes priority over Character gravity direction) |
| `OverrideGravityDirection` | `FVector` | `(0, 0, 0)` | Custom gravity direction vector |

### Behavior Changes in v1.22.0 {#gravity-v122}

<VersionBadge>Changed in v1.22</VersionBadge>

:::warning Gravity preset behavior changes (v1.22.0+)
- **`bUseCharacterGravityScale` sign fix**: Fixed an issue where gravity pulled upward; starting in v1.22.0 it pulls downward as expected. For temporary migration to the previous direction, set CVar `a.AnimNode.KawaiiPhysics.Gravity.LegacyCharacterGravityScaleSign = 1` (planned for removal in a future release).
- **Non-Character owners**: When `bUseCharacterGravityScale` is enabled on a non-Character owner, world gravity is now applied (previously no scale was applied).
- **Override precedence**: `bUseOverrideGravityDirection` now takes priority over the Character's gravity direction.
:::

<details>
<summary>C++ example: Character sync and direction override</summary>

```cpp
// Sync with Character gravity settings (UE 5.3+)
FKawaiiPhysics_ExternalForce_Gravity GravityForce;
GravityForce.bUseCharacterGravityDirection = true;
GravityForce.bUseCharacterGravityScale = true;

// Sideways gravity (e.g., space station)
FKawaiiPhysics_ExternalForce_Gravity SideGravity;
SideGravity.bUseOverrideGravityDirection = true;
SideGravity.OverrideGravityDirection = FVector(1, 0, 0);
```

</details>

## Wind: WindDirectionalSource Integration

Reads wind from level **WindDirectionalSource** actors (always fixed to `WorldSpace`). Unlike the AnimNode's direct `bEnableWind` property, this preset lets you weight wind along the chain with `ForceRateByBoneLengthRate`.

| Parameter | Type | Default | Description |
|---|---|---|---|
| `ForceRateByBoneLengthRate` | `FRuntimeFloatCurve` | - | Force scale curve by bone length ratio |
| `WindDirectionNoiseAngle` | `float` | `0.0` | Random angular variation added to wind direction (degrees) |

1. Place a **WindDirectionalSource** in the level and set its speed and direction.
2. Add a **Wind** preset to `External Forces` on the KawaiiPhysics node.

<details>
<summary>C++ example: FKawaiiPhysics_ExternalForce_Wind</summary>

```cpp
FKawaiiPhysics_ExternalForce_Wind WindForce;
WindForce.WindDirectionNoiseAngle = 15.0f; // 15-degree random variation
```

</details>

## Custom External Forces (CustomExternalForces)

<VersionBadge variant="experimental">Experimental</VersionBadge>

:::warning Experimental Feature
`CustomExternalForces` is an experimental feature. In some cases it may not take effect until you select the AnimNode or compile the Animation Blueprint.
:::

Subclass `UKawaiiPhysics_CustomExternalForce` in Blueprint or C++ to implement custom force logic and add it to the node's `CustomExternalForces` array.

1. Create a Blueprint or C++ class inheriting from `UKawaiiPhysics_CustomExternalForce`.
2. Override **`PreApply`** (called once before processing bones) and **`Apply`** (called per bone).
3. Add an instance to `CustomExternalForces` on the KawaiiPhysics node (common properties: `bIsEnabled = true`, `bDrawDebug = false`).

<details>
<summary>C++ base class and implementation example (UKawaiiPhysics_CustomExternalForce)</summary>

```cpp
UCLASS(Abstract, Blueprintable, EditInlineNew, CollapseCategories)
class UKawaiiPhysics_CustomExternalForce : public UObject
```

```cpp
UCLASS()
class UMyCustomForce : public UKawaiiPhysics_CustomExternalForce
{
    GENERATED_BODY()

public:
    virtual void Apply_Implementation(FAnimNode_KawaiiPhysics& Node,
        int32 ModifyBoneIndex, const USkeletalMeshComponent* SkelComp,
        const FTransform& BoneTransform) override
    {
        // Custom force logic
    }
};
```

</details>

## Runtime Management & Related Pages

Presets can be added and removed dynamically from Blueprint or C++ (`AddExternalForce` / `AddExternalForcesToComponent`).

- [Runtime Control](/docs/advanced/runtime-control) — Workflow for adding and removing forces at runtime
- [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library#external-force-api) — Complete Blueprint/C++ API signatures
- [Wind and External Forces](/docs/features/wind-and-forces) / [External Forces Parameters](/docs/parameters/external-forces) / [AnimNotify](/docs/features/animnotify)
