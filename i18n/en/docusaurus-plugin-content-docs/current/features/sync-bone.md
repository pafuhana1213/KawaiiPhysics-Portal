---
sidebar_position: 6
title: "Sync Bone"
---

# Sync Bone

<FeatureLead since="v1.20+ (enhanced in v1.21)" audience="Artists & Technical Artists" sample="05_Advanced (Exhibit 5.4)">
Transfers position movement from a source bone (such as a leg) directly onto simulated bones (such as a skirt), providing a lightweight way to prevent clipping that collisions alone struggle to stop.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'When a character lifts a leg high, colliders alone cannot push the skirt out fast enough and the leg sinks through',
      solution: 'Adding leg-bone displacement directly to skirt bones lifts the skirt proactively alongside the leg',
    },
    {
      problem: 'Trying to handle extreme poses with colliders alone becomes tedious to tune and expensive to compute',
      solution: 'A lightweight offset from the reference pose pairs cleanly with colliders and Bone Constraints for reliable stability',
    },
    {
      problem: 'Distant skirt bones move too much, or unwanted directions of leg motion distort the skirt',
      solution: 'Pinpoint the exact influence area with Distance Attenuation, per-axis ApplyDirection, and bone-length scale curves',
    },
  ]}
/>

<DocVideo
  src="/video/sample/sync-bone.mp4"
  poster="/video/sample/sync-bone.jpg"
  alt="Without SyncBones the leg pushes into the skirt; with SyncBones the skirt lifts together with the leg"
  caption="Official sample exhibit 5.4: Right transfers calf_l / calf_r motion to the skirt so it rises together with the leg and resists clipping."
/>

## How It Works

Sync Bone calculates the source bone's **position delta from its reference pose** and adds that offset to the target physics bones after applying direction filters, scale, and distance attenuation (source rotation is not transferred).

```text
Leg Bone (Sync Source = Bone)
    ↓ Compute position delta from reference pose
[Sync Bone Evaluation]
    ↓ Apply direction filter, scale, and distance attenuation
Skirt Bones (Sync Targets = TargetRoots)
```

## 3-Step Setup (Preventing Skirt–Leg Clipping)

1. Select the KawaiiPhysics node and add an entry to **Sync Bones** under the `Force` category.
2. Set the source `Bone` to a leg bone (e.g., `thigh_l` / `thigh_r`) and add nearby skirt bones (e.g., `skirt_front_l_01`, `skirt_side_l_01`) to `TargetRoots`.
3. Start with a **low `GlobalScale` (`0.3–0.5`)** and gradually dial it up while testing animations.

**Tuning Tips**

- **`bIncludeChildBones` (default `true`)**: Keep enabled to propagate the sync automatically down each `TargetRoots` chain.
- **`ApplyDirectionX / Y / Z`**: Restrict each axis to `Positive`, `Negative`, or `None`—for example, pushing the skirt only when the leg swings outward.
- **Distance Attenuation (`bEnableDistanceAttenuation`)**: Enable to reduce excessive pull on skirt bones far away from the source leg.

:::warning
Setting `GlobalScale` too high overrides natural physics sway and can look stiff or unnatural. Start around `0.3–0.5` and combine with distance attenuation as needed.
:::

## Combining with Collisions & Bone Constraint

Sync Bone is fast and easy to set up, but it does not perform geometric contact checks. **Combining Sync Bone with Collisions and Bone Constraint** gives the most natural, penetration-free skirt results.

| Method | Strengths | Trade-offs |
|---|---|---|
| **Collision** | Physically accurate pushback | More setup effort, higher CPU cost |
| **Sync Bone** | Lightweight, easy to configure, proactively lifts ahead of large motion | Not geometrically exact |

![SyncBone + Collision Comparison](/img/features/syncbone-collision-compare.webp)

*Comparison showing improved penetration resistance when combining Sync Bone with collisions.*

![SyncBone + BoneConstraint + Collision](/img/features/syncbone-full-demo.webp)

*Full setup combining Sync Bone, Bone Constraint, and collisions.*

```text
[BoneConstraint] ← Keeps horizontal spacing between skirt chains
       ↓
  Skirt Bones
       ↑
   [Sync Bone] ← Pre-lifts with leg motion (+ Collisions for exact final pushback)
```

For even finer surface coverage, you can also layer in [Bone Subdivision](/docs/features/bone-subdivision).

<details>
<summary>Full Property Reference (FKawaiiPhysicsSyncBone / SyncTargetRoot / ApplyDirection / Distance Attenuation)</summary>

### `FKawaiiPhysicsSyncBone`

| Property | Type | Description |
|---|---|---|
| `Bone` | `FBoneReference` | Sync source bone (e.g., a leg bone) |
| `TargetRoots` | `TArray<FKawaiiPhysicsSyncTargetRoot>` | Array of target bones/chains |
| `GlobalScale` | `FVector` | Global movement multiplier (`0.0–1.0`, default `(1, 1, 1)`) |
| `ScaleCurveByDeltaDistance` | `FRuntimeFloatCurve` | Scales influence by source displacement distance (X: distance, Y: scale) |
| `ApplyDirectionX / Y / Z` | `ESyncBoneDirection` | Allowed movement direction per axis (default `Both`) |

### `FKawaiiPhysicsSyncTargetRoot`

| Property | Type | Description |
|---|---|---|
| `Bone` | `FBoneReference` | Target root bone |
| `bIncludeChildBones` | `bool` | Automatically expands all descendants as `ChildTargets` (default `true`) |
| `ScaleCurveByBoneLengthRate` | `FRuntimeFloatCurve` | Scales influence along the chain from TargetRoot (X: LengthRate, Y: Scale) |

### `ESyncBoneDirection`

| Value | Description |
|---|---|
| `Both` | Apply movement in both directions (default) |
| `Positive` | Apply positive-direction movement only |
| `Negative` | Apply negative-direction movement only |
| `None` | Do not apply movement on this axis |

### Distance Attenuation

| Property | Type | Description |
|---|---|---|
| `bEnableDistanceAttenuation` | `bool` | Enables distance-based attenuation (default `false`) |
| `AttenuationInnerRadius` | `float` (cm) | Inner radius with zero attenuation (full strength within this distance) |
| `AttenuationOuterRadius` | `float` (cm) | Outer radius where maximum attenuation is reached |
| `MaxAttenuationRate` | `float` | Maximum attenuation amount (`0` = no attenuation, `1` = zero influence) |

```text
Distance <= Inner          : No attenuation (full apply)
Inner < Distance < Outer   : Interpolated by distance
Distance >= Outer          : Maximum attenuation (MaxAttenuationRate)
```

</details>

## Related Pages

- [Collision Setup](/docs/features/collision-setup)
- [Bone Constraint](/docs/features/bone-constraint)
- [Bone Subdivision](/docs/features/bone-subdivision)
- [Limit Parameters](/docs/parameters/limits)
- [Data Assets](/docs/features/data-assets)
