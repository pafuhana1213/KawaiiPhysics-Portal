---
title: "UKawaiiPhysicsLibrary — Transient Effects and Wind"
description: "Reference for temporary settings multipliers, gusts and transient external forces, wind presets/dynamic parameters, and Shared Publisher runtime APIs added in v1.22.0."
---

# UKawaiiPhysicsLibrary — Transient Effects and Wind

<FeatureLead since="v1.22.0+" audience="Blueprint / C++ Reference">
API specification for controlling temporary settings multipliers, gusts and generic transient external forces, wind presets / dynamic parameters, and Shared Publisher from Blueprint and C++. For effect authoring guides, see <Link to="/docs/features/settings-multipliers">Settings Multiplier</Link> and <Link to="/docs/features/procedural-wind">Procedural Wind</Link>.
</FeatureLead>

## Quick Reference by Task

| Goal | Key APIs | Section |
|---|---|---|
| Start / stop temporary settings multipliers (Blueprint) | `StartPhysicsSettingsMultiplier*` / `StopPhysicsSettingsMultiplier*` | [Blueprint Start and Stop](#settings-blueprint) |
| Continuously drive arbitrary multipliers per frame (C++ only) | `GenerateTransientHandle` / `PushPhysicsSettingsMultiplier*` | [C++ Updates and Threading](#settings-cpp-driven) |
| Trigger or stop short gusts and generic transient forces | `StartProceduralWindGust*` / `AddTransientExternalForce*` / `StopTransientExternalForce*` | [Gust and Transient Force APIs](#wind-gust-and-transient-force-apis) |
| Apply wind presets or dynamically update wind parameters | `ApplyProceduralWindPreset*` / `SetProceduralWindParameters*` / `GetProceduralWindParameters` | [Wind Preset and Dynamic Parameter Details](#wind-wind-preset-and-dynamic-parameter-details) |
| Broadcast collision or wind settings via Shared Publisher <VersionBadge variant="experimental">Experimental</VersionBadge> | `*OnSharedPublisher` / `SetSharedPublisherEnabled` / `GetSharedPublisherDebugInfo` | [Runtime Control](#publisher-runtime-control) |

---

## Settings Multiplier: Blueprint Start and Stop {#settings-blueprint}

| Target | Start | Stop |
|---|---|---|
| Node reference | `StartPhysicsSettingsMultiplier` | `StopPhysicsSettingsMultiplier` |
| Component | `StartPhysicsSettingsMultiplierOnComponent` | `StopPhysicsSettingsMultiplierOnComponent` |

Store `OutHandle` from Start and pass the same target and handle to Stop. Component variants collect main, linked, and post-process AnimInstances. Empty `FilterTags` matches all nodes; `bFilterExactMatch = false` allows parent tag matches. The return value is the number of nodes where a request was queued. The effective multiplier is computed as `Lerp(1, Scale, EnvelopeAlpha)`.

<details>
<summary>Duration, fade clamping, clock rules, and Stop behavior</summary>

- **Duration & envelope**: `Duration` includes both Blend In and Blend Out. Positive values form a trapezoid envelope, `0` is a no-op, and negative values hold until Stop is called. When `BlendInTime + BlendOutTime` exceeds `Duration`, both fades scale down proportionally to fit. Negative `Duration` ignores Start's `BlendOutTime` and uses Stop's value for the release fade.
- **Clock**: `Duration`, `BlendInTime`, and `BlendOutTime` advance in the node's physics time (animation `DeltaTime` × node [TimeScale](/docs/parameters/physics#timescale)). URO / LOD pauses or `TimeScale < 1` extend real-world elapsed duration.
- **Stop behavior**: Linearly fades from the current applied ratio down to `0` (`Blend Out = 0` releases immediately). Calling Stop on a handle that is still pending replaces its release fade duration.

</details>

## Settings Multiplier: C++ Updates and Threading {#settings-cpp-driven}

`GenerateTransientHandle`, `PushPhysicsSettingsMultiplier`, and `PushPhysicsSettingsMultiplierOnComponent` are **C++ only** (not exposed to Blueprint). Continuously push updates with a pre-generated handle and call Stop when done. Pushing an unset handle is a no-op; the node-reference overload reports `NotValid`.

<details>
<summary>Push update behavior, leases, and threading requirements</summary>

- **Updates & lease expiration**: Pushing with an existing handle updates that entry and resumes external drive even if it was fading out after Stop. The standard overload never auto-expires, while the component overload with a lease fades out automatically if no refresh arrives for the specified number of evaluations. Repeated pushes to the same handle while URO / LOD pauses evaluation retain only the latest pending value.
- **Threading**: In an AnimGraph `BlueprintThreadSafe` context, restrict component collection to the caller's own component. Collect other objects on the GameThread while they are not being evaluated. Blueprint can hold indefinitely with a negative Start `Duration`, though arbitrary-Alpha Push updates are C++-only.
- **Related features**: For AnimNotify / Sequencer integration, see [Animation Notifies](/docs/features/animnotify#settings-multiplier-notifies) and [Sequencer Track](/docs/features/sequencer); for common node property API rules, see [Node Properties and Presets](/docs/api/runtime-properties).

</details>

---

## Wind & Transient Force APIs {#wind-programmer-details}

### Gust and Transient Force APIs {#wind-gust-and-transient-force-apis}

Handle-based APIs that inject short-lived wind bursts or forces for gameplay events without mutating the authored `External Forces` array.

| API | Purpose |
|---|---|
| `StartProceduralWindGust` | Starts a gust on a single node and outputs `OutHandle` |
| `StartProceduralWindGustOnComponent` | Starts gusts on filtered component nodes (including linked and post-process instances) |
| `AddTransientExternalForce` / `AddTransientExternalForceOnComponent` | Adds a generic external force struct with `LifetimeSeconds` |
| `StopTransientExternalForce` / `StopTransientExternalForceOnComponent` | Stops transient forces early using a saved handle |

<details>
<summary>Gust waveform, clock rules, cap (8 per node), and UObject reference limits</summary>

- **Gust waveform & inheritance**: `Strength` is peak strength and `Duration` covers rise, hold, and decay (`hold = max(0, Duration - RiseTime - DecayTime)`). When `RiseTime + DecayTime > Duration`, both scale proportionally to fit and hold becomes `0`. `Duration` must be positive and finite; zero, negative, or non-finite values start nothing (node returns `NotValid`, component returns `0`, shared gust returns `false`, handle stays unset). Non-zero `GustDirection` specifies a world-space direction; zero inherits direction, space, bone filters, and settings from an authored Procedural Wind (`ExternalForceIndex = -1` inherits from the first enabled Procedural Wind).
- **Clock & `bRealTimeEnvelope`**: Gust `Duration` and generic transient force `LifetimeSeconds` advance in the node's physics time (node `TimeScale = 0.5` doubles real-world duration). While an inherited wind uses Shared Publisher wind, however, the gust follows the publisher's wind clock rather than the node's `TimeScale` (falling back to the node's physics clock if publisher wind is disabled or rewinds). `bRealTimeEnvelope` (default `true`) ignores the Procedural Wind's own `TimeScale` (`false` applies it too). Both depend on animation evaluation, so URO / LOD suspension extends real-world duration.
- **Stopping & fade**: `BlendOutTime` fades Procedural Wind linearly from its current value on the same clock (`0` or non-finite removes immediately). Calling Stop again during a fade does not extend it. Generic transient forces do not fade out; stopping shortens their remaining lifetime instead.
- **Cap & invalidation**: Transient forces are capped at **8 per node** (oldest evicted when full) and are cleared by node re-initialization or Blueprint recompile. `IsTransientHandleSet` only checks whether an ID was assigned, not whether the force is still alive; stopping a stale handle is a no-op.
- **Initialization & UObject restriction**: `Initialize(Context)` runs on the evaluating worker thread immediately before first use. Forces containing non-null `UObject` references (such as `ExternalOwner` or curve assets) are rejected for safety.
- **Return values & threading**: Component APIs return the count of nodes where a request was queued (empty `FilterTags` matches all nodes). Restrict AnimGraph calls to the caller's own component and manipulate other objects on the GameThread while not evaluating ([Node Properties and Presets](/docs/api/runtime-properties) / [Animation Notifies](/docs/features/animnotify#settings-multiplier-notifies)).

</details>

### Wind Preset and Dynamic Parameter Details {#wind-wind-preset-and-dynamic-parameter-details}

A **KawaiiPhysics Wind Preset Data Asset** stores tuning values specifically for Procedural Wind (separate from the whole-node [UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets)). Each entry in `Presets` contains `PresetName`, `PresetTag`, and wind parameters. Tags are matched **exactly**.

| API | Purpose & Timing |
|---|---|
| `ApplyProceduralWindPreset` / `ApplyProceduralWindPresetOnComponent` | Applies a wind preset to a single node (by external-force index) or filtered component nodes; takes effect on the next `PreApply` |
| `SetProceduralWindParameters` / `SetProceduralWindParametersOnComponent` | Updates only fields marked `bOverride... = true` in `FKawaiiProceduralWindDynamicParams` |
| `GetProceduralWindParameters` | Returns the current state merged with pending same-frame requests (all `bOverride...` flags set to `true`) |

<details>
<summary>11 fields updated by presets, built-in tags, and preserved fields</summary>

- **Pre-loading**: Pre-load the Data Asset and avoid editing or reloading it while simulation is running.
- **11 fields updated by `ToDynamicParams()`**: `ConstantForce`, `SwayForce`, `SwayPeriod`, `RippleForce`, `RipplePeriod`, `RippleTipPhaseDelay`, `StrengthCycleRange`, `StrengthCyclePeriod`, `RandomForce`, `RandomForcePeriod`, and `WindDirectionNoiseAngle`.
- **Preserved fields**: `WindDirection`, enabled state, phase offsets, `TimeScale`, and `WindDirectionNoisePeriod` are not modified, and applying a preset never creates a new external force entry.
- **Built-in tags**: Only when no Data Asset is provided or its `Presets` array is empty are the built-in tags `KawaiiPhysics.WindPreset.Breeze` / `Strong` / `Storm` available. When a populated Data Asset is supplied, only its entries are searched with no fallback to built-in presets (invalid tags also fail).
- **Dynamic parameter patterns**: Either modify a snapshot returned by `GetProceduralWindParameters` or construct a fresh struct with only the desired `bOverride...` flags set to `true`. Use [Wind Scope](/docs/features/wind-scope) to compare waveforms and presets.

</details>

---

## Shared Publisher Runtime Control {#publisher-runtime-control}

:::warning Experimental Feature
Kawaii Physics Shared Publisher is an experimental feature in v1.22. Its settings, behavior, and APIs may change in future versions.
:::

Target a publisher by Actor and shared group tag, and check the boolean return value. The group tag is matched **exactly** against the publisher's `Shared Group Tag` (parent tags do not match). See [Kawaii Physics Shared Publisher](/docs/features/shared-publisher) for full target and persistence details.

| API | Purpose | Persistence Across Re-init |
|---|---|---|
| `SetSharedPublisherEnabled` | Enables or disables the publisher | Reverts to node settings |
| `SetSimpleWorldCollisionSettingsOnSharedPublisher` | Overrides shared Simple World Collision settings | Reverts to node settings |
| `SetProceduralWindParametersOnSharedPublisher` | Updates the 13 shared wind parameters | **Persists** (written to Shared Wind settings) |
| `StartProceduralWindGustOnSharedPublisher` / `StopProceduralWindGustOnSharedPublisher` | Starts an additive shared gust (up to 8 overlapping; oldest evicted when full) / stops all active shared gusts | — |
| `GetSharedPublisherDebugInfo` | Reads publisher diagnostic info (GameThread-only) | — |

Requests are processed on the publisher's next update rather than synchronously across all consumers. Shared gust APIs are distinct from the per-node handle-based transient force APIs.

Related references: [Node Properties and Presets](/docs/api/runtime-properties) / [GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics)

## Related Pages

- [What's New in v1.22](/docs/preview)
- [External Force Presets](/docs/features/external-force-presets)

## Related UE documentation {#ue-docs}

- [Gameplay Tags](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-gameplay-tags-in-unreal-engine) — Review the tag dictionary and hierarchy; consult each reference for KawaiiPhysics matching rules. (UE 5.8)
- [Animation Notifies](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-notifies-in-unreal-engine) — Review Notify tracks, NotifyState intervals, and event firing conditions. (UE 5.8)
- [Data Assets](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — Review data stored in assets and instances of existing Data Asset classes. (UE 5.8)
