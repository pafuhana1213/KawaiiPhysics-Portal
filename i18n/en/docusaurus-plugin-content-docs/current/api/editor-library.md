---
title: "UKawaiiPhysicsEditorLibrary"
description: "Editor Blueprint and Python library reference for collecting, placing, editing, and bulk-applying presets to KawaiiPhysics nodes in Animation Blueprints."
---

import LegacyReference from '@site/src/components/LegacyReference';

# UKawaiiPhysicsEditorLibrary

<FeatureLead since="v1.22.0+" audience="Editor / Automation Reference">
Editor-only library for collecting, placing, editing, and bulk-applying presets to KawaiiPhysics AnimGraph nodes from Blueprint or Python. For runtime node control, see <Link to="/docs/api/runtime-properties">UKawaiiPhysicsLibrary</Link>; for interactive editor UI workflows, see <Link to="/docs/features/settings-presets">UKawaiiPhysicsPresetDataAsset</Link> and <Link to="/docs/features/node-audit">Kawaii Node Audit</Link>.
</FeatureLead>

## Quick Reference by Task {#when-to-use}

Automate repeatable authoring work—such as placing nodes, assigning bones, and applying presets across costume Animation Blueprints—using Blueprint or Python.

| Task | Primary APIs | Details |
|---|---|---|
| Find AnimBP assets and collect node handles | `FindAnimBlueprintAssets*` / `CollectKawaiiPhysicsGraphNodes` | [Collection & Handles](#details-handles) |
| Validate, place, and compile nodes or Shared Publishers | `ValidatePlacementRequests` / `AddKawaiiPhysicsNodes` / `CompileAnimBlueprintWithMessages` | [Placing & Connecting Nodes](#details-authoring) |
| Set pose inputs, auto-layout, or bind AnimNode Functions | `SetAnimGraphInput*` / `LayoutKawaiiPhysicsAnimGraph` / `BindGraphNodeAnimNodeFunction` | [Pose Input, Layout & Function Binding](#details-graph-tools) |
| Edit string properties, JSON external forces, or bulk presets | `SetGraphNodePropertyFromString` / `*ExternalForces*Json` / `ApplyPresetToProject` | [Properties, Forces & Presets](#details-properties-and-presets) |

---

## Collection and Handles {#details-handles}

| API | Overview |
|---|---|
| `CollectKawaiiPhysicsGraphNodes(AnimBlueprint, FilterTags, bFilterExactMatch = false)` | Returns an array of `FKawaiiPhysicsGraphNodeHandle` (empty `FilterTags` matches all nodes). Validate with `IsGraphNodeHandleValid` before use |
| `CollectKawaiiPhysicsSharedPublisherGraphNodes` | Collects Shared Publisher nodes (uses a separate handle type from standard nodes) |
| `FindAnimBlueprintAssets(ContentPaths)` | Returns matching asset paths (empty `ContentPaths` searches `/Game`) |
| `FindAnimBlueprintAssetsReferencingTags` | Pre-filters candidate AnimBP assets by GameplayTag before loading |

:::note C++-Only Helpers
`FindGraphNodeByGuid` and functions returning `FAssetData` are C++-only and are not exposed as Blueprint nodes. Use the public functions above from Blueprint or Python.
:::

---

## Placing and Connecting Nodes {#details-authoring}

### Standard Workflow

1. Populate an `FKawaiiPhysicsNodePlacementRequest` with `RootBone`, excluded bones, additional root bones, tag, and an optional preset (omitting a preset uses node defaults; omitting a tag falls back to the preset's tag).
2. Run `ValidatePlacementRequests` to inspect errors and warnings (entries prefixed with `Warning:` are warnings; an empty array means no issues found).
3. Call `AddKawaiiPhysicsNodes` (`MatchKey` defaults to `None`; set `Tag`, `RootBone`, or `TagAndRootBone` to update matching existing nodes).
4. Verify the input pose and layout, then compile with `CompileAnimBlueprintWithMessages`.

<details>
<summary>Default connection behavior, Shared Publisher differences, and compile return codes</summary>

- **Standard node defaults**: `bAutoPosition = true` and **`bAutoConnect = false`**. Enabling auto-connect inserts nodes in series before the Result node; when both options are enabled on a request, the upstream pose chain is laid out in a single horizontal row. Always inspect complex existing graphs after auto-connecting.
- **Shared Publisher defaults**: `AddKawaiiPhysicsSharedPublisherNode` defaults to `bReuseExisting = true` and `bAutoConnect = true`, allowing reuse of an existing publisher with the same tag. Note that these defaults differ from standard nodes.
- **`CompileAnimBlueprintWithMessages` return value**: `0` = no compilation errors, positive integer = error count, `-1` = null AnimBP. `OutMessages` includes `Error` / `Warning` / `Note` prefixes.

</details>

---

## Pose Input, Layout, and Function Binding {#details-graph-tools}

| API | Behavior and Key Return Values |
|---|---|
| `SetAnimGraphInputAnimation` | Walks upstream from Result to replace an existing SequencePlayer or add/connect one at an unlinked input (inserts space conversion nodes as needed) |
| `SetAnimGraphInputPose` | Adds `InPose`, replacing a SequencePlayer while leaving an already-connected Input Pose intact. Returns created node count (`0` / `1`), or `-1` with `OutError` |
| `IsAnimGraphInputPoseConnected` | Read-only check for Input Pose connection without modifying the graph |
| `LayoutKawaiiPhysicsAnimGraph` | Lays out the first linked pose-input chain upstream of Result; off-chain nodes remain untouched |
| `BindGraphNodeAnimNodeFunction` | Creates/binds an AnimNode Function (`None` clears the binding while keeping its function graph). Returns created graph count (`0` / `1`), or `-1` on failure |

These functions do not auto-compile. Use `GetAnimGraphComments` to read graph comments and `FindBonesByPattern` to search reference skeleton bone names with a regular expression.

---

## Properties, Forces, and Presets {#details-properties-and-presets}

| Purpose | Primary APIs & Contract |
|---|---|
| Generic property read/write | `SetGraphNodePropertyFromString` / `GetGraphNodePropertyAsString` (UE property text format, internal property names). Blueprint wildcard access uses `EKawaiiPhysicsEditorAccessResult` |
| Dedicated setters | `SetGraphNodeRootBoneName` / `SetGraphNodeTag` (Shared Publisher and presets also provide dedicated string property functions) |
| External forces JSON I/O | `GetGraphNodeExternalForcesAsJson` (outputs `_structType` and editable fields; empty slots are `null`) / `SetGraphNodeExternalForcesFromJson` (**replaces the entire array**; omitted fields use defaults; failures return `-1` with `OutError` and leave the node unchanged) |
| Single-node preset operations | `ApplyPresetToGraphNode`, `GetGraphNodePresetDiffProperties` / `GetGraphNodePresetDiffValues`, and `ExportGraphNodeToPreset` (writes into an existing preset; does not create a new asset) |
| Preset target tags | `SetPresetTargetTags` (warns and skips unregistered tags; returns `false` without changes if all non-empty names are invalid; empty target tags match no nodes during project application) |
| Project-wide batch apply | `ApplyPresetToProject(Preset, bDryRun, bCheckOutFiles, OutReport)` (`bDryRun = true` collects an audit report without modifying nodes and returns `0`. **Does not save assets automatically**) |

For target matching rules, see [UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets) and [Kawaii Node Audit](/docs/features/node-audit).

## Related UE Documentation {#ue-docs}

- [Scripting the Editor with Python](https://dev.epicgames.com/documentation/en-us/unreal-engine/scripting-the-unreal-editor-using-python) — Review editor Python execution and its separation from gameplay execution (UE 5.8).

<span id="artist-preparation" hidden />
<span id="details-artist-preparation-notes" hidden />
<span id="artist-operation" hidden />
<span id="details-artist-operation-notes" hidden />
<span id="artist-results" hidden />
<span id="details-artist-results-notes" hidden />
<span id="technical-reference" hidden />
<span id="details-technical-reference" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-preparation": "/en/docs/api/editor-library#details-handles", "details-artist-preparation-notes": "/en/docs/api/editor-library#details-handles", "artist-operation": "/en/docs/api/editor-library#details-authoring", "details-artist-operation-notes": "/en/docs/api/editor-library#details-authoring", "artist-results": "/en/docs/api/editor-library#details-properties-and-presets", "details-artist-results-notes": "/en/docs/api/editor-library#details-properties-and-presets", "technical-reference": "/en/docs/api/editor-library#details-handles", "details-technical-reference": "/en/docs/api/editor-library#details-handles"}} to="/en/docs/api/editor-library#details-handles" label="Related specifications and usage" />
