---
sidebar_position: 8
title: "Bone Constraint"
---

# Bone Constraint

<FeatureLead audience="Artists & Technical Artists" sample="05_Advanced (Exhibit 5.1)">
Maintains the distance between specified bone pairs using XPBD, connecting adjacent bone chains horizontally so skirts and capes move with cloth-like cohesion.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Vertical skirt chains sway independently, opening gaps between columns or letting legs poke through',
      solution: 'Add horizontal distance constraints between same-level bones across adjacent chains so the hem lifts together as a unified cloth',
    },
    {
      problem: 'Need different cloth stiffnesses ranging from rigid armor plates to soft fabric',
      solution: 'Choose from 7 global Compliance Types (Concrete to Fat) and override stiffness per constraint pair when needed',
    },
    {
      problem: 'Registering every pair around a full skirt by hand or copying pairs to other characters is tedious',
      solution: 'Batch-generate pairs with regular expressions (ApplyRegex) in BoneConstraintsDataAsset, or export directly from an AnimNode',
    },
  ]}
/>

<DocVideo
  src="/video/sample/bone-constraint.mp4"
  poster="/video/sample/bone-constraint.jpg"
  alt="Without constraints a leg pokes through the skirt; with BoneConstraints and Subdivision the hem lifts and the leg passes under it"
  caption="Official sample exhibit 5.1: Left (no constraints) lets the leg poke through; right (BoneConstraints + Subdivision) lifts the hem smoothly over the leg."
/>

## Basic Setup

1. Open the `Limits > Bone Constraint` category on the KawaiiPhysics AnimNode.
2. Add elements to the `BoneConstraints` array and assign the two bones to link in `Bone1` and `Bone2`.
3. For a skirt, pair bones at the **same row** across adjacent vertical chains (e.g., `skirt_01_01` with `skirt_02_01`, `skirt_01_02` with `skirt_02_02`). Connect the last column back to the first column to close the loop around the full circumference.

:::tip Automatic Tip Dummy Constraints
When `bAutoAddChildDummyBoneConstraint` (default `true`) is enabled, constraining terminal bones automatically adds horizontal constraints between their tip dummy bones as well. Leave this enabled in most setups.
:::

## Stiffness (Compliance Type) & Iteration Count

### Global Stiffness (`BoneConstraintGlobalComplianceType`)

Stiffer types enforce the rest distance more strictly; softer types allow more stretch and give.

<ParamMeta type="EXPBDComplianceType" defaultValue="Leather" category="Limits|Bone Constraint" />

| Value | Stiffness Feel |
|---|---|
| `Concrete` | Concrete (stiffest) |
| `Wood` | Wood |
| `Leather` | Leather (default) |
| `Tendon` | Tendon |
| `Rubber` | Rubber |
| `Muscle` | Muscle |
| `Fat` | Fat (softest) |

![Comparison of compliance types](/img/generated/compliance-type-comparison.svg)

To customize stiffness on a specific pair, enable `bOverrideCompliance` on that `FModifyBoneConstraint` entry and choose a custom `ComplianceType` (for background on XPBD compliance, see [XPBD Slides and Stiffness](http://blog.mmacklin.com/2016/10/12/xpbd-slides-and-stiffness/)).

### Iteration Count

Bone Constraints are solved iteratively both before and after collision resolution:

- `BoneConstraintIterationCountBeforeCollision` (default `1`): solver passes before collision
- `BoneConstraintIterationCountAfterCollision` (default `1`): solver passes after collision

![Effect of iteration count](/img/generated/bone-constraint-iteration.svg)

Higher iteration counts hold distances more accurately at the expense of additional CPU cost, so increase them only as needed.

## Batch Generation & Reuse with Data Assets

Store constraints in a `BoneConstraintsDataAsset` to share them across multiple characters or Animation Blueprints. Using `ApplyRegex` with regular expressions (such as `skirt_01_.*` and `skirt_02_.*`) automatically pairs every matching row across two columns at once.

You can also export existing AnimNode constraints directly into a `BoneConstraintsDataAsset` from the Details panel.

![Export BoneConstraint](/img/features/export-boneconstraint.png)

*Exporting Bone Constraint definitions from the AnimNode Details panel to a Data Asset.*

See [Data Assets](/docs/features/data-assets) for full workflow details.

## Combining with Bone Constraint Subdivision

After linking columns with Bone Constraint, pair it with [Bone Subdivision (BoneConstraint Subdivision)](/docs/features/bone-subdivision) to place collision points along the horizontal constraint lines and close the gaps between columns.

<details>
<summary>C++ Property & Struct Reference (FModifyBoneConstraint / FRegexPatternBoneSet)</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Limits|Bone Constraint")
TArray<FModifyBoneConstraint> BoneConstraints;
```

| Property | Type / Default | Description |
|---|---|---|
| `BoneConstraints` | `TArray<FModifyBoneConstraint>` | Array of `Bone1` / `Bone2` constraint pairs (supports per-entry `bOverrideCompliance` / `ComplianceType`) |
| `BoneConstraintGlobalComplianceType` | `EXPBDComplianceType` / `Leather` | Global compliance stiffness type |
| `BoneConstraintIterationCountBeforeCollision` | `int32` / `1` | Constraint solver iterations before collision |
| `BoneConstraintIterationCountAfterCollision` | `int32` / `1` | Constraint solver iterations after collision |
| `bAutoAddChildDummyBoneConstraint` | `bool` / `true` | Automatically adds constraints between tip dummy bones when terminal bones are constrained |

```cpp
// Example FRegexPatternBoneSet configuration
RegexPatternBone1 = "skirt_01_.*";
RegexPatternBone2 = "skirt_02_.*";
```

Source reference: [AnimNode_KawaiiPhysics.h](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

</details>

## Related Pages

- [Bone Subdivision](/docs/features/bone-subdivision) — Subdividing collision points along constraint lines
- [Sync Bone](/docs/features/sync-bone) — Driving skirt lift directly from leg movement
- [Data Assets](/docs/features/data-assets) — Managing and sharing `BoneConstraintsDataAsset`
- [Limit Parameters (Reference)](/docs/parameters/limits) — Full property specifications
