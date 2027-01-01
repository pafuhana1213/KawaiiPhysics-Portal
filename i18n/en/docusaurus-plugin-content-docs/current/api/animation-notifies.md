---
title: "AnimNotify Properties and Playback Reference"
description: "Property specifications and playback contracts for KawaiiPhysics AnimNotify and AnimNotifyState classes (Settings Multiplier Pulse/State, Trigger Gust)."
readers: [Programmers, Technical Artists]
---

# AnimNotify Properties and Playback Reference

<FeatureLead since="v1.22.0+" audience="Programmers / Technical Artists">
Property specifications and playback contracts for KawaiiPhysics AnimNotify and AnimNotifyState classes. For timeline placement and artistic usage, see the <Link to="/docs/features/animnotify#settings-multiplier-notifies">Animation Notifies Guide</Link>.
</FeatureLead>

## Quick Reference by Task

| Notify Class | Editor Display Name / Track Label | Purpose | Details |
|---|---|---|---|
| `UAnimNotify_KawaiiPhysicsSettingsMultiplier` | `KawaiiPhysics: Settings Multiplier (Pulse)` / `KP: Settings Multiplier Pulse` | Apply a settings multiplier with a one-shot trapezoidal envelope | [Pulse Properties](#pulse) |
| `UAnimNotifyState_KawaiiPhysicsSettingsMultiplier` | `KawaiiPhysics: Settings Multiplier` | Apply a settings multiplier over an interval using an envelope or animation curve | [NotifyState Weight & Ending](#state) |
| `UAnimNotify_KawaiiPhysicsTriggerGust` | `KawaiiPhysics: Trigger Gust` / `KP: Trigger Gust` | Trigger a short wind gust on Nodes or a Shared Publisher | [Trigger Gust Targets & Timing](#trigger-gust) |

---

## Pulse Properties {#pulse}

Class: `UAnimNotify_KawaiiPhysicsSettingsMultiplier` (Display name: `KawaiiPhysics: Settings Multiplier (Pulse)`, Track label: `KP: Settings Multiplier Pulse`)

| Property | Default and Contract |
|---|---|
| `SettingsScale` | All six fields default to `1` |
| `Duration` | `1` s (total including fades). `0` or negative is a no-op |
| `BlendInTime` / `BlendOutTime` | `0.2` s / `0.5` s |
| `FilterTags` / `bFilterExactMatch` | Empty (matches all nodes) / `false` (parent tags match children) |

Internally calls the component Start API and discards the returned handle. Indefinite holds via negative `Duration` (available in the runtime API) are not allowed in Pulse.

---

## NotifyState Weight and Ending {#state}

Class: `UAnimNotifyState_KawaiiPhysicsSettingsMultiplier` (Display name: `KawaiiPhysics: Settings Multiplier`). `SettingsScale` and tag filtering are shared with Pulse.

| Property | Default and Contract |
|---|---|
| `WeightSource` | `Envelope` (trapezoidal envelope) or `Curve` |
| `BlendInTime` / `BlendOutTime` | `0.2` s / `0.2` s |
| `CurveName` | `None` (animation curve name read in `Curve` mode) |
| `DefaultWeightIfNoCurve` | `1` (weight is clamped to `0–1`) |

`Envelope` mode builds a trapezoid from the interval duration and fade times, accumulating `NotifyTick`'s `FrameDeltaTime`. Because this can drift when `PlayRate ≠ 1`, during reverse playback, or while scrubbing, use `Curve` mode when you need strict synchronization with animation time. On early interruption or when exiting `Curve` mode, the effect fades out from the current `NotifyEnd` weight over `BlendOutTime`.

---

## Playback Instances and End Notification Tracking {#programmer-details}

<details>
<summary>Engine-version instance tracking and automatic fade-out lease</summary>

- **Instance identification**: UE 5.8+ identifies playback instances by Component + `NotifyInstanceID`. UE 5.7 and earlier merge concurrent plays of the same event on a component via `ActiveCount`, retaining the effect until all `NotifyEnd` calls arrive.
- **Refresh lease & cleanup**: NotifyState is driven externally via the C++ Push API with a **4-evaluation** refresh lease; if updates stop arriving, the node automatically fades out the effect. Stale Notify bookkeeping entries are cleaned up on the next `NotifyBegin` / `NotifyEnd`.
- **Entry cap & stale handles**: The 8-entry simultaneous cap and stale handle behavior follow the [Settings Multiplier Reference](/docs/features/settings-multipliers#details-lifecycle).

</details>

---

## Trigger Gust Targets and Timing {#trigger-gust}

Class: `UAnimNotify_KawaiiPhysicsTriggerGust` (Display name: `KawaiiPhysics: Trigger Gust`, Track label: `KP: Trigger Gust`)

| Property | Default and Contract |
|---|---|
| `Strength` | `0` |
| `RiseTime` / `HoldTime` / `DecayTime` | All `0` s (total duration = `Rise + Max(Hold, 0) + Decay`) |
| `GustDirection` | Zero vector (`Nodes` inherits direction/settings from authored Procedural Wind; non-zero uses world space) |
| `FilterTags` / `bFilterExactMatch` | Empty / `false` (`Nodes` target filtering) |
| `GustTarget` | `Nodes` (default, displayed as `Kawaii Physics Nodes`) or `SharedPublisher` <VersionBadge variant="experimental">Experimental</VersionBadge> |
| `SharedPublisherTag` | `KawaiiPhysics.Shared.Default` (exact match against Publisher's `Shared Group Tag`; parent tags do not match) <VersionBadge variant="experimental">Experimental</VersionBadge> |

<details>
<summary>Dispatch APIs by target and time progression details</summary>

- **Experimental UI labels**: Sending gusts to a Shared Publisher is Experimental in v1.22. In the editor, `Gust Target` and `Shared Publisher Tag` display with "(Experimental)".
- **Underlying APIs & ignored fields**: `Nodes` calls `StartProceduralWindGustOnComponent`; `SharedPublisher` calls `StartProceduralWindGustOnSharedPublisher` on the owner Actor. In `SharedPublisher` mode, `FilterTags` and `GustDirection` are ignored.
- **Time source & stopping**: Both use `bRealTimeEnvelope = false`, advancing in wind time. Because the Notify discards the stop handle, use the APIs documented in [Gusts and Transient Forces](/docs/features/procedural-wind#transient-forces) when you need early stopping or generic transient external forces.

</details>

## Related Pages

- [Settings Multiplier](/docs/features/settings-multipliers)
- [Kawaii Physics Settings Multiplier (Sequencer)](/docs/features/sequencer)

## Related UE Documentation {#ue-docs}

- [Animation Notifies](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-notifies-in-unreal-engine) — Review Notify tracks, NotifyState intervals, and event firing conditions (UE 5.8).
