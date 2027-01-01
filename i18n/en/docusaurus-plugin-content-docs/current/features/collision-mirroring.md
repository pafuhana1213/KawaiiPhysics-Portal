---
title: "Mirror Data Table for Collision"
description: "Automatically generate opposite-side collision shapes using a MirrorDataTable and the Skeleton reference pose."
---

import LegacyReference from '@site/src/components/LegacyReference';

# Mirror Data Table for Collision

<FeatureLead id="mirror-data-table-for-collision" since="v1.22+" audience="For Artists & TAs">
Uses a MirrorDataTable's left/right bone mapping and the Skeleton reference pose to automatically generate opposite-side counterparts from collisions authored on one side.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Authoring matching collisions on both arms, shoulders, and legs—and updating both sides after every tweak—is tedious',
      solution: 'Author and tune just one side; counterparts are generated automatically on the mapped opposite bones',
    },
    {
      problem: 'When left and right bones have different local axis orientations, simply flipping an offset sign misaligns shapes',
      solution: 'Offsets are transformed via the Skeleton reference pose, placing shapes accurately even on asymmetrically oriented rigs',
    },
    {
      problem: 'You want symmetric collisions overall, except for one side that needs a custom shape for an accessory',
      solution: 'Author a manual collision on the opposite bone and automatic generation for that shape type is skipped automatically',
    },
  ]}
/>

<DocFigure
  src="/img/generated/artist-authoring-mirror-flat.svg"
  alt="Before and after diagram: orange spheres and capsules authored on one bone chain, with teal counterparts generated on the mapped chain"
  caption="Orange shows authored shapes, teal shows generated counterparts, and the dashed line represents the mirror plane. Actual offset conversion uses the Skeleton reference pose."
/>

## Setup in 5 Steps {#mirror-setup}

Prepare a **MirrorDataTable** configured with the target Skeleton's left/right bone mappings and `MirrorAxis` beforehand.

1. Select the target Kawaii Physics node.
2. Assign your table to `Collision > Mirror Data Table for Collision`.
3. Keep `bSkipMirroredBoneWithExistingCollision` (skip bones with existing collisions) **enabled**.
4. Compile the Animation Blueprint.
5. Play the animation and verify that mirrored collisions appear on the opposite bones.

## Tuning & Overriding One Side {#mirror-adjust}

- **Tune both sides together**: Adjust radius, size, position, or rotation offsets on the original side and the mirrored side updates automatically.
- **Give one side a different shape**: Add a manual collision on the opposite bone while keeping `bSkipMirroredBoneWithExistingCollision = true` (default). Your manual shape takes precedence.

## Settings & Generation Conditions {#mirror-details-configuration}

| Setting | Condition / Behavior |
|---|---|
| `Mirror Data Table for Collision` | Reads the target Skeleton's left/right bone mappings and `MirrorAxis` |
| `bSkipMirroredBoneWithExistingCollision` | Defaults to `true`; skips generation if the mapped bone already has a non-Mirror shape of the same type |
| Authored shape | Configure `Driving Bone`, shape dimensions, and position/rotation offsets |
| When nothing is generated | No table assigned, `MirrorAxis` is `None`, missing Skeleton info, no valid mapping, or a bone mapped to itself |

## Offset Conversion & Existing Collisions {#mirror-details-existing-collisions}

- **Skipping is per shape type**: If the opposite bone has a manual Sphere, only Sphere generation is skipped—Capsules and other shape types are still generated (positions and radii do not need to match).
- **Caution when `bSkipMirroredBoneWithExistingCollision = false`**: Mirrored shapes are generated alongside manual shapes, which can create overlapping collisions and excessive push-out.

<details>
<summary>Technical details (offset transform math, Source Type, and asset impact)</summary>

- **Reference-pose transform**: Position and rotation offsets are converted into the opposite bone's local space using component-space reference-pose bone rotations—this is more than renaming bones or negating a single axis.
- **Non-destructive regeneration**: Generated shapes are tagged with `Source Type = Mirror`, and previous Mirror-sourced shapes are cleared before regenerating. Opposite-side shapes are not written back into the source asset.

</details>

## Supported Shapes & Tapered Capsule Notes {#mirror-details-shape-notes}

Mirroring supports five collision types: **Sphere, Capsule, Tapered Capsule, Box, and Plane**. Gathered Simple World Collision shapes and Convex shapes are not mirrored.

- **Tapered Capsule endpoint reversal**: `Radius0` belongs to the +Z endpoint and `Radius1` to the −Z endpoint. If the mirrored rotation flips the endpoint orientation, the radii are swapped automatically so physical thickness stays aligned with the intended ends.

## Related Pages

- [Collision Setup](/docs/features/collision-setup)
- [What's New in v1.22](/docs/preview)

## Related UE documentation {#ue-docs}

- [Mirroring Animation](https://dev.epicgames.com/documentation/en-us/unreal-engine/mirroring-animation-in-unreal-engine) — Create a Mirror Data Table and inspect paired bones and Mirror Axis; KawaiiPhysics uses the table for collision generation (UE 5.8).

<span id="mirror-prerequisites" hidden />
<span id="mirror-check-result" hidden />
<span id="mirror-troubleshooting" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"mirror-prerequisites": "/en/docs/features/collision-mirroring#mirror-setup", "mirror-check-result": "/en/docs/features/collision-mirroring#mirror-details-existing-collisions", "mirror-troubleshooting": "/en/docs/features/collision-mirroring#mirror-details-configuration"}} to="/en/docs/features/collision-mirroring#mirror-setup" label="Related specifications and usage" />
