---
title: "Settings Multiplier"
description: "Apply temporary multipliers to KawaiiPhysics settings without overwriting the base values."
---

import LegacyReference from '@site/src/components/LegacyReference';

# Settings Multiplier

<FeatureLead id="artist-entry" since="v1.22+" audience="For Artists, TAs & Programmers">
Layer temporary multipliers onto Damping, Stiffness, and other physics settings during landings, actions, or cutscenes—without ever overwriting the character's baseline configuration.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'You want to change sway behavior during a landing or action, but overwriting base settings directly makes saving and restoring original values error-prone',
      solution: 'Layering non-destructive multipliers leaves base settings untouched and automatically restores normal motion when the effect ends',
    },
    {
      problem: 'You want different stiffness per animation or cutscene shot without duplicating AnimNodes or adding AnimGraph branches',
      solution: 'The same multiplier system can be driven from AnimNotify, Sequencer, or Blueprint / C++',
    },
  ]}
/>

## Three Entry Points

| Goal | Recommended Entry Point |
|---|---|
| Adjust sway at specific animation frames or intervals (landings, attacks) | [AnimNotify / NotifyState](/docs/features/animnotify#settings-multiplier-notifies) |
| Keyframe sway changes on a cutscene timeline | [Sequencer Track](/docs/features/sequencer) |
| Start and stop multipliers from gameplay states (underwater, wind zones) | [Transient-Effect Blueprint / C++ API](/docs/api/transient-effects#settings-blueprint) |

## Try It in 5 Steps (AnimNotify Pulse) {#artist-setup}

This example temporarily halves `Stiffness` (`0.5`) at a landing frame so hair flows more softly:

1. Open the Animation Sequence and pick the time where the effect should start.
2. Add `KawaiiPhysics: Settings Multiplier (Pulse)` to the Notify track.
3. In `SettingsScale`, set `Stiffness` to `0.5` (leave the other multipliers at `1`).
4. Set `Duration` to `1.0` s (total time including entry and exit fades; values `<= 0` do not start an effect).
5. Play the animation and compare motion before, during, and after the effect.

Use [NotifyState](/docs/features/animnotify#new-notifies-state) for an action interval, or the [Kawaii Physics Settings Multiplier](/docs/features/sequencer) track to keyframe values in Sequencer.

## Scalable Fields and Boundary Conditions {#details-fields}

Every field in `FKawaiiPhysicsSettingsMultiplier` defaults to **`1.0`** and accepts any value **`>= 0`**. Base settings are never overwritten; multipliers scale the effective values computed per bone.

- Supported fields: `Damping`, `Stiffness`, `WorldDampingLocation`, `WorldDampingRotation`, `Radius`, `LimitAngle`

Pay special attention to the boundary behavior below when using `0` or values below `1`:

| Field | Boundary Conditions & Behavior |
|---|---|
| `WorldDampingLocation` / `WorldDampingRotation` | Effective influence uses `1 - value`, so multipliers below `1` cause movement and rotation to be reflected **more strongly**. |
| `Radius` | A multiplier of `0` effectively disables world collision sweep and push-out. Dummy-bone density still uses the base radius, so values below `1` may leave coverage gaps. |
| `LimitAngle` | A base value of `0` stays unlimited. When the base value is positive, a multiplier of `0` clamps to a tiny positive angle rather than becoming unlimited. When `LimitAngleMode` is `Per Axis`, the multiplier scales both `Min` and `Max` on each axis of `PerAxisLimitAngle`, locking all axes at `0`. |

## Lifetime, Capacity, and Stale Handles {#details-lifecycle}

- **Concurrent cap (max 8 entries)**: Timed and externally driven entries share a maximum of **8 entries** per node. Adding beyond the cap evicts the oldest entry.
- **Cleared on reinitialization / recompile**: Node reinitialization or Blueprint recompilation discards all active multipliers. Calling Stop on a stale handle is safely ignored.
- **Checking handle liveness**: `IsTransientHandleSet` only checks whether a handle holds an ID—it does not report whether the effect is still alive.
- **Time progression**: Timed entries advance in the node's physics time (animation `DeltaTime` × the node's [TimeScale](/docs/parameters/physics#timescale)). Pauses due to URO/LOD or a `TimeScale` below `1` extend real-time duration accordingly.

## Blueprint and C++ Control {#programmer-details}

Starting, updating, and stopping multipliers from Blueprint or C++ requires component targeting and stop-handle management. See the [Transient-Effect API](/docs/api/transient-effects#settings-blueprint) for the full function list, threading contracts, and capacity behavior.

## Related UE Documentation {#ue-docs}

- [Animation Notifies](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-notifies-in-unreal-engine) — Review Notify placement and trigger conditions for the Pulse workflow (UE 5.8).

<LegacyReference redirect targets={{"result": "/en/docs/features/settings-multipliers#artist-setup", "tuning": "/en/docs/features/settings-multipliers#artist-setup", "common-pitfalls": "/en/docs/features/settings-multipliers#artist-setup", "details-result-details": "/en/docs/features/settings-multipliers#artist-setup", "prerequisites": "/en/docs/features/settings-multipliers#artist-setup"}} to="/en/docs/features/settings-multipliers#artist-setup" label="Usage" />
