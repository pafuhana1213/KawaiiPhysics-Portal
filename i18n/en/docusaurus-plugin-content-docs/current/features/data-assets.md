---
sidebar_position: 5
title: "Data Assets"
description: "Extract collision limits and bone constraint pairs into reusable Data Assets to share and manage them across multiple characters and AnimBPs."
---

# Data Assets

<FeatureLead since="v1.14+ (Tapered Capsule added in v1.22)" audience="For Artists & TAs" sample="03_Collision (Exhibit 3.6) / 05_Presets (Exhibit 5.2)">
Store collision limits and bone constraint pairs in reusable Data Assets so characters and outfits sharing a body type can reference and update them from a single source of truth.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Every time you create a new outfit or character with the same body type, you have to rebuild body collisions from scratch',
      solution: 'Save collisions into a KawaiiPhysicsLimitsDataAsset and reference it across multiple Animation Blueprints',
    },
    {
      problem: 'When body proportions are adjusted, updating collision volumes in every character AnimBP one by one is slow and error-prone',
      solution: 'Edit the shared Data Asset in one place and every referencing character picks up the update automatically',
    },
    {
      problem: 'Entering bone constraint pairs manually on each skirt node becomes hard to maintain',
      solution: 'Manage pairs in a BoneConstraintsDataAsset and generate them in bulk using regex rules (ApplyRegex)',
    },
  ]}
/>

## Which Asset to Use

KawaiiPhysics splits reusable settings across dedicated Data Asset types depending on what you want to share:

| Settings to Share | Asset / Guide |
|---|---|
| Body collisions (Sphere, Capsule, Tapered Capsule, Box, Planar) | **`KawaiiPhysicsLimitsDataAsset`** (this page) |
| Cloth and skirt bone-to-bone constraint pairs | **`KawaiiPhysicsBoneConstraintsDataAsset`** ([section below](#boneconstraintsdataasset)) |
| Overall node sway settings (Damping, Stiffness, Gravity, etc.) | [UKawaiiPhysicsPresetDataAsset (Settings Presets)](/docs/features/settings-presets) (v1.22+) |
| Procedural Wind and other external force settings | [External Force Presets](/docs/features/external-force-presets) / [Wind Preset](/docs/features/procedural-wind#wind-presets) |

---

## KawaiiPhysicsLimitsDataAsset (Shared Collisions)

Stores Spherical, Capsule, Tapered Capsule (v1.22+), Box, and Planar collision limits together with the editing Skeleton. It does not store general physics settings such as Damping or Stiffness.

### Creation and Assignment

1. **Create the asset** (two options):
   - **Create from scratch**: Right-click in the Content Browser → **Miscellaneous > Data Asset** → **`KawaiiPhysicsLimitsDataAsset`**.
   - **Export from an existing node (v1.16+)**: Select a configured KawaiiPhysics node in the AnimGraph and click **Export Limits DataAsset** in Details.
2. Open the Data Asset and edit `Skeleton` along with each Limits array (Spherical / Capsule / Tapered Capsule / Box / Planar). Since v1.16+, you can pick bones from the bone hierarchy picker.
3. Assign the asset to **`Collision Data Asset`** (property name: `LimitsDataAsset`) on any KawaiiPhysics node that should share those collisions.

![KawaiiPhysicsLimitsDataAsset editor showing Skeleton and arrays for Spherical Limits, Capsule Limits, Tapered Capsule Limits, Box Limits, and Planar Limits](/img/editor/limits-data-asset-editor-ja.webp)

*Official sample Exhibit 3.6 (`DA_03_06_SharedLimits`, Japanese editor UI). Tapered Capsule Limits were added in v1.22.0.*

![Details panel filtered by DataAsset showing DA_03_06_SharedLimits assigned to Collision Data Asset](/img/editor/limits-data-asset-details-ja.webp)

*Details panel from Exhibit 3.6 (Japanese editor UI). Multiple AnimBPs with different sway setups can reference the same `DA_03_06_SharedLimits`.*

<details>
<summary>Bone Hierarchy Picker, Node Export Button & C++ Property</summary>

![Bone Hierarchy Picker](/img/features/bone-hierarchy-picker.png)

*Since v1.16.0, you can choose target bones using the bone hierarchy picker.*

![Export Limits DataAsset](/img/features/export-limits-dataasset.png)

*Export limits already tuned on an AnimNode directly into a new Data Asset.*

```cpp
UPROPERTY()
UKawaiiPhysicsLimitsDataAsset* LimitsDataAsset;
```

</details>

---

## BoneConstraintsDataAsset (Shared Bone Constraints) {#boneconstraintsdataasset}

<VersionBadge>v1.14+ (stabilized in v1.19)</VersionBadge>

A Data Asset dedicated to [Bone Constraint](/docs/features/bone-constraint) pairs. Recommended whenever you want to share skirt, cape, or cloth constraint setups across multiple AnimNodes or Animation Blueprints ([View C++ Header](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/KawaiiPhysicsBoneConstraintsDataAsset.h)).

![KawaiiPhysicsBoneConstraintsDataAsset editor showing the ApplyRegex button under Kawaii Physics Helper, 64 Bone Constraints Data entries, Regex Pattern List, and Preview Skeleton](/img/editor/bone-constraints-data-asset-ja.webp)

*Official sample Exhibit 5.2 (`DA_05_02_SkirtConstraints`, Japanese editor UI). Manages 64 skirt constraint pairs in a single asset.*

### Batch Generation with Regular Expressions (ApplyRegex)

Define bone-name patterns in `RegexPatternList` and click **`ApplyRegex`** to automatically generate constraints for all matching bone pairs.

```text
// Example: generate constraints between skirt_01_* and skirt_02_*
RegexPatternBone1 = "skirt_01_.*"
RegexPatternBone2 = "skirt_02_.*"
```

![Apply Regex and Bone Constraints Data in BoneConstraintsDataAsset](/img/features/dataasset-regex.png)

*Example of batch-generating bone constraint pairs from regex patterns.*

![Export BoneConstraint](/img/features/export-boneconstraint.png)

*You can also export Bone Constraint configurations authored on an AnimNode into a Data Asset.*

<details>
<summary>Property & Struct Reference (BoneConstraintsDataAsset / FModifyBoneConstraintData)</summary>

```cpp
UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Limits|Bone Constraint")
TObjectPtr<UKawaiiPhysicsBoneConstraintsDataAsset> BoneConstraintsDataAsset;
```

**BoneConstraintsDataAsset Parameters**

| Parameter | Type | Description |
|---|---|---|
| `BoneConstraintsData` | `TArray<FModifyBoneConstraintData>` | Array of bone constraint entries |
| `RegexPatternList` | `TArray<FRegexPatternBoneSet>` | List of regex bone-pair patterns (editor only) |
| `PreviewSkeleton` | `TSoftObjectPtr<USkeleton>` | Preview skeleton used in the editor |

**FModifyBoneConstraintData Struct**

| Parameter | Type | Description |
|---|---|---|
| `BoneReference1` | `FBoneReference` | Reference to the first bone |
| `BoneReference2` | `FBoneReference` | Reference to the second bone |
| `bOverrideCompliance` | `bool` | Whether to override the Compliance Type |
| `ComplianceType` | `EXPBDComplianceType` | Override Compliance Type (default: `Leather`) |
| `bExcludeFromSubdivision` | `bool` | Exclude this constraint from BoneConstraint Subdivision (for structural/diagonal constraints; default: `false`, v1.21+) |

</details>

---

## Best Practices & Folder Structure

Moving limits and constraints into Data Assets gives you **reusability, single-point updates, and clean version-control history**. Follow a consistent organization scheme:

1. **Split by base body type**: e.g. `Male_Standard`, `Female_Standard`.
2. **Separate by body part**: e.g. `Hair`, `Skirt`, `Cape`.
3. **Use a consistent naming convention**: e.g. `DA_KP_[BodyType]_[Part]`.

```text
Content/
└── KawaiiPhysics/
    └── DataAssets/
        ├── DA_KP_Female_Hair
        ├── DA_KP_Female_Skirt
        └── DA_KP_Male_Cape
```
