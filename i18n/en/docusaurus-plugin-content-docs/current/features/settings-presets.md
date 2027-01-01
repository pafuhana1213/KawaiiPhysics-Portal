---
title: "UKawaiiPhysicsPresetDataAsset"
description: "An artist's guide to reusing tuned node settings and inspecting preset differences."
---

import LegacyReference from '@site/src/components/LegacyReference';

# UKawaiiPhysicsPresetDataAsset

<FeatureLead id="reduce-manual-copying-and-checking" since="v1.22+" audience="For Artists & TAs" sample="05_Presets (Exhibit 5.6)">
Save tuned KawaiiPhysics node settings into a preset Data Asset, apply them across other parts or characters, and use Check Preset Diff to selectively synchronize only the properties that should match.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Copying tuned Damping and Stiffness values by hand from one hair part to another character easily causes missed fields or typos',
      solution: 'Export settings to an asset with Export Preset and reuse them in one click with Apply Preset',
    },
    {
      problem: 'You worry that copying settings will overwrite the target node’s Root Bone or Exclude Bones',
      solution: 'Apply Preset in the Details panel preserves the target’s Root Bone, Exclude Bones, and existing valid tags automatically',
    },
    {
      problem: 'After updating a reference preset, you want to catch missed updates without wiping intentional per-part tweaks',
      solution: 'Check Preset Diff shows Node Value and Preset Value side by side so you can check and apply only the rows you want',
    },
  ]}
/>

## Save and Apply in 5 Steps (Export / Apply Preset) {#save-apply-and-compare}

Preset actions live in the **Kawaii Physics Tools** bar at the top of a KawaiiPhysics node's Details panel.

![Top of KawaiiPhysics node Details panel showing the Kawaii Physics Tools row with Export Limits, Export BoneConstraints, Export Preset, Apply Preset, and Check Preset Diff buttons](/img/editor/details-tools-ja.webp)

*Kawaii Physics Tools at the top of the Details panel (Japanese editor UI): export, apply, and diff presets from one place.*

1. Select the source KawaiiPhysics node whose settings you want to reuse.
2. Click **`Export Preset`** in Details and save the preset asset.
3. Select the target KawaiiPhysics node.
4. Click **`Apply Preset`** and pick the saved preset asset.
5. Compile the Animation Blueprint.

:::note Different Skeletons
If the source and target nodes use different Skeletons, a warning is shown, but the apply operation still proceeds.
:::

---

## Per-Node Settings Preserved on Apply {#before-applying-shared-and-individual-values}

Normal application via **`Apply Preset`** in Details transfers motion settings while preserving the target node's **`Root Bone`**, **`Exclude Bones`**, and **`Additional Root Bones`**. Left and right hair chains can share a preset without breaking their individual bone assignments.

<DocFigure
  src="/img/generated/artist-presets-sharing-en.svg"
  alt="Illustration sharing Damping 0.10 and Stiffness 0.20 while preserving individual Root Bones hair_L and hair_R"
  caption="Illustration: Details panel Apply Preset shares Damping and Stiffness while preserving each target's Root Bone (hair_L / hair_R)."
  maxWidth={420}
/>

### Bone Assignments and Tags {#details-bone-assignments-and-tags}

- **Preserving existing tags**: If the target node already has a valid `KawaiiPhysicsTag`, it is preserved. If the target is untagged, it may inherit a valid tag from the preset.
- **Explicit overwrites via API**: From scripts or C++, you can explicitly overwrite bone assignments or tags by enabling `bApplyBoneAssignment` / `bApplyTag` on `FKawaiiPhysicsPresetApplyOptions` (both default to `false`). `Check Preset Diff` always compares using default options. See [UKawaiiPhysicsEditorLibrary](/docs/api/editor-library) for details.

### Values Switched at Runtime (RuntimeOnly) {#runtime-only}

Runtime state toggled dynamically by cinematics or gameplay is not a sway-tuning value, so it is classified as **`RuntimeOnly`** and excluded from presets. Currently, **[TimeScale](/docs/parameters/physics#timescale)** belongs to this class.

- `Export Preset` never copies it, and `Apply Preset` never applies it (regardless of apply options).
- `Check Preset Diff` does not compare it, and the preset asset's Details panel does not display it.
- You can still read and write it via the node property API (`SetNodeFloatProperty`, etc.) and via graph-node operations in [KawaiiPhysicsToolset](/docs/api/mcp) (`describe_graph_node_settings`, `diff_graph_node_settings`, `apply_graph_node_settings`).

---

## Compare and Selectively Apply Differences (Check Preset Diff) {#preset-diff}

A difference from a preset is not automatically a bug—it might be an intentional per-part tweak, or a missed update after a preset revision. **`Check Preset Diff`** lists `Node Value` and `Preset Value` side by side so you can choose exactly which rows to align.

![Kawaii Preset Diff window comparing ABP_05_06_Preset_HairSoft against KPP_Hair_Soft, reporting 1 properties differ with Physics Settings showing Node Value Damping=0.35 vs Preset Value Damping=0.10, and action buttons Apply Selected, Apply Preset to Node, and Update Preset from Node](/img/editor/preset-diff-ja.webp)

*Official sample Exhibit 5.6 (Japanese editor UI): comparing a node whose Damping was changed to `0.35` against `KPP_Hair_Soft` (`0.10`). The diff is grouped under a single `Physics Settings` row.*

### Steps to Selectively Apply Differences

1. Select the KawaiiPhysics node you want to inspect.
2. Open **`Check Preset Diff`** in Details.
3. Choose the comparison preset from the selector at the top of the window.
4. Check the rows you want to synchronize with the preset (e.g. `Physics Settings`).
5. Click **`Apply Selected`** (unchecked rows keep the node's current values).

:::note Struct Property Granularity
Fields such as `Damping` and `Stiffness` are grouped into a single **`Physics Settings`** row. Applying that row applies the entire struct from the preset, so if you want to keep one member customized, adjust it in Details afterward.
:::

### Check Preset Diff Actions and Details {#details-preset-diff}

When opened, `Check Preset Diff` automatically searches for presets targeting the node's tag. (If none match, it displays `No preset targets this node's tag.` and you can select any preset manually.)

| Button | Direction and Scope |
|---|---|
| **`Apply Selected`** | Checked rows only, preset → node |
| **`Apply Preset to Node`** | Entire selected preset, preset → node |
| **`Update Preset from Node`** | Node → preset (checked rows if any are selected, otherwise all differences) |

<details>
<summary>Window Details (Stale-Diff Protection, Search & Clipboard Copy)</summary>

| Example Property | Node Value | Preset Value | Status |
|---|---|---|---|
| Damping | 0.35 | 0.10 | Different |
| Stiffness | 0.05 | 0.20 | Different |
| Radius | 3.0 | 3.0 | Matching |

*(Illustrative comparison example)*

- **Confirming preset updates**: `Update Preset from Node` shows a confirmation dialog with the overwrite count before modifying the preset asset and marking it dirty. Reapply or re-audit other nodes afterward if they should receive the updated values.
- **Protection against stale diffs**: When running `Apply Selected` or `Apply Preset to Node`, if any relevant value changed since the snapshot was built, the operation cancels and refreshes the list. Review the refreshed diff before retrying.
- **Search & view tools**: Filter by category, display name, or internal property name via the search box; hover the Property column to see internal names in tooltips. Use `Show All Properties` to include matching rows, `Copy` to export tab-separated text, and `Refresh` to re-query the live node.

</details>

---

## Tag Searches and Dry Runs {#details-find-targets}

Configure **`Target Tags`** on a preset asset to enable project-wide target discovery and auditing. (An empty list matches no nodes; `Target Tags Exact Match` defaults to `false`.)

- **`Find Target Nodes`**: Lists every node matching the preset's target tags.
- **`Apply to Project (Dry Run)`**: Previews all matching nodes and their differences without modifying any assets.

For project-wide auditing workflows, see [Kawaii Node Audit](/docs/features/node-audit).

## Related UE Documentation {#ue-docs}

- [Data Assets](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — Review how Data Assets work and how to create instances of existing Data Asset classes (UE 5.8).

<span id="details-settings-to-reuse" hidden />
<span id="details-what-to-look-for" hidden />
<span id="if-something-does-not-work" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"details-settings-to-reuse": "/en/docs/features/settings-presets#details-bone-assignments-and-tags", "details-what-to-look-for": "/en/docs/features/settings-presets#save-apply-and-compare", "if-something-does-not-work": "/en/docs/features/settings-presets#details-find-targets"}} to="/en/docs/features/settings-presets#details-bone-assignments-and-tags" label="Related specifications and usage" />
