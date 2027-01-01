---
sidebar_position: 4
title: "Limits Parameters"
description: "Reference for KawaiiPhysics Bone Constraint, Sync Bone, angle limits, and limits Data Assets."
---

# Limits Parameters

<!-- AUTO-GENERATED: This page is auto-generated from source code -->

<FeatureLead audience="Reference">
Complete specification of Bone Constraint (inter-bone distance constraints), Sync Bone (movement synchronization), and rotation angle limit parameters. For practical workflows, see <Link to="/docs/features/bone-constraint">Bone Constraint</Link>, <Link to="/docs/features/sync-bone">Sync Bone</Link>, and <Link to="/docs/features/bone-subdivision">Bone Subdivision</Link>.
</FeatureLead>

[View Source (AnimNode_KawaiiPhysics.h)](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## Parameter Quick Reference

| Parameter | Category | Type | Default | Role |
|---|---|---|---|---|
| [`BoneConstraintGlobalComplianceType`](#boneconstraintglobalcompliancetype) | Bone Constraint | `EXPBDComplianceType` | `Leather` | Compliance material preset for bone constraints |
| [`BoneConstraintIterationCountBeforeCollision`](#boneconstraintiterationcountbeforecollision) | Bone Constraint | `int32` | `1` | Constraint solver iterations before collision |
| [`BoneConstraintIterationCountAfterCollision`](#boneconstraintiterationcountaftercollision) | Bone Constraint | `int32` | `1` | Constraint solver iterations after collision |
| [`bAutoAddChildDummyBoneConstraint`](#bautoaddchilddummyboneconstraint) | Bone Constraint | `bool` | `true` | Automatically adds constraints between terminal dummy bones |
| [`BoneConstraints`](#boneconstraints) | Bone Constraint | `TArray<FModifyBoneConstraint>` | — | List of constrained bone pairs |
| [`BoneConstraintsDataAsset`](#boneconstraintsdataasset) | Bone Constraint | `TObjectPtr<UKawaiiPhysicsBoneConstraintsDataAsset>` | `nullptr` | Data Asset from which bone constraints are loaded |
| [`SyncBones`](#syncbones) | Sync Bone | `TArray<FKawaiiPhysicsSyncBone>` | — | Source and target bone synchronization list |
| [`LimitAngle`](#limitangle) | Angle Limit | `float` | `0.0` | Conical rotation limit angle (`0` = unlimited) |
| [`LimitAngleMode` / `PerAxisLimitAngle`](#limitanglemode-and-peraxislimitangle) <VersionBadge>v1.22+</VersionBadge> | Angle Limit | `Enum` / `Struct` | `Cone` / `±30°` | Per-axis rotation limits around the parent bone |

---

## Bone Constraint {#bone-constraint}

Constraint settings that maintain the distance between bone pairs. Useful for skirts and cloth panels to prevent adjacent bone chains from spreading apart or letting legs poke through.

<DocVideo
  src="/video/sample/bone-constraint.mp4"
  poster="/video/sample/bone-constraint.jpg"
  alt="Comparison recording showing legs penetrating an unconstrained skirt on the left, while a skirt with BoneConstraints and Subdivision on the right lifts cleanly over the legs"
  caption="Official sample exhibit 5.1: On the left (no constraints), legs penetrate the skirt. On the right, BoneConstraints combined with BoneSubdivisionCount = 1 and BoneConstraintSubdivisionCount = 2 lets the hem lift cleanly around the legs."
/>

### BoneConstraintGlobalComplianceType

<ParamMeta type="EXPBDComplianceType" defaultValue="Leather" displayName="Compliance Type" category="Limits|Bone Constraint" />

XPBD compliance preset used by Bone Constraint (background: [About XPBD Stiffness](http://blog.mmacklin.com/2016/10/12/xpbd-slides-and-stiffness/)).

| Value | Stiffness Feel |
|---|---|
| `Concrete` | Concrete (stiffest) |
| `Wood` | Wood |
| `Leather` | Leather (default) |
| `Tendon` | Tendon |
| `Rubber` | Rubber |
| `Muscle` | Muscle |
| `Fat` | Fat (softest) |

<details>
<summary>View compliance type comparison diagram</summary>

![Comparison of compliance types](/img/generated/compliance-type-comparison.svg)

*Relative stiffness across compliance presets. (Diagram labels are in Japanese.)*

</details>

### BoneConstraintIterationCountBeforeCollision

<ParamMeta type="int32" defaultValue="1" displayName="Pre-collision Iteration Count" category="Limits|Bone Constraint" />

Number of Bone Constraint solver iterations executed **before** collision resolution.

### BoneConstraintIterationCountAfterCollision

<ParamMeta type="int32" defaultValue="1" displayName="Post-collision Iteration Count" category="Limits|Bone Constraint" />

Number of Bone Constraint solver iterations executed **after** collision resolution.

<details>
<summary>View iteration count effect diagram</summary>

![Effect of iteration count](/img/generated/bone-constraint-iteration.svg)

*Higher iteration counts converge inter-bone distances more evenly. (Diagram labels are in Japanese.)*

</details>

### bAutoAddChildDummyBoneConstraint

<ParamMeta type="bool" defaultValue="true" displayName="Auto-add Dummy Bone" category="Limits|Bone Constraint" />

When terminal bones are included in a Bone Constraint, automatically adds constraints between their generated child dummy bones as well.

### BoneConstraints

<ParamMeta type="TArray<FModifyBoneConstraint>" displayName="Bone Constraint List" category="Limits|Bone Constraint" />

Array of bone pairs to constrain.

| `FModifyBoneConstraint` Property | Type | Description |
|---|---|---|
| `Bone1` | `FBoneReference` | First bone of the constraint |
| `Bone2` | `FBoneReference` | Second bone of the constraint |
| `bOverrideCompliance` | `bool` | Whether to override the global compliance type |
| `ComplianceType` | `EXPBDComplianceType` | Compliance type used when overridden |
| `bExcludeFromSubdivision` | `bool` | Excludes this constraint from BoneConstraint Subdivision (bridge dummies) |

### BoneConstraintsDataAsset

<ParamMeta type="TObjectPtr<UKawaiiPhysicsBoneConstraintsDataAsset>" displayName="Bone Constraints Data Asset" category="Limits|Bone Constraint" />

Loads bone pair constraints from an external Data Asset. Recommended when sharing constraint definitions across multiple AnimNodes or Animation Blueprints.

<details>
<summary>View C++ declarations</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Limits|Bone Constraint")
TArray<FModifyBoneConstraint> BoneConstraints;

UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Limits|Bone Constraint")
TObjectPtr<UKawaiiPhysicsBoneConstraintsDataAsset> BoneConstraintsDataAsset;
```

</details>

---

## Sync Bone

Applies the movement of source bones (the position offset from the reference pose) to physics-controlled bones. Source bone rotation is not applied. Useful for preventing skirts from penetrating legs (v1.21.0 added per-axis apply direction, distance attenuation, and scale curves). See the [Sync Bone guide](/docs/features/sync-bone) for details.

### SyncBones

<ParamMeta type="TArray<FKawaiiPhysicsSyncBone>" displayName="Sync Bone List" category="Force|Sync Bone" />

| Main `FKawaiiPhysicsSyncBone` Properties | Type | Description |
|---|---|---|
| `Bone` | `FBoneReference` | Source bone to sync from |
| `TargetRoots` | `TArray<FKawaiiPhysicsSyncTargetRoot>` | Target bones / chains (`bIncludeChildBones` includes descendants) |
| `GlobalScale` | `FVector` | Overall application scale (`0.0`–`1.0`, default `(1, 1, 1)`) |
| `ScaleCurveByDeltaDistance` | `FRuntimeFloatCurve` | Scales correction by the source bone's displacement distance |
| `ApplyDirectionX` / `Y` / `Z` | `ESyncBoneDirection` | Per-axis apply direction (`Both` / `Positive` / `Negative` / `None`) |
| `bEnableDistanceAttenuation` | `bool` | Enables distance-based attenuation of the sync amount |
| `AttenuationInnerRadius` / `OuterRadius` | `float` | Inner and outer attenuation radii (cm) |
| `MaxAttenuationRate` | `float` | Maximum attenuation rate (`0`–`1`) |

<details>
<summary>View C++ declaration</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Force|Sync Bone")
TArray<FKawaiiPhysicsSyncBone> SyncBones;
```

</details>

---

## Angle Limit

### LimitAngle

<ParamMeta type="float" defaultValue="0.0 (unlimited)" range="0.0 or higher" category="KawaiiPhysics" />

Limits the angular difference (in degrees) between the parent-to-child direction in the input animation and that same direction after simulation. Higher positive values allow a wider angle; `0` disables the limit.

### LimitAngleMode and PerAxisLimitAngle

Setting `LimitAngleMode` to `Per Axis` replaces `LimitAngle` with `PerAxisLimitAngle`, allowing per-axis rotation bounds around the parent bone's local axes (ideal for hinges or one-sided bends). See [Physics Parameters (PerAxisLimitAngle)](/docs/parameters/physics#peraxislimitangle) for full specifications and recordings.

---

## Loading from Data Asset

### UKawaiiPhysicsLimitsDataAsset

A Data Asset that manages collision limit shapes. Assigning a Skeleton in the editor enables bone preview.

| Property | Type | Description |
|---|---|---|
| `SphericalLimits` | `TArray<FSphericalLimit>` | Sphere collision list |
| `CapsuleLimits` | `TArray<FCapsuleLimit>` | Capsule collision list |
| `TaperedCapsuleLimits` <VersionBadge>v1.22+</VersionBadge> | `TArray<FTaperedCapsuleLimit>` | Tapered capsule collision list |
| `BoxLimits` | `TArray<FBoxLimit>` | Box collision list |
| `PlanarLimits` | `TArray<FPlanarLimit>` | Plane collision list |

### UKawaiiPhysicsBoneConstraintsDataAsset

A Data Asset that manages Bone Constraint bone pairs for reuse across multiple AnimNodes and Animation Blueprints. See [Data Assets](/docs/features/data-assets) for details.

<details>
<summary>View C++ class declaration</summary>

```cpp
UCLASS(Blueprintable)
class KAWAIIPHYSICS_API UKawaiiPhysicsLimitsDataAsset : public UDataAsset
```

</details>
