---
sidebar_position: 1
title: "FAnimNode_KawaiiPhysics"
description: "Class structure, property tables, key methods, and type reference for the main KawaiiPhysics AnimGraph node (FAnimNode_KawaiiPhysics)."
---

# FAnimNode_KawaiiPhysics

<!-- AUTO-GENERATED: This page is auto-generated from source code -->

<FeatureLead audience="C++ / API Reference">
Class definition, property tables, key virtual methods, and enum/struct reference for the main KawaiiPhysics AnimGraph node (<code>FAnimNode_KawaiiPhysics : public FAnimNode_SkeletalControlBase</code>). For Blueprint and C++ runtime control, see <Link to="/docs/api/kawaiiphysics-library">UKawaiiPhysicsLibrary</Link>.
</FeatureLead>

[View Source (AnimNode_KawaiiPhysics.h)](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## Quick Reference by Task

| Goal | Section / Key Members |
|---|---|
| Inspect bone chain and subdivision properties | [Bones (Bone Settings)](#bones-bone-settings) (`RootBone`, `BoneSubdivisionCount`, etc.) |
| Inspect physics settings, curves, and TimeScale | [Physics Settings](#physics-settings) (`PhysicsSettings`, `TimeScale`, `*CurveData`) |
| Inspect collision, Shared Collision, and Bone Constraint | [Limits (Collision)](#limits-collision) (`SphericalLimits`, `BoneConstraints`, etc.) |
| Inspect gravity, wind, external forces, and Sync Bone | [Force (External Forces), Tag & Runtime](#force-external-forces) (`Gravity`, `ExternalForces`, `SyncBones`) |
| Understand AnimGraph evaluation lifecycle and thread boundaries | [Key Methods](#key-methods) (`PreUpdate`, `EvaluateSkeletalControl_AnyThread`) |
| Rebuild bone chains or Shared Collision after runtime changes | [Runtime Re-initialization](#runtime-re-initialization) (`RequestModifyBonesReinit`, etc.) |
| Convert transforms across simulation spaces | [Coordinate Transform Helpers](#coordinate-transform-helpers) (`ConvertSimulationSpaceTransform`, etc.) |
| Look up Enum and `FKawaiiPhysicsSettings` definitions | [Type Reference (Enum / Struct)](#type-reference) |

<details>
<summary>View C++ class definition</summary>

```cpp
USTRUCT(BlueprintType)
struct KAWAIIPHYSICS_API FAnimNode_KawaiiPhysics : public FAnimNode_SkeletalControlBase
```

</details>

---

## Bones (Bone Settings)

| Property | Type | Default | Description |
|---|---|---|---|
| `RootBone` | `FBoneReference` | — | Root bone to control (descendants are included) |
| `ExcludeBones` | `TArray<FBoneReference>` | — | Bones excluded from simulation (each bone and its descendants) |
| `AdditionalRootBones` | `TArray<FKawaiiPhysicsRootBoneSetting>` | — | Additional root bone chain settings |
| `DummyBoneLength` | `float` | `0.0` | Tip dummy bone length to improve terminal bone rotation (`0` disables, `ClampMin=0`) |
| `BoneForwardAxis` | [`EBoneForwardAxis`](#eboneforwardaxis) | `X_Positive` | Bone forward axis (affects dummy placement and angle limits) |
| `ModifyBones` | `TArray<FKawaiiPhysicsModifyBone>` | — | (Runtime / Transient) cache of physics-controlled bones |

### Bones | Bone Subdivision

| Property | Type | Default | Description |
|---|---|---|---|
| `BoneSubdivisionCount` | `int32` | `0` | Inter-bone subdivision dummy count (`0`–`10`, `0` disables) |
| `bBoneSubdivisionCollisionOnly` | `bool` | `true` | Excludes inter-bone dummies from velocity integration (collision/constraints only) |
| `bBoneSubdivisionDensifyByRadius` | `bool` | `false` | Uses `BoneSubdivisionCount` as a minimum and inserts additional dummies by radius ratio (up to 50 per segment; changing `Radius` / `RadiusCurve` while enabled requires re-init such as ABP recompile) |
| `BoneConstraintSubdivisionCount` | `int32` | `0` | Collision-proxy dummy count along horizontal BoneConstraints (`0`–`10`, `0` disables) |
| `BoneConstraintSubdivisionFeedbackScale` | `float` | `1.0` | Strength of transferring bridge-dummy collision displacement to endpoint bones (`0.0`–`2.0`) |

---

## Physics Settings

| Property | Type | Default | Description |
|---|---|---|---|
| `PhysicsSettings` | [`FKawaiiPhysicsSettings`](#fkawaiiphysicssettings) | — | Core physics settings (`Damping` / `Stiffness` / `Radius`, etc.) |
| `SimulationSpace` | [`EKawaiiPhysicsSimulationSpace`](#ekawaiiphysicssimulationspace) | `ComponentSpace` | Simulation coordinate space |
| `SimulationBaseBone` | `FBoneReference` | — | Reference bone when `BaseBoneSpace` is selected |
| `TargetFramerate` | `int32` | `60` | Target framerate for physics stepping (`ClampMin=1`) |
| `TimeScale` <VersionBadge>v1.22+</VersionBadge> | `float` | `1.0` | Physics time multiplier for this node (`ClampMin=0.01`, `ClampMax=10`, UI `0.01`–`2`, `PinHiddenByDefault`, `BlueprintReadWrite`; [details](/docs/parameters/physics#timescale)) |
| `TeleportDistanceThreshold` | `float` | `300.0` | Movement since previous frame exceeding this distance is treated as a teleport |
| `TeleportRotationThreshold` | `float` | `10.0` | Rotation since previous frame exceeding this angle is treated as a teleport |
| `PlanarConstraint` | [`EPlanarConstraint`](#eplanarconstraint) | `None` | Locks each bone to the plane perpendicular to a parent bone axis |
| `SkelCompMoveScale` | `FVector` | `(1, 1, 1)` | Per-axis scale applied when reflecting component movement into physics |
| `WarmUpFrames` | `int32` | `0` | Warm-up frame count (used when `bNeedWarmUp` is true or on `ResetDynamics` with `bUseWarmUpWhenResetDynamics`) |
| `bNeedWarmUp` | `bool` | `false` | Enables warm-up on the next evaluation |
| `bUseWarmUpWhenResetDynamics` | `bool` | `true` | Runs warm-up on `ResetDynamics` whenever `WarmUpFrames >= 1` (even if `bNeedWarmUp = false`) |
| `bUpdatePhysicsSettingsInGame` | `bool` | `true` | Refreshes per-bone physics parameters each frame (AdvancedDisplay; disable for minor perf gain) |
| `ResetBoneTransformWhenBoneNotFound` | `bool` | `false` | Resets transform when a controlled bone is missing (AdvancedDisplay) |

### Physics Settings | Curves

All curves are evaluated by bone-length ratio (`0.0`–`1.0`) from `RootBone` and multiplied into their target parameter (`FRuntimeFloatCurve`, AdvancedDisplay).

| Property | Editor Display Name | Target Parameter |
|---|---|---|
| `DampingCurveData` | Damping Rate by Bone Length Rate | `Damping` |
| `StiffnessCurveData` | Stiffness Rate by Bone Length Rate | `Stiffness` |
| `WorldDampingLocationCurveData` | World Damping Location Rate by Bone Length Rate | `WorldDampingLocation` |
| `WorldDampingRotationCurveData` | World Damping Rotation Rate by Bone Length Rate | `WorldDampingRotation` |
| `RadiusCurveData` | Radius Rate by Bone Length Rate | `Radius` |
| `LimitAngleCurveData` | LimitAngle Rate by Bone Length Rate | `LimitAngle` / `PerAxisLimitAngle` |

---

## Limits (Collision)

| Property | Type | Description |
|---|---|---|
| `SphericalLimits` | `TArray<FSphericalLimit>` | Sphere collision |
| `CapsuleLimits` | `TArray<FCapsuleLimit>` | Capsule collision |
| `BoxLimits` | `TArray<FBoxLimit>` | Box collision |
| `PlanarLimits` | `TArray<FPlanarLimit>` | Plane collision |
| `LimitsDataAsset` | `UKawaiiPhysicsLimitsDataAsset*` | Collision Data Asset (shareable) |
| `PhysicsAssetForLimits` | `UPhysicsAsset*` | Physics Asset used as a collision source (bodies on simulated bones are also imported) |

:::note Read-only preview arrays
`SphericalLimitsData`, `CapsuleLimitsData`, `BoxLimitsData`, and `PlanarLimitsData` are **Transient / VisibleAnywhere (read-only)** arrays that preview collision shapes imported from `LimitsDataAsset` or `PhysicsAssetForLimits`.
:::

### Limits | Shared Collision

| Property | Type | Default | Description |
|---|---|---|---|
| `bSharedCollisionSource` | `bool` | `false` | Publishes collision shapes (Source) |
| `bUseSharedCollision` | `bool` | `false` | Consumes shared collision shapes (Target) |
| `SharedCollisionGroupTag` | `FGameplayTag` | — | GameplayTag identifying the shared collision group |

### Limits | Bone Constraint

| Property | Type | Default | Description |
|---|---|---|---|
| `BoneConstraintGlobalComplianceType` | [`EXPBDComplianceType`](#expbdcompliancetype) | `Leather` | Compliance material preset |
| `BoneConstraintIterationCountBeforeCollision` | `int32` | `1` | Pre-collision iteration count |
| `BoneConstraintIterationCountAfterCollision` | `int32` | `1` | Post-collision iteration count |
| `bAutoAddChildDummyBoneConstraint` | `bool` | `true` | Automatically constrains child dummy bones |
| `BoneConstraints` | `TArray<FModifyBoneConstraint>` | — | Bone constraint pair list |
| `BoneConstraintsDataAsset` | `UKawaiiPhysicsBoneConstraintsDataAsset*` | — | Bone constraints Data Asset |

### Limits | World Collision

| Property | Type | Default | Description |
|---|---|---|---|
| `bAllowWorldCollision` | `bool` | `false` | Enables world collision (significantly increases physics cost) |
| `bOverrideCollisionParams` | `bool` | `false` | Inline toggle to use custom collision settings (`CollisionChannelSettings`) |
| `CollisionChannelSettings` | `FBodyInstance` | — | Custom collision settings (display name: Override SkelComp Collision Params; active when `bOverrideCollisionParams` is enabled) |
| `bIgnoreSelfComponent` | `bool` | `true` | Ignores own SkeletalMeshComponent PhysicsAsset (edit condition: `bAllowWorldCollision`) |
| `IgnoreBones` | `TArray<FBoneReference>` | — | Ignored bones list (edit condition: `!bIgnoreSelfComponent`) |
| `IgnoreBoneNamePrefix` | `TArray<FName>` | — | Ignored bone name prefixes (edit condition: `!bIgnoreSelfComponent`) |

---

## Force (External Forces), Tag & Runtime {#force-external-forces}

### Force (Gravity, Wind, External Force Presets, Sync Bone)

| Property | Category | Type | Default | Description |
|---|---|---|---|---|
| `Gravity` | Force | `FVector` | `ZeroVector` | Gravity vector |
| `bUseLegacyGravity` | Force (Advanced) | `bool` | `false` | Compatibility setting for v1.19 and earlier gravity (leave `false` for new setups) |
| `bUseDefaultGravityZProjectSetting` | Force | `bool` | `false` | Multiplies by project `DefaultGravityZ` |
| `bUseWorldSpaceGravity` | Force | `bool` | `true` | Applies gravity in world space |
| `bEnableWind` | Force | `bool` | `false` | Receives influence from `WindDirectionalSource` |
| `WindScale` | Force | `float` | `1.0` | Wind influence scale (edit condition: `bEnableWind`) |
| `WindDirectionNoiseAngle` | Force | `float` | `0.0` | Wind direction noise angle in degrees (edit condition: `bEnableWind`) |
| `SimpleExternalForce` | Force \| External Force | `FVector` | `ZeroVector` | Simple external force (adds `SimpleExternalForce * DeltaTime` to position each step) |
| `bUseWorldSpaceSimpleExternalForce` | Force \| External Force | `bool` | `true` | Applies simple external force in world space |
| `ExternalForces` | Force \| External Force | `TArray<FInstancedStruct>` | — | External force presets (Instanced Struct, extensible in C++) |
| `CustomExternalForces` | Force \| External Force | `TArray<UKawaiiPhysics_CustomExternalForce*>` | — | BP/C++ object-based external force presets (<VersionBadge variant="experimental">Experimental</VersionBadge>) |
| `SyncBones` | Force \| Sync Bone | `TArray<FKawaiiPhysicsSyncBone>` | — | Sync bone list ([Sync Bone](/docs/features/sync-bone)) |

### Tag / Runtime

| Property | Category | Type | Description |
|---|---|---|---|
| `KawaiiPhysicsTag` | Tag | `FGameplayTag` | Filtering tag |
| `DeltaTime` | KawaiiPhysics | `float` | Frame delta time (`BlueprintReadOnly`) |

---

## Key Methods

| Method | Thread | Role |
|---|---|---|
| `Initialize_AnyThread` | AnyThread | Initializes node, builds bone chains, and initializes parameters |
| `CacheBones_AnyThread` | AnyThread | Caches bone references |
| `UpdateInternal` | AnyThread | Per-frame update; since v1.22+, computes `DeltaTime = Context.GetDeltaTime() * GetEffectiveTimeScale()` |
| `GetEffectiveTimeScale` <VersionBadge>v1.22+</VersionBadge> | AnyThread | Clamps `TimeScale` (including pin values) to `0.01`–`10` (NaN/infinity becomes `1`) |
| `EvaluateSkeletalControl_AnyThread` | AnyThread | Runs physics simulation and writes bone transforms |
| `ResetDynamics` | AnyThread | Resets physics state (e.g., on teleport) |
| `HasPreUpdate` / `PreUpdate` | **GameThread** | Registers Shared Collision with the Subsystem (`InitializeSharedCollision`) and caches UObject names for warning logs once |
| `IsValidToEvaluate` | AnyThread | Checks whether the node is valid to evaluate |
| `GatherDebugData` | AnyThread | Gathers animation debug data |
| `NeedsDynamicReset` | AnyThread | Always returns `true` so `ResetDynamics` is invoked |

:::note GameThread `PreUpdate` vs. Worker Thread responsibilities
`PreUpdate()` is called only when `HasPreUpdate()` returns `true`. The physics simulation itself runs in `EvaluateSkeletalControl_AnyThread` on worker threads, while `PreUpdate` handles GameThread-only Subsystem registration and identifier caching.
:::

<details>
<summary>View C++ signatures for key methods</summary>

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

## Runtime Re-initialization

When runtime changes affect bone topology or collision configuration, these methods set a flag to safely schedule re-initialization on the next Evaluate. Called internally by setters in [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library).

| Method | Role |
|---|---|
| `RequestModifyBonesReinit()` | Rebuilds the bone chain on the next Evaluate |
| `RequestSharedCollisionReinit()` | Re-initializes Shared Collision on the next Evaluate |

## Coordinate Transform Helpers

Helpers that convert bone transforms between Component, World, and BaseBone simulation spaces.

| Method | Role |
|---|---|
| `GetBoneTransformInSimSpace` | Retrieves a bone's transform in simulation space |
| `ConvertSimulationSpaceTransform` | Converts an `FTransform` between simulation spaces |
| `ConvertSimulationSpaceVector` / `Location` / `Rotation` | Converts individual vectors, locations, or rotations |
| `ConvertSimulationSpace` | Converts all bones at once to another simulation space |

<details>
<summary>View C++ signatures for runtime re-init and coordinate transform helpers</summary>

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

## Type Reference (Enum / Struct) {#type-reference}

### FKawaiiPhysicsSettings

Core physics configuration struct (`PhysicsSettings`). Each member can be modulated by bone-length ratio via curves. See [Physics Parameters](/docs/parameters/physics) for detailed explanations and recordings.

| Member | Type | Default | Range | Description |
|---|---|---|---|---|
| `Damping` | `float` | `0.1` | `≥ 0` | Damping (**smaller** values sway more) |
| `Stiffness` | `float` | `0.05` | `≥ 0` | Stiffness (**larger** values hold the animated pose more strongly) |
| `WorldDampingLocation` | `float` | `0.8` | `≥ 0` | Suppresses reflection of component movement (reflection = `1 - value`; `1` = no sway) |
| `WorldDampingRotation` | `float` | `0.8` | `≥ 0` | Suppresses reflection of component rotation (reflection = `1 - value`) |
| `Radius` | `float` | `3.0` | `≥ 0` | Bone collision radius (display name: Collision Radius) |
| `LimitAngleMode` | [`EKawaiiPhysicsLimitAngleMode`](#ekawaiiphysicslimitanglemode) | `Cone` | — | Angle limit mode |
| `LimitAngle` | `float` | `0.0` | `≥ 0` | Max angle in `Cone` mode (degrees, `0` = unlimited) |
| `PerAxisLimitAngle` | `FKawaiiPhysicsPerAxisLimitAngle` | `-30` to `30` per axis | `Min -180..0`, `Max 0..180` | Per-axis rotation limits in `Per Axis` mode (`0` = locked) |

### EKawaiiPhysicsLimitAngleMode

- `Cone` (default): Uniform conical limit around the pose direction (uses `LimitAngle`)
- `PerAxis` (display name: `Per Axis`): Per-axis limits around the parent bone's local axes (uses `PerAxisLimitAngle`)

### EKawaiiPhysicsSimulationSpace

- `ComponentSpace` (default): Relative to the skeletal mesh component
- `WorldSpace`: World-space simulation (avoids issues from sudden root-bone motion)
- `BaseBoneSpace`: Relative to the reference bone (`SimulationBaseBone`)

### EPlanarConstraint

- `None` (default): No planar constraint
- `X` / `Y` / `Z`: Locks bones to the plane perpendicular to the specified parent bone axis

### EBoneForwardAxis

`X_Positive` (default) / `X_Negative` / `Y_Positive` / `Y_Negative` / `Z_Positive` / `Z_Negative`

### EXPBDComplianceType

`Concrete` / `Wood` / `Leather` (default) / `Tendon` / `Rubber` / `Muscle` / `Fat`

:::tip
For details on collision shapes (`FSphericalLimit`, etc.), Sync Bone (`FKawaiiPhysicsSyncBone`), and Bone Constraint (`FModifyBoneConstraint`), see the [Parameter Reference](/docs/parameters/overview).
:::

---

## Usage Example

<Tabs>
<TabItem value="bp" label="AnimGraph (Basic Steps)" default>

1. Add a KawaiiPhysics node to the AnimGraph.
2. Assign `RootBone`.
3. Tune `Damping` / `Stiffness` in `PhysicsSettings`.
4. Add collisions as needed.

</TabItem>
<TabItem value="cpp" label="Direct C++ Access">

```cpp
// Direct access from C++
FAnimNode_KawaiiPhysics* Node = ...;
Node->PhysicsSettings.Damping = 0.2f;
Node->PhysicsSettings.Stiffness = 0.1f;
Node->Gravity = FVector(0, 0, -980.0f);
```

</TabItem>
</Tabs>

## Related

- [Parameter Reference](/docs/parameters/overview)
- [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library)
- [Physics Parameters](/docs/parameters/physics)
- [Collision Parameters](/docs/parameters/collision)
