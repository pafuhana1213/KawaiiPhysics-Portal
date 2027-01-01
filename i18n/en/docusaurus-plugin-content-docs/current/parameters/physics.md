---
sidebar_position: 2
title: "Physics Parameters"
description: "Complete parameter reference for KawaiiPhysics node physics, simulation space, bone setup, subdivision, warm-up, and curves."
---

# Physics Parameters

<!-- AUTO-GENERATED: This page is auto-generated from source code -->

<FeatureLead audience="Reference">
Complete specification of all parameters controlling physics simulation, coordinate spaces, and bone chains on the KawaiiPhysics node. For practical sway tuning workflows, see <Link to="/docs/features/physics-setup">Adjusting the Sway</Link>.
</FeatureLead>

[View Source (AnimNode_KawaiiPhysics.h)](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## Parameter Quick Reference

Find the parameter you need below and jump directly to its details.

### Physics Settings (Core Sway Settings)

| Parameter | Type | Default | Role |
|---|---|---|---|
| [`Damping`](#damping) | `float` | `0.1` | How quickly sway settles (higher stops faster) |
| [`Stiffness`](#stiffness) | `float` | `0.05` | How strongly bones return to the animated pose (higher is stiffer) |
| [`WorldDampingLocation`](#worlddampinglocation) | `float` | `0.8` | Suppresses reflection of character movement (`1` = no sway from movement) |
| [`WorldDampingRotation`](#worlddampingrotation) | `float` | `0.8` | Suppresses reflection of character rotation (`1` = no sway from rotation) |
| [`Radius`](#radius) | `float` | `3.0` | Bone collision radius (UI name: Collision Radius) |
| [`LimitAngleMode`](#limitanglemode) <VersionBadge>v1.22+</VersionBadge> | `Enum` | `Cone` | Angle limit shape (`Cone` / `Per Axis`) |
| [`LimitAngle`](#limitangle) | `float` | `0.0` | Conical rotation limit angle in degrees (`0` = unlimited) |
| [`PerAxisLimitAngle`](#peraxislimitangle) <VersionBadge>v1.22+</VersionBadge> | `Struct` | `±30°` | Per-axis rotation limits around the parent bone (`0` = locked) |

### Simulation & Movement Settings

| Parameter | Type | Default | Role |
|---|---|---|---|
| [`SimulationSpace`](#simulationspace) | `Enum` | `ComponentSpace` | Coordinate space for simulation (`Component` / `World` / `BaseBone`) |
| [`SimulationBaseBone`](#simulationbasebone) | `FBoneReference` | — | Reference bone when `BaseBoneSpace` is selected |
| [`TargetFramerate`](#targetframerate) | `int32` | `60` | Reference framerate for physics simulation |
| [`TimeScale`](#timescale) <VersionBadge>v1.22+</VersionBadge> | `float` | `1.0` | Physics time multiplier for this node only (`0.01`–`10`) |
| [`TeleportDistanceThreshold`](#teleportdistancethreshold) | `float` | `300.0` | Ignores single-frame movement exceeding this distance (cm) |
| [`TeleportRotationThreshold`](#teleportrotationthreshold) | `float` | `10.0` | Ignores single-frame rotation exceeding this angle (degrees) |
| [`PlanarConstraint`](#planarconstraint) | `Enum` | `None` | Locks bone motion to the plane perpendicular to a parent bone axis |
| [`SkelCompMoveScale`](#skelcompmovescale) | `FVector` | `(1, 1, 1)` | Per-axis scale applied to component movement before simulation |

### Bones, Subdivision, Warm-up & Misc

| Parameter | Type | Default | Role |
|---|---|---|---|
| [`RootBone`](#rootbone) / [`ExcludeBones`](#excludebones) / [`AdditionalRootBones`](#additionalrootbones) | `FBoneReference` | — | Primary root bone, excluded bones, and additional root chains |
| [`DummyBoneLength`](#dummybonelength) | `float` | `0.0` | Length of virtual dummy bone appended to terminal bones |
| [`BoneForwardAxis`](#boneforwardaxis) | `Enum` | `X_Positive` | Bone forward axis (affects dummy placement and angle limits) |
| [`BoneSubdivisionCount`](#bonesubdivisioncount) | `int32` | `0` | Minimum vertical dummy subdivisions inserted between bones (`0`–`10`) |
| [`bBoneSubdivisionCollisionOnly`](#bbonesubdivisioncollisiononly) | `bool` | `true` | Limits inter-bone dummies to collision/constraints only (lightweight) |
| [`bBoneSubdivisionDensifyByRadius`](#bbonesubdivisiondensifybyradius) | `bool` | `false` | Auto-inserts dummies based on `Radius` (up to 50 per segment) |
| [`BoneConstraintSubdivisionCount`](#boneconstraintsubdivisioncount) | `int32` | `0` | Horizontal subdivisions along BoneConstraints (`0`–`10`) |
| [`BoneConstraintSubdivisionFeedbackScale`](#boneconstraintsubdivisionfeedbackscale) | `float` | `1.0` | Strength of transferring bridge-dummy push-out to real bones (`0`–`2`) |
| [`WarmUpFrames`](#warmupframes) / [`bNeedWarmUp`](#bneedwarmup) / [`bUseWarmUpWhenResetDynamics`](#busewarmupwhenresetdynamics) | `int32` / `bool` | `0` / `false` / `true` | Physics idle pre-roll on startup or dynamics reset |
| [`Curve Control`](#curve-control) | `FRuntimeFloatCurve` | — | Multiplies each parameter along root-to-tip bone-length ratio |
| [`bUpdatePhysicsSettingsInGame`](#bupdatephysicssettingsingame) / [`ResetBoneTransformWhenBoneNotFound`](#resetbonetransformwhenbonenotfound) | `bool` | `true` / `false` | Per-frame parameter refresh / reset when target bone is missing |

---

## FKawaiiPhysicsSettings (Physics Settings)

The core physics struct assigned to the node's `PhysicsSettings` property. Each member can be modulated by bone-length ratio using [Curve Control](#curve-control).

<details>
<summary>C++ struct definition (FKawaiiPhysicsSettings)</summary>

```cpp
USTRUCT(BlueprintType)
struct KAWAIIPHYSICS_API FKawaiiPhysicsSettings
{
    float Damping = 0.1f;
    float Stiffness = 0.05f;
    float WorldDampingLocation = 0.8f;
    float WorldDampingRotation = 0.8f;
    float Radius = 3.0f;
    EKawaiiPhysicsLimitAngleMode LimitAngleMode = EKawaiiPhysicsLimitAngleMode::Cone;
    float LimitAngle = 0.0f;
    FKawaiiPhysicsPerAxisLimitAngle PerAxisLimitAngle;
};
```

</details>

### Damping

<ParamMeta type="float" defaultValue="0.1" range="0.0 or higher" category="KawaiiPhysics" />

Controls how quickly sway settles. **Smaller** values feel lighter and sway longer; **larger** values feel heavier and come to rest sooner. See [Adjusting the Sway](/docs/features/physics-setup) for comparison recordings.

### Stiffness

<ParamMeta type="float" defaultValue="0.05" range="0.0 or higher" category="KawaiiPhysics" />

Restoring force that pulls bones back toward the input animation pose. **Higher** values hold the animated shape more rigidly; **lower** values allow softer, wider sway.

### WorldDampingLocation

<ParamMeta type="float" defaultValue="0.8" range="0.0 or higher" category="KawaiiPhysics" />

Suppression factor for reflecting the SkeletalMeshComponent's world-space **movement** into sway (actual reflection factor = `1 - WorldDampingLocation`). `0` reflects movement fully; `1` follows the component exactly (no sway). See [Adjusting the Sway (World Damping)](/docs/features/physics-setup#world-damping) for value comparisons.

### WorldDampingRotation

<ParamMeta type="float" defaultValue="0.8" range="0.0 or higher" category="KawaiiPhysics" />

Suppression factor for reflecting component **rotation** into sway (actual reflection factor = `1 - WorldDampingRotation`). Note that higher values reduce sway—do not confuse it with a reflection multiplier.

### Radius

<ParamMeta type="float" defaultValue="3.0" range="0.0 or higher" displayName="Collision Radius" category="KawaiiPhysics" />

Radius (cm) of the collision sphere attached to each bone. Used for push-out resolution against spherical, capsule, and other colliders.

### LimitAngleMode {#limitanglemode}

<ParamMeta type="EKawaiiPhysicsLimitAngleMode" defaultValue="Cone" displayName="Limit Angle Mode" category="KawaiiPhysics" since="v1.22+" />

Selects the shape used to constrain bending angles.

| Value | Description | Property Used |
|---|---|---|
| `Cone` | Uniform conical limit centered on the animated pose direction | `LimitAngle` |
| `Per Axis` | Independent limits per parent bone local axis (supports hinges and one-sided bends) | `PerAxisLimitAngle` |

### LimitAngle

<ParamMeta type="float" defaultValue="0.0 (unlimited)" range="0.0 or higher" category="KawaiiPhysics" />

Maximum angle (degrees) when `LimitAngleMode = Cone`. Limits the angular difference from the input pose direction to prevent erratic motion. `0` disables the limit. See [Adjusting the Sway](/docs/features/physics-setup) for comparison recordings.

### PerAxisLimitAngle {#peraxislimitangle}

<ParamMeta type="FKawaiiPhysicsPerAxisLimitAngle" defaultValue="X/Y/Z: -30 to 30" displayName="Per Axis Limit Angle" category="KawaiiPhysics" since="v1.22+" />

When `LimitAngleMode = Per Axis`, specifies allowed rotation bounds (`Min: -180` to `0`, `Max: 0` to `180`) for each parent bone local axis X / Y / Z. The Details panel provides quick **Lock (0/0)** and **Free (-180/180)** buttons on each axis.

:::warning `0` means the opposite of Cone mode
In `LimitAngle`, `0` means "unlimited", whereas in `PerAxisLimitAngle`, `0` means "lock that direction."
:::

<DocVideo
  src="/video/sample/per-axis-limit-angle.mp4"
  poster="/video/sample/per-axis-limit-angle.jpg"
  alt="Comparison recording of three chains: Cone 60, hinge limit, and one-sided limit"
  caption="Official sample exhibit 2.11: Left is Cone 60, center is a hinge (Y locked, Z ±60), and right is a one-sided bend (Y locked, Z 0 to 60)."
/>

<details>
<summary>Detailed behavior (active axes, preview visualization, curve multiplier, Details panel)</summary>

![Details panel configured with Per Axis limit angles](/img/editor/per-axis-limit-angle-details-ja.webp)

*Details panel for the center chain in exhibit 2.11 (editor UI shown in Japanese). Because `BoneForwardAxis` is `X_Positive`, X is the twist axis and is disabled.*

- **Active axes**: The axis matching `BoneForwardAxis` is the twist axis and is ignored; the remaining two axes (e.g., Y and Z for `X_Positive`) define the boundary. Equal bounds form a circle; unequal bounds form an ellipse.
- **Checking axis orientation**: The AnimBP viewport preview renders the limit boundary, rotation axes, and positive/negative endpoints. A warning appears if `BoneForwardAxis` deviates from the actual bone direction by more than 45° (excluding direct children of Root and dummy bones).
- **Curves and multipliers**: `LimitAngleCurveData` and the `LimitAngle` multiplier in [Settings Multipliers](/docs/features/settings-multipliers#details-fields) scale every axis `Min` / `Max` (a multiplier of `0` locks all axes).

</details>

---

## Simulation Settings

### SimulationSpace

<ParamMeta type="EKawaiiPhysicsSimulationSpace" defaultValue="ComponentSpace" category="Physics Settings" />

Coordinate system used for physics calculations. Spaces other than `ComponentSpace` incur a small overhead, but prevent instability from sudden Root bone movement or rotation.

| Value | Description |
|---|---|
| `ComponentSpace` | Simulates in component space (default, fastest) |
| `WorldSpace` | Simulates in world space (avoids artifacts from sudden Root bone movement/rotation) |
| `BaseBoneSpace` | Simulates in the coordinate space of `SimulationBaseBone` |

<details>
<summary>View SimulationSpace comparison diagram</summary>

![SimulationSpace comparison](/img/generated/simulation-space-comparison.svg)

*(Diagram labels are in Japanese.)*

</details>

### SimulationBaseBone

<ParamMeta type="FBoneReference" category="Physics Settings" />

Reference bone used when `SimulationSpace` is set to `BaseBoneSpace`.

### TargetFramerate

<ParamMeta type="int32" defaultValue="60" category="Physics Settings" />

Reference framerate (fps) for the physics simulation.

### TimeScale {#timescale}

<ParamMeta type="float" defaultValue="1.0" range="0.01–10 (slider 0.01–2)" category="Physics Settings" since="v1.22+" />

Slows down or speeds up only this node's physics time independently of world or actor time (`0.5` = half speed, `2` = double speed). Prevents sway from fluttering at real-time speed when only the animation is played in slow motion.

<DocVideo
  src="/video/sample/time-scale.mp4"
  poster="/video/sample/time-scale.jpg"
  alt="Both characters play a 0.25x animation; TimeScale 0.25 on the left sways in slow motion while 1.0 on the right sways in real time"
  caption="Official sample exhibit 2.12: Both characters play a 0.25x run animation. On the left (TimeScale 0.25), the sway matches the animation; on the right (1.0), only the hair sways at real-time speed."
/>

| Method (0.25x animation playback) | Animation Speed | Sway Speed |
|---|---|---|
| Do nothing | 0.25x | 1x (only sway is fast) |
| Actor `CustomTimeDilation = 0.25` | 0.0625x (slower still) | 0.25x |
| Node `TimeScale = 0.25` | **0.25x** | **0.25x** |

<details>
<summary>Detailed behavior (scope, why 0 is disallowed, fixed substepping, runtime changes)</summary>

- **What it affects**: Applied once to the frame's `dt`, so substep accumulation, gravity, integration, external forces ([External Force Presets](/docs/features/external-force-presets) / ProceduralWind), and transient effect lifetimes ([Transient Effects API](/docs/api/transient-effects)) all advance at the same rate. The only exception is shared wind phase from a [Shared Publisher](/docs/features/shared-publisher), which advances in world time.
- **Difference from external force `TimeScale`**: `TimeScale` on `FKawaiiPhysics_ExternalForce_Curve` or ProceduralWind only scales that individual force's progression. The node's `TimeScale` scales the entire node's physics time.
- **Why it cannot be `0`**: Clamped to `0.01`–`10` (NaN/infinity becomes `1`). Stopping physics time does not stop the animation pose or component, so resuming would convert accumulated motion into a violent snap. Use `Alpha = 0` to turn off the physics effect instead.
- **Fixed substepping**: With [Fixed Substepping](/docs/advanced/fixed-substepping) enabled (default), changing `TimeScale` preserves the exact motion trajectory. Above 1x speed, any steps exceeding `MaxSubsteps` per frame are dropped and development builds log a warning once per node.
- **Runtime changes & presets**: Change via the pin (hidden by default) or `SetNodeFloatProperty` (see [Runtime Control](/docs/advanced/runtime-control#timescale)). Because it is runtime state (`RuntimeOnly`), it is excluded from [preset](/docs/features/settings-presets#runtime-only) copy, apply, and diff.

</details>

### TeleportDistanceThreshold

<ParamMeta type="float" defaultValue="300.0" range="0.0 or higher" />

When SkeletalMeshComponent movement in a single frame exceeds this distance (cm), that movement is not reflected into sway. Prevents violent snaps during teleports or respawns (see [Adjusting the Sway (Teleport)](/docs/features/physics-setup#teleport)).

### TeleportRotationThreshold

<ParamMeta type="float" defaultValue="10.0" range="0.0 or higher (0 disables)" />

When single-frame component rotation exceeds this angle (degrees), that rotation is not reflected into sway.

<details>
<summary>Movement check change since v1.22.0</summary>

Both thresholds compare movement and rotation since the immediately preceding frame. Even when a frame runs zero physics steps (small `TimeScale` or high framerate), accumulated movement across frames is no longer used for the check (v1.21 compared accumulated movement, which could trigger false teleports during ordinary turns).

</details>

### PlanarConstraint

<ParamMeta type="EPlanarConstraint" defaultValue="None" />

Constrains each bone's movement to the plane passing through its parent bone and perpendicular to the specified parent local axis (`X` / `Y` / `Z`, from the input pose).

<details>
<summary>View PlanarConstraint diagram</summary>

![Effect of PlanarConstraint](/img/generated/planar-constraint-effect.svg)

*(Diagram labels are in Japanese.)*

</details>

### SkelCompMoveScale

<ParamMeta type="FVector" defaultValue="(1, 1, 1)" />

Per-axis component-space scale applied when reflecting component movement into sway. Setting an axis to `0` ignores movement along that axis (see [Adjusting the Sway (World Damping)](/docs/features/physics-setup#world-damping)).

---

## Bone Settings

### RootBone

<ParamMeta type="FBoneReference" category="Bones" />

Parent bone of the controlled bone chain (`RootBone` itself does not sway; its descendants do).

### ExcludeBones

<ParamMeta type="TArray<FBoneReference>" category="Bones" />

Bones excluded from physics simulation. Each listed bone and all of its descendants are excluded.

### AdditionalRootBones

<ParamMeta type="TArray<FKawaiiPhysicsRootBoneSetting>" category="Bones" />

Additional root chains controlled with the same settings in a single node. Each entry contains `RootBone`, `OverrideExcludeBones`, and `bUseOverrideExcludeBones`.

### DummyBoneLength

<ParamMeta type="float" defaultValue="0.0" range="0.0 or higher" />

When greater than `0`, appends a virtual dummy bone past each terminal bone to improve rotation and sway stability at chain tips.

<DocVideo
  src="/video/sample/dummy-bone-length.mp4"
  poster="/video/sample/dummy-bone-length.jpg"
  alt="Comparison recording of DummyBoneLength 0, 5, and 50 on chain tips"
  caption="Official sample exhibit 1.2: Watch the bottom link. Left (0) hangs straight down, center (5) swings widely, and right (50) follows with a slower arc."
/>

### BoneForwardAxis

<ParamMeta type="EBoneForwardAxis" defaultValue="X_Positive" />

Forward axis of the bones (`Positive` / `Negative` along `X` / `Y` / `Z`). Affects dummy bone placement and the twist axis for `PerAxisLimitAngle`.

---

## Bone Subdivision

Inserts virtual dummy bones inside the simulation without modifying the real skeleton to close collision gaps. See the [Bone Subdivision guide](/docs/features/bone-subdivision) for details.

### BoneSubdivisionCount

<ParamMeta type="int32" defaultValue="0" range="0–10" category="Bones|Bone Subdivision" />

Minimum number of vertical dummy subdivisions inserted between adjacent real bones (`0` disables).

### bBoneSubdivisionCollisionOnly

<ParamMeta type="bool" defaultValue="true" category="Bones|Bone Subdivision" />

Active when `BoneSubdivisionCount > 0`. Skips velocity integration (gravity, wind, etc.) on inter-bone dummies so they participate only in collision and constraints (lightweight).

:::warning Behavior fix in v1.22
v1.22 fixes a bug where collision-only subdivision changed how a chain swayed even when touching nothing; `Stiffness` now takes effect as configured. Assets tuned in v1.21 may sway differently.
:::

### bBoneSubdivisionDensifyByRadius

<ParamMeta type="bool" defaultValue="false" category="Bones|Bone Subdivision" />

Active when `BoneSubdivisionCount > 0`. Automatically adds dummies based on `Radius` so collision spheres cover gaps between bones (up to 50 per segment).

### BoneConstraintSubdivisionCount

<ParamMeta type="int32" defaultValue="0" range="0–10" category="Bones|Bone Subdivision" />

Number of collision-proxy dummies (bridge dummies) inserted along horizontal BoneConstraints to block penetration between adjacent bone columns (independent of `BoneSubdivisionCount`).

### BoneConstraintSubdivisionFeedbackScale

<ParamMeta type="float" defaultValue="1.0" range="0.0–2.0" category="Bones|Bone Subdivision" />

Active when `BoneConstraintSubdivisionCount > 0`. Controls how strongly collision push-out on a bridge dummy is transferred back to its endpoint real bones (`0` = none, `1` = standard).

---

## Warm-up, Curves & Misc

### WarmUpFrames

<ParamMeta type="int32" defaultValue="0" range="0 or higher" />

Number of physics pre-roll iterations. Useful when you want chains to appear already settled on spawn or reset.

### bNeedWarmUp

<ParamMeta type="bool" defaultValue="false" />

Runs warm-up on the next evaluation when `WarmUpFrames >= 1`, then automatically resets to `false`.

### bUseWarmUpWhenResetDynamics

<ParamMeta type="bool" defaultValue="true" />

Runs `WarmUpFrames` of pre-roll during `ResetDynamics` (works even when `bNeedWarmUp` is `false`).

### Curve Control {#curve-control}

The curves below are evaluated by bone-length ratio from `RootBone` (`0.0`–`1.0`, relative to the longest path) and act as **multipliers on each base value** (for example, base `0.05` × curve `0.5` = `0.025`). See [Curve Editor](/docs/features/curve-editor) for details.

| Curve Property | Modulated Parameter |
|---|---|
| `DampingCurveData` | `Damping` |
| `StiffnessCurveData` | `Stiffness` |
| `WorldDampingLocationCurveData` | `WorldDampingLocation` |
| `WorldDampingRotationCurveData` | `WorldDampingRotation` |
| `RadiusCurveData` | `Radius` |
| `LimitAngleCurveData` | `LimitAngle` / `PerAxisLimitAngle` |

### bUpdatePhysicsSettingsInGame

<ParamMeta type="bool" defaultValue="true" />

Refreshes per-bone physics settings every frame. Disabling saves minor overhead, but prevents runtime parameter updates from taking effect.

### ResetBoneTransformWhenBoneNotFound

<ParamMeta type="bool" defaultValue="false" />

Resets bone transforms when a target bone cannot be found. Normally leave this set to `false`.
