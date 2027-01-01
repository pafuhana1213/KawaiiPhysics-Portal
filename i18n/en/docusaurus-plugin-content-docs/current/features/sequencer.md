---
title: "Kawaii Physics Settings Multiplier"
description: "Keyframe KawaiiPhysics settings multipliers and their weight in Sequencer."
---

import LegacyReference from '@site/src/components/LegacyReference';

# Kawaii Physics Settings Multiplier

<FeatureLead id="when-to-use" since="v1.22+" audience="For Cinematics & Animators" sample="06_Runtime (Exhibit 6.6)">
Keyframe Damping, Stiffness, and other settings multipliers alongside their applied Weight directly on a Sequencer timeline—while leaving the character's baseline physics untouched.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'You want settled hair during a dialogue shot and livelier sway in the next action cut, but editing base settings directly risks forgetting to restore them',
      solution: 'Keyframe multipliers on a dedicated Sequencer track and let the character automatically return to baseline when the section ends',
    },
    {
      problem: 'You want to adjust stiffness across every character or a specific body part across an entire cutscene',
      solution: 'Alongside per-binding tracks, the (All) track applies multipliers across the playback world filtered by Filter Tags',
    },
  ]}
/>

![Sequencer track showing Kawaii Physics Settings Multiplier under SkeletalMeshComponent0 with keyframed Damping and Stiffness channels alongside WorldDampingLocation, WorldDampingRotation, Radius, LimitAngle, and Weight](/img/editor/sequencer-settings-multiplier-track-ja.webp)

*Official sample Exhibit 6.6 (`LS_06_06_SettingsMultiplier`, Japanese editor UI). Keyframe all six scale channels and `Weight` directly in Sequencer.*

## Add a Track in 5 Steps {#setup}

This example sets `Stiffness` to `0.5` for a specific shot interval:

1. Open the Level Sequence with the target character bound.
2. Add the `Kawaii Physics Settings Multiplier` track to that binding.
3. Resize the new section (default length: 1 second) to match the desired shot range.
4. Set `Stiffness` to `0.5` (leave the other scales at `1`) and `Weight` to `1`.
5. Play the sequence and compare the motion before, during, and after the section.

## Quick-Start Presets (Stiff, Loose, Freeze) {#presets}

Right-click a section and choose **`Apply Preset`** to start from one of three built-in presets.

### Preset Values and Mutation Scope {#details-presets}

| Preset | Damping | Stiffness | Other 4 Fields | Typical Use |
|---|---:|---:|---:|---|
| **Stiff** | `1.5` | `2.0` | `1.0` | Subtle, restrained sway |
| **Loose** | `0.7` | `0.5` | `1.0` | Softer, wider motion |
| **Freeze** | `10.0` | `10.0` | `1.0` | Nearly motionless (not a simulation stop API) |

:::note Behavior of Apply Preset and Reset
Running `Apply Preset` or `Reset Scale to 1.0` **removes every key in all six Scale channels**. `Weight`, `Filter Tags`, and `BlendOutTimeOnEnd` remain unchanged.
:::

## Tracks and Targets {#details-targets}

Provided by the `KawaiiPhysicsSequencer` module (`UMovieSceneKawaiiPhysicsSettingsMultiplierTrack` / `Section`) in two track variants:

| Track | Targets and Conditions |
|---|---|
| `Kawaii Physics Settings Multiplier` | A bound `SkeletalMeshComponent`, or `SkeletalMeshComponent`s owned by a bound Actor (child actors are not included) |
| `Kawaii Physics Settings Multiplier (All)` | Scans the active Game / PIE / Editor playback world (**`Filter Tags` is required**; an empty filter disables the track) |

:::note (All) Track Target Cache
The `(All)` track reuses its target-scan cache for **0.5 seconds**, so newly spawned or destroyed Actors may not be reflected immediately.
:::

## Channels and Constraints {#details-channels}

You can keyframe six scale channels (`Damping`, `Stiffness`, `WorldDampingLocation`, `WorldDampingRotation`, `Radius`, `LimitAngle`) plus `Weight`.

- This track does not directly modify node `Alpha` or `TimeScale`.
- Boundary conditions for fields such as `Radius` and `LimitAngle` follow [Settings Multiplier: Scalable Fields and Boundary Conditions](/docs/features/settings-multipliers#details-fields).

## Ending and Restoration {#details-lifecycle}

- Scrubbing outside the section, stopping the sequence, or deleting the section releases the effect.
- `BlendOutTimeOnEnd` controls how the effect fades back to baseline at section end.
- Section completion mode is fixed to **Restore State** (cannot be switched to Keep State).
- Time-based multiplier evaluation does not guarantee deterministic physics rewind or exact reproducibility.

## Reading Section Labels {#details-programmer-details}

<details>
<summary>Timeline Section Badges ((N nodes) / (no match) / [Filter Tags required])</summary>

Each section bar displays a summary of active scales and tags. When live runtime registry data is available, target status is appended:

- **`(N nodes)`**: Number of nodes with queued requests (does not guarantee physics evaluation completed on that frame).
- **`(no match)`**: No nodes matched the current binding or filter.
- **`[Filter Tags required]`**: Shown on an `(All)` track when `Filter Tags` is empty.

</details>

## Related Pages

- [Settings Multiplier](/docs/features/settings-multipliers)
- [Animation Notifies](/docs/features/animnotify#settings-multiplier-notifies)

## Related UE Documentation {#ue-docs}

- [Sequencer Editor](https://dev.epicgames.com/documentation/en-us/unreal-engine/sequencer-cinematic-editor-unreal-engine) — Review Level Sequence and timeline basics; custom multiplier track specifics are documented on this page (UE 5.8).

<LegacyReference redirect targets={{"artist-entry": "/en/docs/features/sequencer#setup", "tuning": "/en/docs/features/sequencer#setup", "common-pitfalls": "/en/docs/features/sequencer#setup"}} to="/en/docs/features/sequencer#setup" label="Usage" />

<span id="prerequisites" hidden />
<span id="result" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"prerequisites": "/en/docs/features/sequencer#details-targets", "result": "/en/docs/features/sequencer#details-lifecycle"}} to="/en/docs/features/sequencer#details-targets" label="Related specifications and usage" />
