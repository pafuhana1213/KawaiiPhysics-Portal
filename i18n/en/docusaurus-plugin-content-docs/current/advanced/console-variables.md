---
sidebar_position: 6
title: "Console Commands / Variables"
description: "Reference for KawaiiPhysics console variables (CVars), node dump command (p.KawaiiPhysics.DumpNodes), and stat Anim profiling."
---

# Console Commands / Variables

<FeatureLead audience="Reference">
Complete reference for KawaiiPhysics console variables (<code>a.AnimNode.KawaiiPhysics.*</code>), the runtime node dump command, and <code>stat Anim</code> profiling entries. For debug visualization workflows, see <Link to="/docs/advanced/debugging">Debugging</Link>; for profiling workflows, see <Link to="/docs/advanced/performance">Performance Optimization</Link>.
</FeatureLead>

[AnimNode_KawaiiPhysics.cpp (CVar definitions)](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Private/AnimNode_KawaiiPhysics.cpp) / [AnimNode_KawaiiPhysics.h (debug CVar declarations)](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## All CVars & Commands Quick Reference

| Name | Category / Build | Type | Default | Role |
|---|---|---|---|---|
| `a.AnimNode.KawaiiPhysics.Enable` | Debug (`ENABLE_ANIM_DEBUG`) | `bool` | `true` | Enables or disables simulation on all KawaiiPhysics nodes |
| `a.AnimNode.KawaiiPhysics.Debug` | Debug (`ENABLE_ANIM_DEBUG`) | `bool` | `false` | Enables visual debug drawing for bone chains, external forces, etc. |
| `a.AnimNode.KawaiiPhysics.DebugDrawThickness` | Debug (`ENABLE_ANIM_DEBUG`) | `float` | `1.0` | Debug draw line thickness (`<= 0` draws thinnest lines) |
| `p.KawaiiPhysics.DumpNodes` <VersionBadge>v1.22+</VersionBadge> | Command (non-Shipping) | — | — | Logs key settings of running KawaiiPhysics nodes |
| `a.AnimNode.KawaiiPhysics.UseBoneContainerRefSkeletonWhenInit` | Initialization | `bool` | `true` | Reads RefSkeleton from `BoneContainer` in `InitModifyBones` (fix for [#174](https://github.com/pafuhana1213/KawaiiPhysics/issues/174)) |
| `a.AnimNode.KawaiiPhysics.Gravity.LegacyCharacterGravityScaleSign` <VersionBadge>v1.22+</VersionBadge> | Force compat (migration) | `bool` | `false` | Reverts `bUseCharacterGravityScale` direction to v1.21 and earlier (scheduled for future removal) |
| `a.AnimNode.KawaiiPhysics.SharedCollision.ReadMaxAge` | Shared Collision | `int32` | `10` | Max frame age for `ReadMerged` freshness checks (ignores older published data) |
| `a.AnimNode.KawaiiPhysics.SharedCollision.CleanupMaxAge` | Shared Collision | `int32` | `60` | Grace period in frames before expired slots are fully removed |
| `a.AnimNode.KawaiiPhysics.SharedCollision.InitRetryThreshold` | Shared Collision | `int32` | `60` | Number of Target init retries before emitting a warning log |
| `a.AnimNode.KawaiiPhysics.SharedCollision.InitRetryThrottleInterval` | Shared Collision | `int32` | `60` | Retry throttle interval (frames) after reaching the threshold |
| `a.AnimNode.KawaiiPhysics.SharedCollision.CleanupInterval` | Shared Collision | `float` | `1.0` | Interval in seconds between cleanup passes |
| `stat Anim` | Standard UE Stat | — | — | Displays `KawaiiPhysics_*` performance counters under `STATGROUP_Anim` |

---

## How to Configure

<Tabs>
<TabItem value="console" label="In-Editor / Game Console" default>

Run commands from the editor or in-game console (`@` or `~`). Omit the value to print the current value and help text.

```bash
# Pause simulation to compare against the source animation
a.AnimNode.KawaiiPhysics.Enable 0

# Enable debug drawing with thicker lines
a.AnimNode.KawaiiPhysics.Debug 1
a.AnimNode.KawaiiPhysics.DebugDrawThickness 2.0

# Inspect current value
a.AnimNode.KawaiiPhysics.Debug
```

</TabItem>
<TabItem value="ini" label="DefaultEngine.ini">

To lock a value at startup, place it under `[ConsoleVariables]` in `Config/DefaultEngine.ini`.

```ini
[ConsoleVariables]
a.AnimNode.KawaiiPhysics.SharedCollision.ReadMaxAge=15
```

</TabItem>
<TabItem value="cli" label="Command-Line Arguments">

You can also pass console commands via command-line arguments.

```bash
YourGame.exe -ExecCmds="a.AnimNode.KawaiiPhysics.Debug 1"
```

</TabItem>
</Tabs>

---

## Notes by Category

### Debug CVars and DumpNodes Command

:::warning Build Configuration
`Enable`, `Debug`, and `DebugDrawThickness` are only registered in builds where `ENABLE_ANIM_DEBUG` is enabled (Editor / Development / DebugGame). **They do not exist in Shipping or Test builds.**
The only function-style "console command" is `p.KawaiiPhysics.DumpNodes` (unavailable in Shipping builds); all other entries are console **variables** that hold readable/writable values.
:::

Debug drawing can be filtered by GameplayTag. See [Debugging (GameplayTag Filtering)](/docs/advanced/debugging#gameplaytag-filtering) for details.

### Initialization & External Force Compatibility CVars

- `UseBoneContainerRefSkeletonWhenInit`: `true` (default) reads RefSkeleton from `BoneContainer`; `false` reverts to the previous behavior.
- `Gravity.LegacyCharacterGravityScaleSign`: Setting to `true` restores the v1.21-and-earlier behavior where `bUseCharacterGravityScale` on the [Gravity external force](/docs/features/external-force-presets#gravity-v122) pushed upward. Intended as a temporary migration aid and scheduled for removal in a future release.

### Shared Collision CVars

Tune freshness checks, cleanup intervals, and retry throttling for misconfigured tags in [Shared Collision](/docs/features/shared-collision).

:::tip Using with URO / LOD
When evaluation is throttled by URO (Update Rate Optimization) or LOD, the Source publishes less frequently. Raise `ReadMaxAge` if you want Targets to continue reading the latest published data across skipped frames.
:::

### Stat Commands

KawaiiPhysics stats are registered in UE's standard `STATGROUP_Anim` rather than a separate group. Run `stat Anim` in the console and inspect entries prefixed with `KawaiiPhysics_`. See [Performance Optimization](/docs/advanced/performance) for detailed profiling workflows.
