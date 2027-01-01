---
title: "KawaiiPhysicsAudit Commandlet"
description: "Commandlet and Editor API reference for running automated, non-interactive KawaiiPhysics node configuration audits in CI or batch pipelines."
---

# KawaiiPhysicsAudit Commandlet

<FeatureLead since="v1.22.0+" audience="CI / Automation Reference">
Specification reference for running non-interactive audits in CI or batch pipelines via the Commandlet or Editor API. For the interactive editor window workflow, see <Link to="/docs/features/node-audit">Kawaii Node Audit</Link>.
</FeatureLead>

## Quick Reference by Task

| Task | Tool / API | Details |
|---|---|---|
| Check preset drift from CI or the command line | `UnrealEditor-Cmd.exe -run=KawaiiPhysicsAudit` | [Commandlet Arguments & Exit Codes](#commandlet) |
| Run a read-only audit from Blueprint or Python | `AuditKawaiiPhysicsNodes` | [Editor API](#editor-api) |
| Inspect JSON / CSV fields and `FKawaiiPhysicsNodeAuditEntry` | `Summary` / `Entries` / `DiffValues` | [Audit Entries](#details-audit-fields) |

---

## Audit Entries {#details-audit-fields}

`FKawaiiPhysicsNodeAuditEntry` records saved asset **configuration settings** (not runtime FPS, CPU cost, or live collision outcomes).

| Category | Recorded Fields |
|---|---|
| Identification | Animation Blueprint path, graph name, `NodeGuid`, `RootBone`, tag |
| Preset matching | `MatchedPresetPath` (first match when multiple match), `MatchedPresetCount` (total matches), `bMatchesPreset`, `DiffProperties`, `DiffValues` |
| Feature settings snapshot | Bone subdivision counts, World / Shared / Simple World Collision settings, wind, external force count, `WarmUpFrames` |

<details>
<summary>Multiple preset matches, DiffValues, UI vs. Commandlet totals, and CSV format</summary>

- **Multiple matches**: When `MatchedPresetCount >= 2`, check for overlapping `TargetTags` across presets.
- **`DiffValues`**: Empty by default; populated only when requested via `bIncludeDiffValues = true` (API) or `-IncludeDiffValues` (Commandlet).
- **JSON `TotalAnimBlueprints` difference**: Both UI and Commandlet JSON outputs include `Summary` and `Entries`, but **UI** counts distinct AnimBPs in the currently displayed list, whereas the **Commandlet** counts all AnimBPs scanned under the specified Content paths.
- **CSV export (UI)**: Compact table with columns `AnimBlueprint,Graph,Tag,RootBone,Matches,DiffCount,DiffProperties`.

</details>

---

## KawaiiPhysicsAudit Commandlet {#commandlet}

The audit runs read-only and never applies presets. Specify `-Output` to write a JSON report, or omit it to log individual entries.

```text
UnrealEditor-Cmd.exe "C:\Projects\Example\Example.uproject" -run=KawaiiPhysicsAudit -ContentPaths=/Game/Characters -Output="C:\Reports\KawaiiPhysicsAudit.json" -IncludeDiffValues -unattended
```

### Command-Line Arguments

| Argument | Behavior |
|---|---|
| `-ContentPaths=/Game/Characters,/Game/Accessories` | Comma-separated Content roots (empty or omitted defaults to `/Game`) |
| `-FilterTags=Tag.One,Tag.Two` | Filter by node tag (empty or omitted matches all nodes) |
| `-Exact` or `-FilterExactMatch` | Exact tag matching (omitted allows matching child tags) |
| `-IncludeDiffValues` | Include value pairs (`DiffValues`) for differing properties |
| `-Output=...` | JSON report output path (omitted logs individual entries; no CSV flag) |

:::warning Unregistered Filter Tags
Unknown `FilterTags` are skipped with a warning. If every specified tag is unknown, the resulting empty filter audits **all nodes**—always check the log and audited node count.
:::

### Exit Codes and JSON Structure

| Exit Code | Meaning |
|---|---|
| `0` | Audit succeeded with no preset drift on matched nodes |
| `1` | One or more nodes with a matching preset have differing properties |
| `2` | Audit execution or JSON write failed |

:::note Unmatched Nodes
Nodes with no matching preset do not count as drift. Exit code `0` alone does not guarantee every node has an assigned preset—also inspect `Summary` (`TotalAnimBlueprints`, `TotalNodes`, `PresetDriftCount`) and `Entries`.
:::

---

## AuditKawaiiPhysicsNodes {#editor-api}

`AuditKawaiiPhysicsNodes(ContentPaths, FilterTags, bFilterExactMatch, OutEntries, bIncludeDiffValues = false)` performs a read-only audit and returns success. To preview targets for one specific preset, use `ApplyPresetToProject` with `bDryRun = true` ([UKawaiiPhysicsEditorLibrary](/docs/api/editor-library)).

## Related UE Documentation {#ue-docs}

- [Command-Line Arguments](https://dev.epicgames.com/documentation/en-us/unreal-engine/command-line-arguments-in-unreal-engine) — Review executable flags and key-value syntax (UE 5.8). Audit-specific arguments are listed above.
