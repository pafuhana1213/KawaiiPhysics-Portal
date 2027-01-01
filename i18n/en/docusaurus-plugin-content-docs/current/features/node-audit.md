---
title: "Kawaii Node Audit"
description: "Audit all AnimBPs across a project against reference presets via Dry Run and the read-only KawaiiPhysicsAudit Commandlet."
---

import LegacyReference from '@site/src/components/LegacyReference';

# Kawaii Node Audit

<FeatureLead id="when-to-use" since="v1.22+" audience="For Artists, TAs & CI Engineers" sample="05_Presets (Exhibit 5.6)">
Run a non-destructive Dry Run comparing a reference preset against every matching node in your project so you can see at a glance which outfits or AnimBPs differ.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'After updating a reference hair preset, opening dozens of costume AnimBPs one by one to find missed updates takes too long',
      solution: 'Apply to Project (Dry Run) lists every matching node and its diff count across the project without modifying any assets',
    },
    {
      problem: 'Before bulk-applying a preset, you need to tell intentional costume tweaks apart from outdated settings',
      solution: 'Click View Diff on any row to inspect exact property values before deciding what to keep or align',
    },
    {
      problem: 'You want automated periodic setting checks or CI validation',
      solution: 'Run the read-only KawaiiPhysicsAudit Commandlet to export structured JSON audit reports automatically',
    },
  ]}
/>

<DocFigure
  src="/img/generated/artist-runtime-preset-diff-en.svg"
  alt="Bars compare preset and node Damping and Stiffness, showing only Damping differs"
  caption="Conceptual example: auditing nodes against a reference preset surfaces nodes where only Damping has drifted."
  maxWidth={420}
/>

## Run an Audit in 5 Steps (Dry Run) {#artist-operation}

1. Open the Details panel of your reference preset Data Asset.
2. Confirm `Target Tags` contains the desired tag(s), then click **`Apply to Project (Dry Run)`**.
3. Review the AnimBP names and difference counts listed in the `Kawaii Node Audit` tab.
4. Click **`View Diff`** on any row you want to inspect closely.
5. Inspect the differing properties and decide whether to align them or keep the custom tuning.

![Preset DataAsset KPP_Hair_Soft showing Find Target Nodes, Apply to Project (Dry Run), and Target Tags set to KawaiiPhysics.Hair.Soft](/img/editor/preset-asset-editor-ja.webp)

*Official sample `Presets/KPP_Hair_Soft` (Japanese editor UI). Nodes matching `Target Tags` are audited (an empty tag list matches nothing).*

![Dry Run audit results showing 1 nodes, 1 differ for ABP_05_06_Preset_HairSoft with Matches=1, DiffProperties=PhysicsSettings, and a View Diff button on the right](/img/editor/node-audit-dry-run-ja.webp)

*Dry Run output after changing only Damping on Exhibit 5.6 (Japanese editor UI). Click `View Diff` on the right to open the detailed comparison.*

- **Locating nodes only**: `Find Target Nodes` also opens the audit tab, but hides difference columns, difference filters, and apply actions.
- **Tag matching rules**: See [Settings Presets: Tag Searches and Dry Runs](/docs/features/settings-presets#details-find-targets).

---

## Display Filters, Application, and Export Scope {#audit-ui}

:::warning Display Filters and Row Selection Do Not Limit Apply or Export Scope
- **`Show Differing Only`** filters only what is shown on screen.
- **`Apply to Project...`** applies to **every node in the project** matching the preset's `Target Tags`, regardless of display filters or row selection (assets are modified after a confirmation dialog). When `Check out files` is enabled, assets that fail checkout are skipped.
- **`Export...`** also writes **all audit entries** before display filtering in JSON or CSV format.
:::

Click `Refresh` to rerun the Dry Run for the same preset.

### Reading and Using the Audit View {#details-audit-ui}

<details>
<summary>Opening the Tab & Column Details (Matches Column, etc.)</summary>

- The `Kawaii Node Audit` tab is not a persistent global Window-menu item; open it via a preset's **`Apply to Project (Dry Run)`** or **`Find Target Nodes`** button.
- In a Dry Run view, the **`Matches`** column shows **`✓`** when a node matches the preset completely, or the **number of differing properties** when differences exist.
- Click a row to open its Animation Blueprint directly, or click `View Diff` to jump into [Check Preset Diff](/docs/features/settings-presets#preset-diff).
- Difference filters, `Check out files`, and real project application are only available when the tab is opened via **Dry Run**.

</details>

---

## CI & Batch Audits: KawaiiPhysicsAudit Commandlet {#technical-reference}

For automated pipelines, KawaiiPhysics includes a read-only commandlet that audits the entire project from the command line and optionally writes a JSON report. (Operate it separately from real preset application.)

For audit data fields, JSON/CSV scope, commandlet arguments and exit codes, and the Editor API, see the [KawaiiPhysicsAudit Commandlet Reference](/docs/api/node-audit).

## Related UE Documentation {#ue-docs}

- [Command-Line Arguments](https://dev.epicgames.com/documentation/en-us/unreal-engine/command-line-arguments-in-unreal-engine) — Review Unreal Engine executable flags and key-value syntax; see [KawaiiPhysicsAudit Commandlet](/docs/api/node-audit#commandlet) for audit-specific flags (UE 5.8).

<span id="artist-preparation" hidden />
<span id="artist-results" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-preparation": "/en/docs/features/node-audit#artist-operation", "artist-results": "/en/docs/features/node-audit#details-audit-ui"}} to="/en/docs/features/node-audit#artist-operation" label="Related specifications and usage" />
