---
sidebar_position: 8
title: "AnimNotify"
description: "Drive external forces, Alpha, settings multipliers, and gusts directly from animation timelines using AnimNotify and AnimNotifyState."
---

import LegacyReference from '@site/src/components/LegacyReference';

# AnimNotify

<FeatureLead since="v1.17+ (expanded in v1.22)" audience="For Artists & Animators" sample="04_ExternalForces (Exhibit 4.5)">
Place Notifies directly on an Animation Sequence timeline to control external forces, physics blend strength (Alpha), settings multipliers, and wind gusts in sync with specific frames or intervals.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'You want a sudden burst of impact or wind on hair and clothing at the exact moment of a jump landing or attack hit',
      solution: 'Drop a single Notify on the target frame of the timeline to trigger an instantaneous external force or gust',
    },
    {
      problem: 'You want to soften physics or stiffen clothing during a specific motion to prevent clipping or instability',
      solution: 'Use a NotifyState interval to smoothly vary Alpha or Damping / Stiffness multipliers from start to end',
    },
    {
      problem: 'Every time an animation is retimed, Blueprint event triggers have to be manually realigned',
      solution: 'Authoring control directly on the animation asset keeps physics cues automatically aligned with motion edits',
    },
  ]}
/>

<DocVideo
  src="/video/sample/animnotify-external-force.mp4"
  poster="/video/sample/animnotify-external-force.jpg"
  alt="Two idle characters whose twin-tails are pushed sideways by external forces: the AnimNotify character snaps up briefly and settles back, while the AnimNotifyState character holds the blown pose throughout the interval"
  caption="Official sample Exhibit 4.5: On the left (AnimNotify), a ×300 force fires for a single instant at 0.5 s and quickly settles; on the right (AnimNotifyState), a ×30 force stays active from 0.5 s to 1.7 s."
/>

## Quick Reference: Which Notify to Choose

**AnimNotify** fires on a single frame (instant / pulse), while **AnimNotifyState** stays active across a start-to-end interval.

| Goal | Notify / NotifyState | Type | Version |
|---|---|---|---|
| Apply an instant external force (impact, blast) | `KawaiiPhysics: Add ExternalForce (Pulse)` (`UAnimNotify_KawaiiPhysicsAddExternalForce`) | Notify | v1.17+ |
| Apply a continuous external force over an interval | `UAnimNotifyState_KawaiiPhysicsAddExternalForce` | NotifyState | v1.17+ |
| Override physics influence (`Alpha`) over an interval | `UAnimNotifyState_KawaiiPhysicsSetAlpha` | NotifyState | v1.20+ |
| Scale stiffness, damping, etc. for a set duration after trigger | `KawaiiPhysics: Settings Multiplier (Pulse)` | Notify | v1.22+ |
| Apply settings multipliers across a motion interval | `KawaiiPhysics: Settings Multiplier` | NotifyState | v1.22+ |
| Trigger a Procedural Wind gust synced to the animation | `KawaiiPhysics: Trigger Gust` | Notify | v1.22+ |

[View C++ Source (GitHub)](https://github.com/pafuhana1213/KawaiiPhysics/tree/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNotifies)

---

## Adding External Forces (Add External Force)

Use **Notify (instant)** for jump landings or attack recoil, and **NotifyState (interval)** for flowing hair during a dash or a sustained skill aura. NotifyState automatically adds the forces on begin and removes them on end.

### Setup Steps

1. Open the Animation Sequence.
2. Right-click the Notify track and select **Add Notify** (or **Add Notify State**) → **KawaiiPhysics Add External Force**.
3. For a NotifyState, drag the bar handles to adjust the active interval.
4. Add external force presets to `AdditionalExternalForces` and configure `FilterTags` if needed.

![AnimNotifyState External Force](/img/features/animnotify-externalforce.webp)

*Example of applying external force with AnimNotifyState.*

<details>
<summary>Parameters (Add External Force: shared by Notify and NotifyState)</summary>

| Parameter | Type | Category | Description |
|---|---|---|---|
| `AdditionalExternalForces` | `TArray<FInstancedStruct>` | ExternalForce | Array of external force presets to add |
| `FilterTags` | `FGameplayTagContainer` | ExternalForce | GameplayTags used to filter target nodes |
| `bFilterExactMatch` | `bool` | ExternalForce | Whether to match tags only on exact match |

</details>

---

## Adjusting Physics Strength (Set Alpha)

`UAnimNotifyState_KawaiiPhysicsSetAlpha` overrides the **Alpha (`0.0` = physics OFF / `1.0` = physics ON)** of KawaiiPhysics nodes during the interval. Use it to tone down physics during specific motions or preserve posed silhouettes in cutscenes.

### Two Source Modes

- **`Curve` (default)**: Smoothly blends Alpha using an animation float curve (e.g. `KawaiiPhysicsAlpha`).
- **`Constant`**: Holds a fixed `ConstantAlpha` value (`0.0`–`1.0`) for the entire interval.

#### Controlling Alpha with a Curve

1. Add a float curve to the Animation Sequence and name it (e.g. `KawaiiPhysicsAlpha`).
2. Key values between `0.0` and `1.0` (e.g. start `1.0` → middle `0.0` → end `1.0`).
3. Set the NotifyState's `Source` to `Curve` and `CurveName` to the matching curve name.

:::warning Warning When CurveName Is Empty
If `Source = Curve` is selected while `CurveName` is left empty (`None`), editor asset validation (on save or load) logs the warning `AnimNotifyState(KawaiiPhysics_SetAlpha) CurveName is empty` in the Message Log. If `CurveName` is set but the animation does not contain a curve with that name, no warning is logged and `DefaultAlphaIfNoCurve` (default `1.0`) is used as a fallback.
:::

<details>
<summary>Parameters (AnimNotifyState_KawaiiPhysicsSetAlpha)</summary>

| Parameter | Type | Category | Default | Description |
|---|---|---|---|---|
| `Source` | `EKawaiiPhysicsSetAlphaSource` | Alpha | `Curve` | Source of the Alpha value (`Curve` / `Constant`) |
| `CurveName` | `FName` | Alpha | - | Float curve name referenced when `Source = Curve` |
| `DefaultAlphaIfNoCurve` | `float` | Alpha | `1.0` | Fallback value when the curve cannot be read (`0.0`–`1.0`) |
| `ConstantAlpha` | `float` | Alpha | `1.0` | Fixed value used when `Source = Constant` (`0.0`–`1.0`) |
| `FilterTags` | `FGameplayTagContainer` | Filter | - | GameplayTags used to filter target nodes |
| `bFilterExactMatch` | `bool` | Filter | `false` | Whether to match tags only on exact match |

</details>

---

## Settings Multiplier / Trigger Gust (v1.22+) {#settings-multiplier-notifies}

<VersionBadge>v1.22+</VersionBadge>

### When to Use {#new-notifies-when-to-use}

Without modifying your base physics setup, you can author animation-driven moments—such as softening hair on landing, stiffening clothing during an attack, or firing a gust on a sword swing—directly on the timeline.

### Choosing a Notify {#new-notifies-choose}

| Goal | Notify Type |
|---|---|
| Change sway behavior for a fixed duration after an event | `KawaiiPhysics: Settings Multiplier (Pulse)` |
| Apply multipliers across an action interval | NotifyState `KawaiiPhysics: Settings Multiplier` |
| Trigger a wind gust synced to the animation | `KawaiiPhysics: Trigger Gust` |

### Quick Setup: Settings Multiplier (Pulse) {#new-notifies-artist-setup}

This example halves `Stiffness` temporarily at a landing frame:

1. Open the Animation Sequence and scrub to the frame where the effect should begin.
2. Add `KawaiiPhysics: Settings Multiplier (Pulse)` to the Notify track.
3. In `SettingsScale`, set `Stiffness` to `0.5` (leave the other multipliers at `1`).
4. Set `Duration` to the total active time (including fades).
5. Play the animation and compare the motion before and after the Notify.

### Settings Multiplier (Pulse) Details {#new-notifies-pulse}

- `Duration` is the total time including fade-in and fade-out (values `<= 0` do nothing).
- Pulse does not retain a stop handle. If you need to cancel the effect early, use the NotifyState or the [transient-effect runtime API](/docs/api/transient-effects#settings-blueprint).

### Settings Multiplier NotifyState Details {#new-notifies-state}

Applies `SettingsScale` over the NotifyState interval using one of two weight modes: `Envelope` or `Curve`.

- **`Curve` mode**: Reads the animation curve named by `CurveName` as the weight. Use this mode when the weight must stay **accurately synced under PlayRate changes, reverse playback, or timeline scrubbing**. (Missing curves default to weight `1`, so double-check the curve name.)
- **`Envelope` mode**: Accumulates NotifyTick `FrameDeltaTime`, so elapsed time can drift from the interval when PlayRate changes, playback reverses, or the timeline is scrubbed.
- **Interruption and end release**: When a Montage is interrupted or Curve mode ends, the current weight fades back to baseline over `BlendOutTime`.

### Trigger Gust {#new-notifies-trigger-gust}

Before using this Notify, add an enabled [Procedural Wind](/docs/features/procedural-wind) to the target node's `External Forces`.

1. Add `KawaiiPhysics: Trigger Gust` to the Notify track.
2. Set `Strength` (defaults to `0`, so set a value greater than `0`), `RiseTime`, `HoldTime`, and `DecayTime`.
3. Leave `Gust Direction` at zero to inherit the wind direction already configured on the node.

#### Sending a Gust to Multiple Meshes (Shared Publisher)

<VersionBadge variant="experimental">Experimental (v1.22)</VersionBadge>

- To target nodes on the same mesh, set `Gust Target` to **`Kawaii Physics Nodes`**.
- To trigger hair and clothing meshes together, set up a [Kawaii Physics Shared Publisher](/docs/features/shared-publisher), set `Gust Target` to **`Shared Publisher`**, and set `Shared Publisher Tag` to an **exact match** of the publisher's `Shared Group Tag` (parent tags do not match; in `Shared Publisher` mode, `Filter Tags` and `Gust Direction` are unused).

:::warning Experimental Feature
Shared Publisher is an experimental feature in v1.22, and its settings or behavior may change in future releases. In the editor, `Gust Target` and `Shared Publisher Tag` carry `(Experimental)` in their display names.
:::

For complete property definitions and playback contracts, see the [Animation Notifies Reference](/docs/api/animation-notifies).

<span id="new-notifies-check" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"new-notifies-check": "/en/docs/features/animnotify#new-notifies-trigger-gust"}} to="/en/docs/features/animnotify#new-notifies-trigger-gust" label="Related specifications and usage" />

---

## GameplayTag Filtering

External-force, Alpha, and Settings Multiplier Notifies all support `GameplayTag` filtering so you can target specific body parts or chains. (Only Trigger Gust in `Shared Publisher` mode uses `Shared Publisher Tag` instead.)

### Setup Steps

1. Assign `KawaiiPhysicsTag` on each KawaiiPhysics node in the AnimGraph (e.g. `KawaiiPhysics.Hair.Front`).
2. Add the target tag(s) to the Notify's `FilterTags`.
3. Choose the matching rule with `bFilterExactMatch`.

| `bFilterExactMatch` | Matched Nodes | Example when specifying `KawaiiPhysics.Hair` |
|---|---|---|
| `false` (default) | The specified tag and all descendant tags | Matches `Hair`, `Hair.Front`, and `Hair.Back` |
| `true` | Exact tag match only | Matches `Hair` only (`Hair.Front` is excluded) |

<details>
<summary>Practical Tips (Preventing Pops & Visual Debugging)</summary>

- **Avoid abrupt transitions**: Align NotifyState start and end points with natural motion beats, and use curves or `BlendOutTime` on Alpha and Multiplier Notifies to prevent sudden snaps.
- **Limit simultaneous triggers**: Avoid stacking many heavy external-force Notifies on the same frame.
- **Verify in the preview viewport**: Enable `bDrawDebug = true` on external-force presets to visualize force vectors directly in the Animation Editor.

</details>

## Related Pages

- [Settings Multiplier](/docs/features/settings-multipliers) — Field boundary conditions and lifetime rules
- [External Force Presets](/docs/features/external-force-presets) — Force preset types and tuning
- [External Forces Parameters](/docs/parameters/external-forces) — AnimNode external-force parameters
- [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library) — Blueprint / C++ runtime control

<LegacyReference targets={{"programmer-details": "/en/docs/api/animation-notifies#programmer-details"}} to="/en/docs/api/animation-notifies" label="Read the detailed Notify reference" />

<LegacyReference targets={{"new-notifies-references": "/en/docs/features/animnotify#ue-docs"}} to="/en/docs/features/animnotify#ue-docs" label="Read Related Documentation" />

## Related UE Documentation {#ue-docs}

- [Animation Notifies](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-notifies-in-unreal-engine) — Review Notify tracks, NotifyState intervals, and trigger conditions (UE 5.8).

<LegacyReference redirect targets={{"new-notifies-result": "/en/docs/features/animnotify#new-notifies-artist-setup", "new-notifies-tuning": "/en/docs/features/animnotify#new-notifies-artist-setup", "new-notifies-common-pitfalls": "/en/docs/features/animnotify#new-notifies-artist-setup", "new-notifies-prerequisites": "/en/docs/features/animnotify#new-notifies-artist-setup"}} to="/en/docs/features/animnotify#new-notifies-artist-setup" label="Usage" />
