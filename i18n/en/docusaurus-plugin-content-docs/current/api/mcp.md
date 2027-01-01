---
title: "KawaiiPhysicsToolset"
description: "Ask an AI assistant to perform KawaiiPhysics authoring, bulk preset updates, and PIE diagnostics in natural language through Unreal MCP in UE 5.8."
---

import McpWorkflowFigure from '@site/src/components/McpWorkflowFigure';
import LegacyReference from '@site/src/components/LegacyReference';

# KawaiiPhysicsToolset

<FeatureLead since="v1.22.0+" experimental audience="AI Integration / MCP Reference">
<strong>KawaiiPhysicsToolset</strong> exposes KawaiiPhysics node authoring, bulk preset application, and PIE diagnostics/recording through Unreal MCP in UE 5.8, so you can delegate tasks in natural language from MCP clients such as Claude Code or Codex. Unreal MCP is Experimental.
</FeatureLead>

<McpWorkflowFigure locale="en" />

## Example Requests by Task {#request-examples}

Specify your project targets and ask in natural language, for example:

| Task | Example Request |
|---|---|
| Create an AnimBP | "Create a new ABP at the specified location and name using the specified Skeleton and matching Animation Sequence. Connect a KawaiiPhysics node for the hair Root Bone, set Stiffness to 0.3, and compile the ABP." |
| Adjust settings | "Set Stiffness to 0.3 on the specified ABP's hair node, then compile the ABP." |
| Apply a preset | "Apply this settings preset to the skirt node in the specified ABP." |
| Bulk edit | "Apply this preset to all project nodes matching its TargetTags." |
| Inspect and record | "Record the specified PIE character's hair bones for 120 frames and summarize their movement range and frame-to-frame displacement." |

---

## Connection Settings {#details-connection}

1. Open the UE 5.8 sample project (if transferring to another project, verify its Unreal MCP and bundled Python Toolset configuration).
2. Run `ModelContextProtocol.StartServer` in the editor console. To start automatically on future launches, enable **Editor Preferences > General > Model Context Protocol > Auto Start Server** (stored per user).
3. Connect your MCP client to `http://127.0.0.1:8000/mcp` (pre-configured in the public sample's `.mcp.json`).
4. List available tools in your client and inspect the tool descriptions registered by `KawaiiPhysicsToolset` and `KawaiiPhysicsSetupSkill`.

---

## Toolset Methods and Scope {#details-toolset}

The names below are implementation method names in the bundled Toolset. Check the actual tool names and argument schemas exposed by your MCP client before calling them.

| Purpose | Representative Implementation Methods | Scope & Considerations |
|---|---|---|
| Inspect existing configuration | `find_anim_blueprint_assets`, `collect_kawaii_physics_graph_nodes`, `describe_graph_node_settings` | Read-only inspection of assets, nodes, and settings |
| Create or edit nodes | `add_kawaii_physics_node`, `add_shared_publisher_node`, `set_graph_node_properties`, `compile_anim_blueprint` | Modifies Animation Blueprints (if a multi-property edit fails partway through, earlier edits can remain) |
| Compare or apply presets | `get_preset_diff`, `apply_preset_to_graph_node`, `apply_preset_to_project`, `audit_kawaii_physics_nodes` | Diff and audit are read-only; apply modifies AnimBP settings |
| Inspect PIE state | `describe_kawaii_physics_runtime_on_actor`, `describe_kawaii_physics_bones_on_actor`, `get_simple_world_collision_debug_info` | Read-only inspection of runtime nodes, bones, and Simple World Collision gathering state |
| Control motion at runtime | `start_physics_settings_multiplier_on_actor`, `start_procedural_wind_gust_on_actor`, `stop_transient_external_force_on_actor` | Modifies live actor physics behavior during PIE |
| Record and analyze trends | `start_bone_sampler`, `start_collision_penetration_sampler`, `analyze_motion_recording` | Evaluates sampled bones and supported collision shapes (does not validate the entire mesh) |
| Assist skirt setup | `build_ring_bone_constraints`, `set_bone_constraints_data_asset_pairs`, `set_graph_node_radius_by_depth` | Modifies bone constraints or radius curves |
| Change editor settings | `set_background_cpu_throttle` | Adjusts background editor CPU throttling |

Related references: [UKawaiiPhysicsEditorLibrary](/docs/api/editor-library) (authoring foundation) / [UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets) / [Kawaii Node Audit](/docs/features/node-audit) / [GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics) (PIE runtime data).

## Related UE Documentation {#ue-docs}

- [Unreal MCP in Unreal Editor](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor) — Review Unreal MCP setup, client connections, and Toolsets (UE 5.8).

<LegacyReference redirect targets={{"first-pass": "/en/docs/api/mcp#details-toolset", "check-result": "/en/docs/api/mcp#details-toolset", "details-recording": "/en/docs/api/mcp#details-toolset"}} to="/en/docs/api/mcp#details-toolset" label="Toolset Methods and Scope" />

<span id="artist-start" hidden />
<span id="workflow" hidden />
<span id="troubleshooting" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-start": "/en/docs/api/mcp#details-connection", "workflow": "/en/docs/api/mcp#details-toolset", "troubleshooting": "/en/docs/api/mcp#details-toolset"}} to="/en/docs/api/mcp#details-connection" label="Related specifications and usage" />
