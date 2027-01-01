---
sidebar_position: 7
title: "Project Settings"
description: "Reference for project-wide settings under Project Settings > Plugins > Kawaii Physics (Fixed Substepping, Performance Warnings, and more)."
---

# Project Settings

<FeatureLead since="v1.21.0+" audience="Reference">
Project-wide settings located under <strong>Project Settings &gt; Plugins &gt; Kawaii Physics</strong> (<code>UKawaiiPhysicsDeveloperSettings</code>) that apply to all KawaiiPhysics nodes in the project. For fixed substepping details, see <Link to="/docs/advanced/fixed-substepping">Fixed Substepping</Link>; for subdivision performance guidance, see <Link to="/docs/features/bone-subdivision">Bone Subdivision</Link>.
</FeatureLead>

[View Source (KawaiiPhysicsDeveloperSettings.h)](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/KawaiiPhysicsDeveloperSettings.h)

## Settings Quick Reference

### Settings Covered on This Page (Simulation / Performance Warnings)

| Setting | INI Key | Type | Default | Range | Role |
|---|---|---|---|---|---|
| [`Use Fixed Substepping`](#use-fixed-substepping) | `bUseFixedSubstepping` | `bool` | `true` | — | Fixed-timestep execution for framerate-independent motion |
| [`Max Substeps`](#max-substeps) | `MaxSubsteps` | `int32` | `4` | `1`–`16` | Maximum substeps executed per frame |
| [`Inter-Bone Dummy Warning Threshold`](#inter-bone-dummy-warning-threshold) | `InterBoneDummyWarningThreshold` | `int32` | `100` | `0` or higher | Warning threshold for vertical inter-bone dummies (`0` disables; editor-only) |
| [`Bridge Dummy Warning Threshold`](#bridge-dummy-warning-threshold) | `BridgeDummyWarningThreshold` | `int32` | `200` | `0` or higher | Warning threshold for horizontal bridge dummies (`0` disables; editor-only) |

### All Sections in the Settings Panel (v1.22.0)

| Section | Contents | Details |
|---|---|---|
| Simulation | Fixed substepping settings | This page |
| Simple World Collision <VersionBadge>v1.22+</VersionBadge> | Gather radius, fade-in, distance culling, gather caps, etc. | [Simple World Collision](/docs/features/simple-world-collision) |
| Editor Scripting <VersionBadge>v1.22+</VersionBadge> | Comments and node layout spacing when placing nodes via MCP or editor scripts | [UKawaiiPhysicsEditorLibrary](/docs/api/editor-library) |
| Performance Warnings | Warning thresholds for dummy bone counts | This page |
| Wind Scope <VersionBadge>v1.22+</VersionBadge> | Wind presets used by Wind Scope | [Wind Scope](/docs/features/wind-scope) |

---

## Opening the Settings and Config Storage

1. Open **Edit > Project Settings** from the editor top menu.
2. Select **Plugins > Kawaii Physics** in the left category list.

<details>
<summary>View settings screenshots and DefaultEngine.ini format</summary>

![Project Settings showing Plugins - Kawaii Physics with Simulation, Simple World Collision, and Editor Scripting sections](/img/editor/project-settings-ja.webp)

*Opened in the official sample project (Japanese editor UI, all default values).*

![Scrolled view of Plugins - Kawaii Physics showing Simple World Collision, Editor Scripting, Performance Warnings, and Wind Scope sections](/img/editor/project-settings-sections-ja.webp)

Settings are stored via `UDeveloperSettings` (`config = Engine`) in `Config/DefaultEngine.ini`, making them easy to version-control and share across a team.

```ini
[/Script/KawaiiPhysics.KawaiiPhysicsDeveloperSettings]
bUseFixedSubstepping=True
MaxSubsteps=4
InterBoneDummyWarningThreshold=100
BridgeDummyWarningThreshold=200
```

</details>

---

## Simulation

Settings controlling simulation time integration.

### Use Fixed Substepping

<ParamMeta type="bool" defaultValue="true" displayName="bUseFixedSubstepping" category="Simulation" />

Runs the entire simulation using fixed-timestep substepping (`FixedDt = 1 / TargetFramerate`) to eliminate framerate-dependent behavior. CPU cost increases at low framerates as more substeps run. See [Fixed Substepping](/docs/advanced/fixed-substepping) for internals and backward compatibility.

### Max Substeps

<ParamMeta type="int32" defaultValue="4" range="1–16" displayName="MaxSubsteps" category="Simulation" />

Editable only when `Use Fixed Substepping` is enabled. Caps the maximum number of substeps executed in a single frame to prevent a spiral of death during low fps or hitches; excess time is dropped.

---

## Performance Warnings {#performance-warnings}

Thresholds that emit a one-time warning to the output log when [Bone Subdivision](/docs/features/bone-subdivision) generates an excessive number of dummy bones.

:::note Editor-only settings
Both properties live under `WITH_EDITORONLY_DATA`. The warnings are intended for checking in Editor / Development builds and do not affect shipped builds.
:::

### Inter-Bone Dummy Warning Threshold

<ParamMeta type="int32" defaultValue="100" range="0 or higher (0 disables)" displayName="InterBoneDummyWarningThreshold" category="Performance Warnings" />

Warning threshold for the number of vertical inter-bone dummy bones generated by `BoneSubdivisionCount`.

### Bridge Dummy Warning Threshold

<ParamMeta type="int32" defaultValue="200" range="0 or higher (0 disables)" displayName="BridgeDummyWarningThreshold" category="Performance Warnings" />

Warning threshold for the number of horizontal collision-proxy bridge dummy bones generated by `BoneConstraintSubdivisionCount`.

:::tip
If a warning triggers, first try lowering `BoneSubdivisionCount` / `BoneConstraintSubdivisionCount` to reduce the count. Raise the threshold only when you intentionally rely on many dummies (see [Bone Subdivision Performance Notes](/docs/features/bone-subdivision#performance-notes)).
:::

## Related Pages

- [Fixed Substepping](/docs/advanced/fixed-substepping)
- [Bone Subdivision](/docs/features/bone-subdivision)
- [Console Commands / Variables](/docs/advanced/console-variables)
- [Performance Optimization](/docs/advanced/performance)
