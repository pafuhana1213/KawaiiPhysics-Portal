---
sidebar_position: 1
title: "Bone Chain Setup"
---

# Bone Chain Setup

<FeatureLead audience="Artists & Technical Artists" sample="01_BoneChain (Exhibits 1.1–1.5)">
Configure root bones, exclusions, tip dummies, and multiple roots so physics simulates only the exact parts of your character you want to sway.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Not sure which bone to pick, causing parent bones that should stay still to move',
      solution: 'Assign the parent bone of the chain to Root Bone—KawaiiPhysics automatically simulates only its child bones and below',
    },
    {
      problem: 'The tip bone of hair or a chain points straight down or moves stiffly compared to the rest of the chain',
      solution: 'Set DummyBoneLength to append an invisible dummy bone at the tip, stabilizing end-bone rotation and sway',
    },
    {
      problem: 'Need to exclude bangs from head physics, or drive left and right twin tails from a single node',
      solution: 'Exclude unwanted branches with Exclude Bones, and merge chains sharing the same settings with Additional Root Bones',
    },
  ]}
/>

## Selecting the Root Bone (Auto-Detection)

Set **Root Bone** to the **parent bone** of the chain you want to simulate. KawaiiPhysics automatically traverses its children to build the bone chain.

:::warning
**Physics is not applied to the Root Bone itself.** Simulation applies only to its child bones and descendants.
:::

<DocVideo
  src="/video/sample/bone-chain-root.mp4"
  poster="/video/sample/bone-chain-root.jpg"
  alt="A chain without KawaiiPhysics next to a chain with RootBone set to Torus001, which sways"
  caption="Official sample exhibit 1.1: Left has no KawaiiPhysics; right assigns Torus001 as Root Bone so all child links sway."
/>

```text
spine_03 (Root Bone - no physics)
├── hair_front_01  ← Physics applied
│   └── hair_front_02  ← Physics applied
└── hair_back_01   ← Physics applied
    └── hair_back_02   ← Physics applied
```

## Improving End-Bone Sway (`DummyBoneLength`)

Because the **tip bone** of a chain has no child bone, it lacks a rotation target and its motion often looks stiff or unstable. Setting `DummyBoneLength` greater than `0` appends one **invisible dummy bone** at the tip, stabilizing rotation and sway.

<ParamMeta type="float" defaultValue="0.0 (disabled)" range=">= 0" category="Bones" />

<DocVideo
  src="/video/sample/dummy-bone-length.mp4"
  poster="/video/sample/dummy-bone-length.jpg"
  alt="Three chains swing left and right with the same motion; at DummyBoneLength 0 the bottom link keeps pointing straight down, at 5 it swings widely, and at 50 it follows gently"
  caption="Official sample exhibit 1.2: Watch the bottom link. Left (0) stays pointing straight down, center (5) swings widely, and right (50) trails smoothly."
/>

**Tuning Tips**

- Enable this whenever end-bone motion looks weak, jittery, or stuck pointing down.
- The value represents the dummy bone's length from the tip. Starting with **roughly the length of the end bone itself** is a good baseline.
- At runtime, change it with `UKawaiiPhysicsLibrary::SetDummyBoneLength` (the bone chain is rebuilt when modified).

:::note Difference from Bone Subdivision
`DummyBoneLength` adds a single dummy at the **tip** of a chain. It is separate from `BoneSubdivisionCount`, which inserts dummies **between** adjacent bones to raise collision resolution (see [Bone Subdivision](/docs/features/bone-subdivision)).
:::

## Excluding Specific Bones (`Exclude Bones`)

Add bones to `Exclude Bones` to omit specific branches from simulation—useful for rigid parts like ribbon knots or chains handled by a separate KawaiiPhysics node.

:::warning
Any bone listed in `Exclude Bones` removes **that bone and all of its descendants** from simulation. Excluding a mid-chain bone stops physics for everything below it.
:::

<DocVideo
  src="/video/sample/exclude-bones.mp4"
  poster="/video/sample/exclude-bones.jpg"
  alt="Two characters with Root Bone set to Head: excluding only the face bones lets the fringe sway over the face on the left, and also excluding the fringe and side bangs leaves only the twin tails swaying on the right"
  caption="Official sample exhibit 1.3: Both use Head as Root Bone. Left excludes only face bones; right also excludes bangs and side hair so only the twin tails sway."
/>

:::tip
To assign a dedicated exclusion list for an individual entry in `Additional Root Bones`, enable `bUseOverrideExcludeBones` and populate `OverrideExcludeBones`.
:::

## Grouping Multiple Roots with Shared Settings (`Additional Root Bones`) {#additional-root-bones}

When multiple bone chains share the same physics settings (such as left/right twin tails or front/back/side hair), add them to **Additional Root Bones** on a single node:

1. Select the KawaiiPhysics node.
2. Add elements to the **Additional Root Bones** array.
3. Assign a `Root Bone` to each element (and enable **Override Exclude Bones** if needed).

![Details panel filtered to Root Bone, showing Root Bone set to TwintailA_L and Additional Root Bones element 0 set to TwintailA_R](/img/editor/additional-root-bones-details-ja.webp)

*Details panel from official sample exhibit 1.4 (Japanese editor UI), managing both left and right twin tails in a single node.*

```text
// Example: driving front, back, and side hair in one node
RootBone: hair_front_root
AdditionalRootBones:
  - RootBone: hair_back_root
  - RootBone: hair_side_l_root
  - RootBone: hair_side_r_root
```

| Approach | Advantages | Best For |
|---|---|---|
| **Additional Root Bones** | Fewer nodes, edit shared parameters in one place (slightly lighter) | Parts that share the same feel, such as hair sections |
| **Separate Nodes** | Independent parameters, collisions, and tags per part | Parts with different materials (hair, skirt, chest, accessories) |

<details>
<summary>C++ Property Details (ExcludeBones / FKawaiiPhysicsRootBoneSetting)</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Bones")
TArray<FBoneReference> ExcludeBones;
```

**`FKawaiiPhysicsRootBoneSetting`**

| Property | Type | Description |
|---|---|---|
| `RootBone` | `FBoneReference` | Additional root bone to simulate |
| `OverrideExcludeBones` | `TArray<FBoneReference>` | Exclusion list specific to this root bone |
| `bUseOverrideExcludeBones` | `bool` | Enables `OverrideExcludeBones` for this entry |

</details>

## Splitting by Body Part (Multiple Nodes & Tags)

For parts that need different physics settings or collisions, chain multiple KawaiiPhysics nodes in series in your AnimGraph.

![AnimGraph with four Kawaii Physics nodes chained in series, showing Root and Tag on each node: TwintailA_L / KawaiiPhysics.Hair, Pelvis / KawaiiPhysics.Skirt, A_Breast_L / KawaiiPhysics.Breast, and A_Tie_Top / KawaiiPhysics.Accessory](/img/editor/multiple-nodes-graph-ja.webp)

*AnimGraph from official sample exhibit 1.5 (Japanese editor UI), separating hair, skirt, chest, and accessory nodes with GameplayTags.*

Assigning a GameplayTag to `KawaiiPhysicsTag` (under the **Tag** category in Details) lets you target specific nodes from [AnimNotify](/docs/features/animnotify#gameplaytag-filtering), runtime APIs, and preset tools.

## Bone Length and Radius

Bone lengths are calculated automatically from the skeleton. Collision thickness is controlled by the base `Radius` parameter and can be varied from root to tip using the [Curve Editor](/docs/features/curve-editor).

## Related Pages

- [Adjusting the Sway](/docs/features/physics-setup) — Tuning Damping, Stiffness, and Radius
- [Curve Editor](/docs/features/curve-editor) — Modulating parameters from root to tip
- [Bone Subdivision](/docs/features/bone-subdivision) — Increasing collision resolution with inter-bone dummies
- [Physics Parameters (Reference)](/docs/parameters/physics) — Full specification of `RootBone`, `ExcludeBones`, `DummyBoneLength`, and more
