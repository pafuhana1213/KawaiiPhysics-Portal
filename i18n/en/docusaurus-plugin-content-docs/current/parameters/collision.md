---
sidebar_position: 3
title: "Collision Parameters"
description: "Reference for KawaiiPhysics collision shapes (sphere, capsule, tapered capsule, box, plane), Data Asset / PhysicsAsset loading, World Collision, and Shared Collision."
---

# Collision Parameters

<!-- AUTO-GENERATED: This page is auto-generated from source code -->

<FeatureLead audience="Reference">
Complete specification of collision parameters on the KawaiiPhysics node—local shapes, external sources, World Collision, and Shared Collision. For practical setup workflows, see <Link to="/docs/features/collision-setup">Collision Setup</Link>; for sharing collision across meshes, see <Link to="/docs/features/shared-collision">Shared Collision</Link>.
</FeatureLead>

[View Source (AnimNode_KawaiiPhysics.h)](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## Parameter Quick Reference

### Collision Shapes & Sources

| Parameter | Type | Default | Role |
|---|---|---|---|
| [`SphericalLimits`](#fsphericallimit-sphere-collision) | `TArray<FSphericalLimit>` | — | Sphere collision (supports Inner / Outer limit) |
| [`CapsuleLimits`](#fcapsulelimit-capsule-collision) | `TArray<FCapsuleLimit>` | — | Capsule collision |
| [`TaperedCapsuleLimits`](#tapered-capsule) <VersionBadge>v1.22+</VersionBadge> | `TArray<FTaperedCapsuleLimit>` | — | Tapered capsule with independent endpoint radii |
| [`BoxLimits`](#fboxlimit-box-collision) | `TArray<FBoxLimit>` | — | Box collision |
| [`PlanarLimits`](#fplanarlimit-plane-collision) | `TArray<FPlanarLimit>` | — | Plane collision |
| [`LimitsDataAsset`](#limitsdataasset) | `TObjectPtr<UKawaiiPhysicsLimitsDataAsset>` | `nullptr` | Data Asset from which collision limits are loaded |
| [`PhysicsAssetForLimits`](#physicsassetforlimits) | `TObjectPtr<UPhysicsAsset>` | `nullptr` | Physics Asset imported as a collision source |

### World Collision / Shared Collision

| Parameter | Type | Default | Role |
|---|---|---|---|
| [`bAllowWorldCollision`](#ballowworldcollision) | `bool` | `false` | Enables collision against level geometry (high cost) |
| [`bIgnoreSelfComponent`](#bignoreselfcomponent) | `bool` | `true` | Ignores this component's own PhysicsAsset in World Collision |
| [`IgnoreBones`](#ignorebones) | `TArray<FBoneReference>` | — | Bones to ignore from this component's PhysicsAsset |
| [`IgnoreBoneNamePrefix`](#ignorebonenameprefix) | `TArray<FName>` | — | Bone name prefixes to ignore from this component's PhysicsAsset |
| [`bOverrideCollisionParams`](#boverridecollisionparams) | `bool` | `false` | Uses custom collision channel settings for World Collision |
| [`bSharedCollisionSource`](#bsharedcollisionsource) | `bool` | `false` | Publishes collision to the same Actor/ChildActor family (Source) |
| [`bUseSharedCollision`](#busesharedcollision) | `bool` | `false` | Uses published shared collision (Target; mutually exclusive with Source) |
| [`SharedCollisionGroupTag`](#sharedcollisiongrouptag) | `FGameplayTag` | — | GameplayTag identifying the shared collision group |

See the recordings in [Collision Setup](/docs/features/collision-setup) to compare how each shape interacts with bones.

---

## FCollisionLimitBase (Common Properties)

Common placement properties inherited by all collision shape types.

| Property | Type | Default | Description |
|---|---|---|---|
| `DrivingBone` | `FBoneReference` | — | Bone that the collision shape follows |
| `OffsetLocation` | `FVector` | `ZeroVector` | Position offset from the bone |
| `OffsetRotation` | `FRotator` | `ZeroRotator` | Rotation offset from the bone (range: `-360` to `360`) |

---

## Collision Shapes

### FSphericalLimit (Sphere Collision)

<ParamMeta type="TArray<FSphericalLimit>" category="Limits" />

Adds spherical collision detection.

| Property | Type | Default | Description |
|---|---|---|---|
| `Radius` | `float` | `5.0` | Sphere radius (`0` or higher) |
| `LimitType` | `ESphericalLimitType` | `Outer` | `Outer`: pushes bones outside the sphere / `Inner`: keeps bones inside the sphere |

<details>
<summary>View C++ declaration and LimitType diagram</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Limits")
TArray<FSphericalLimit> SphericalLimits;
```

![Comparison of Limit Types](/img/generated/collision-limit-type.svg)

*Difference between Inner (keep inside) and Outer (push outside) spherical limits. (Diagram labels are in Japanese.)*

</details>

### FCapsuleLimit (Capsule Collision)

<ParamMeta type="TArray<FCapsuleLimit>" category="Limits" />

Adds capsule-shaped collision detection.

| Property | Type | Default | Description |
|---|---|---|---|
| `Radius` | `float` | `5.0` | Capsule radius (`0` or higher) |
| `Length` | `float` | `10.0` | Capsule length (`0` or higher) |

<details>
<summary>View C++ declaration</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Limits")
TArray<FCapsuleLimit> CapsuleLimits;
```

</details>

### FTaperedCapsuleLimit (Tapered Capsule) {#tapered-capsule}

<ParamMeta type="TArray<FTaperedCapsuleLimit>" category="Limits" since="v1.22.0+" />

Adds a capsule collision shape with a different radius at each end. In addition to Simple World Collision gathering, it is supported in the node's `Collision > Tapered Capsule Collision`, Limits DataAssets, and shapes imported from PhysicsAssets. See [Collision Setup (Tapered Capsule)](/docs/features/collision-setup#tapered-capsule) for setup steps and diagrams.

| Property | Type | Default | Description |
|---|---|---|---|
| `Radius0` | `float` | `5.0` | Radius at the shape-local `+Z` endpoint (cm, `0` or higher) |
| `Radius1` | `float` | `5.0` | Radius at the shape-local `-Z` endpoint (cm, `0` or higher) |
| `Length` | `float` | `10.0` | Distance between endpoint sphere centers (cm, `0` or higher; not overall length) |

<details>
<summary>Detailed behavior (degeneracy, interpolation, Simple World Collision, mirroring)</summary>

- **Placement & degeneracy**: Positioned with `DrivingBone` and location/rotation offsets like other shapes. Equal endpoint radii produce an ordinary capsule. Radii and length are clamped to non-negative values; when `Length <= abs(Radius0 - Radius1)` (with a small tolerance in the implementation), the smaller endpoint sphere is contained inside the larger one and the shape collapses to that single larger sphere. Collision, editor display, and debug drawing share this exact condition.
- **Interpolation & Chaos differences**: Standard push-out linearly interpolates the radius at the closest point along the axis segment. Identical contact with Chaos geometry is not guaranteed, so verify behavior in practice for strong tapers or narrow parts.
- **Simple World Collision & mirroring**: Simple World Collision conversion uses query-enabled shapes and does not use cloth Width or one-sided collision attributes. [Mirror Data Table for Collision](/docs/features/collision-mirroring) swaps `Radius0` and `Radius1` when needed to preserve endpoint meaning.

</details>

### FBoxLimit (Box Collision)

<ParamMeta type="TArray<FBoxLimit>" category="Limits" />

Adds box-shaped collision detection.

| Property | Type | Default | Description |
|---|---|---|---|
| `Extent` | `FVector` | `(5.0, 5.0, 5.0)` | Box extent (half size along each axis) |

<details>
<summary>View C++ declaration</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Limits")
TArray<FBoxLimit> BoxLimits;
```

</details>

### FPlanarLimit (Plane Collision)

<ParamMeta type="TArray<FPlanarLimit>" category="Limits" />

Adds planar collision detection.

| Property | Type | Default | Description |
|---|---|---|---|
| `Plane` | `FPlane` | `(0, 0, 0, 0)` | Plane definition |

<details>
<summary>View C++ declaration</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Limits")
TArray<FPlanarLimit> PlanarLimits;
```

</details>

---

## Loading from Data Asset / Physics Asset

### LimitsDataAsset

<ParamMeta type="TObjectPtr<UKawaiiPhysicsLimitsDataAsset>" category="Limits" />

Loads collision limits from a Data Asset. Recommended when sharing collision settings across multiple AnimNodes or Animation Blueprints. See [Data Assets](/docs/features/data-assets) for details.

### PhysicsAssetForLimits

<ParamMeta type="TObjectPtr<UPhysicsAsset>" displayName="Physics Asset for Collision" category="Limits" />

Imports collision shapes from a Physics Asset. See [Collision Setup (PhysicsAsset)](/docs/features/collision-setup#physicsasset) for setup examples and recordings.

:::warning
Bodies attached to bones simulated by this node are also imported, which can push the simulated bones themselves. In that case, use a PhysicsAsset with those bodies removed.
:::

<details>
<summary>View C++ declarations and ECollisionSourceType definition</summary>

```cpp
UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Limits")
TObjectPtr<UKawaiiPhysicsLimitsDataAsset> LimitsDataAsset;

UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Limits")
TObjectPtr<UPhysicsAsset> PhysicsAssetForLimits;

UENUM()
enum class ECollisionSourceType : uint8
{
    AnimNode,      // Use values set in AnimNode
    DataAsset,     // Use values set in DataAsset
    PhysicsAsset,  // Use values set in PhysicsAsset
};
```

</details>

---

## World Collision {#world-collision}

Settings for collision detection against geometry in the level. See [Collision Setup (World Collision)](/docs/features/collision-setup#world-collision) for recordings.

### bAllowWorldCollision

<ParamMeta type="bool" defaultValue="false" displayName="Allow World Collision" category="Limits|World Collision" />

Enables collision checks against colliders in the level.

:::warning
Enabling this significantly increases physics processing cost.
:::

### bIgnoreSelfComponent

<ParamMeta type="bool" defaultValue="true" category="Limits|World Collision" />

Editable when `bAllowWorldCollision == true`. Ignores the collision (PhysicsAsset) owned by this node's SkeletalMeshComponent during World Collision.

### IgnoreBones

<ParamMeta type="TArray<FBoneReference>" category="Limits|World Collision" />

Editable when `bIgnoreSelfComponent == false`. Specifies bones to ignore from this SkeletalMeshComponent's PhysicsAsset.

### IgnoreBoneNamePrefix

<ParamMeta type="TArray<FName>" category="Limits|World Collision" />

Editable when `bIgnoreSelfComponent == false`. Specifies bone name prefixes to ignore from this SkeletalMeshComponent's PhysicsAsset.

### bOverrideCollisionParams

<ParamMeta type="bool" defaultValue="false" category="Limits|World Collision" />

Uses custom collision channel settings (`CollisionChannelSettings`) for World Collision instead of the SkeletalMeshComponent's collision settings.

---

## Shared Collision

Settings for sharing a single set of collision shapes across different meshes within the same Actor / ChildActor family. See [Shared Collision](/docs/features/shared-collision) for details.

### bSharedCollisionSource

<ParamMeta type="bool" defaultValue="false" displayName="Publish Collision" category="Limits|Shared Collision" />

Publishes this node's collision shapes to KawaiiPhysics nodes in the same attached Actor / ChildActor family (acts as a Source).

### bUseSharedCollision

<ParamMeta type="bool" defaultValue="false" displayName="Use Shared Collision" category="Limits|Shared Collision" />

Editable when `!bSharedCollisionSource` (mutually exclusive with Source). Uses collision shapes published by Source nodes in the same family (acts as a Target).

### SharedCollisionGroupTag

<ParamMeta type="FGameplayTag" displayName="Group Tag" category="Limits|Shared Collision" />

Editable when `bSharedCollisionSource || bUseSharedCollision`. A GameplayTag identifying the shared collision group. Both Source and Target use the same tag.

:::tip
To use same-frame collision within one AnimGraph, place the Source node so that it evaluates before the Target node.
:::

## Related UE documentation {#ue-docs}

- [Physics Asset Editor](https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-asset-editor-in-unreal-engine) — Understand PhysicsAssets and the editor used to author their shapes. (UE 5.8)
