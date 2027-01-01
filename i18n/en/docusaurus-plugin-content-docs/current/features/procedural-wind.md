---
title: "Procedural Wind"
description: "Shape wind motion with periodic waves, root-to-tip ripples, short gusts, and reusable wind presets."
---

import LegacyReference from '@site/src/components/LegacyReference';

# Procedural Wind

<FeatureLead id="when-to-use" since="v1.22+" audience="For Artists & TAs" sample="04_Forces (Exhibit 4.11) / 06_Runtime (Exhibit 6.4)">
Combine steady wind with periodic swells, root-to-tip wave ripples, organic randomness, and short gusts directly on the node—no level wind actor required.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'A constant directional breeze makes hair and cloth drift monotonously',
      solution: 'Layer Constant, Sway, Ripple, and Random components to dial in organic swells and traveling waves toward the tips',
    },
    {
      problem: 'Triggering a burst of wind on landing or during a special move is messy if you have to edit and restore base wind values',
      solution: 'Overlay short gusts with Rise, Hold, and Decay envelopes via Trigger Gust Notify or Blueprint/C++ APIs',
    },
    {
      problem: 'Re-creating the same wind feel across outfits or scenes by re-entering numbers is slow and inconsistent',
      solution: 'Save tuned settings to a Wind Preset Data Asset and compare or apply them with one click in Wind Scope',
    },
  ]}
/>

<DocVideo
  src="/video/sample/procedural-wind-components.mp4"
  poster="/video/sample/procedural-wind-components.jpg"
  alt="Three chains showing ConstantForce, SwayForce, and RippleForce"
  caption="Official sample exhibit 4.11: left to right—ConstantForce (steady wind), SwayForce (whole-chain sway), and RippleForce (wave propagating toward the tip)."
/>

## Get Started in 4 Steps {#basic-setup}

Start with steady wind to verify direction and strength, then layer in only the motion components your scene needs.

1. Add an entry to `External Forces` on the KawaiiPhysics node.
2. Set the entry's type to **`Procedural Wind`**.
3. Raise `Constant Force` slightly above `0`.
4. Play the level and observe the drift.

### Display Modes (Simple / Advanced) {#details-more-wind-settings}

`Parameter Mode` switches between `Simple` (primary settings) and `Advanced` (all settings). Parameters hidden in `Simple` mode still participate in the calculation. To tune while watching the live waveform, open [Wind Scope](/docs/features/wind-scope).

## Wind Tuning Guide {#tuning}

| Change You Want | First Settings to Tune |
|---|---|
| Direction or baseline strength | `Wind Direction`, `Constant Force` |
| Periodic strengthening and weakening | `Sway Force` and `Sway Period` (Advanced mode) |
| Wave traveling from roots toward tips | `Ripple Force`, `Ripple Tip Phase Delay` |
| Break up overly regular motion | `Random Force`, direction noise |

### Wind Components & Composition Formula {#details-wind-components}

| Component | Purpose |
|---|---|
| `Constant` | Baseline wind with constant strength |
| `Sway` | Wave moving all bones in the same phase |
| `Ripple` | Wave traveling from root to tip |
| `Strength Cycle` | Periodic multiplier applied across Constant, Sway, and Ripple |
| `Random` | Smooth noise that varies wind strength |
| `Gust` | Short wind burst layered from a Notify or API |

```text
Total = (Constant + Sway + Ripple) * StrengthCycle + Random + Gust
```

<details>
<summary>Notes on Ripple phase delay and direction noise</summary>

- `Ripple Tip Phase Delay` controls the phase lag at the tip. At `0`, there is no propagation along the chain; negative values reverse propagation from tip to root.
- `Wind Direction Noise Angle` and `Wind Direction Noise Period` add variation to the wind direction itself, not just its magnitude.

</details>

## Layering Short Gusts (Gust / Transient External Force) {#transient-forces}

Use **Gust** when you want a burst of wind timed to an animation beat or gameplay event without modifying your base wind parameters.

1. Open the Animation Sequence and scrub to where the gust should begin.
2. Add **`KawaiiPhysics: Trigger Gust`** to a Notify track.
3. Raise `Strength` and set a positive total duration—for example, `RiseTime = 0.2` s, `HoldTime = 0.1` s, and `DecayTime = 0.5` s (all three default to `0`).
4. Play the animation to verify the burst and fade-out.

<DocFigure
  src="/img/generated/artist-gust-envelope-en.svg"
  alt="Gust rise, hold, decay, and total duration"
  caption="Gust envelope schematic. Total duration equals RiseTime + HoldTime + DecayTime."
  maxWidth={420}
/>

<DocVideo
  src="/video/sample/procedural-wind-gust.mp4"
  poster="/video/sample/procedural-wind-gust.jpg"
  alt="A hanging chain is blown to the right by a gust every 3 seconds and returns to rest as it decays"
  caption="Official sample exhibit 6.4: StartProceduralWindGustOnComponent fires a +Y gust every 3 seconds (baseline wind is 0)."
/>

<details>
<summary>Blueprint / C++ gust control, evaluation rules, and limits</summary>

- To trigger or cancel gusts early from Blueprint or C++, use handle-returning APIs such as `StartProceduralWindGustOnComponent`.
- Gust progression depends on animation evaluation and follows the node's [TimeScale](/docs/parameters/physics#timescale). Watch for LOD or URO conditions that pause evaluation.
- For transient external force lifetimes, the 8-entry cap, and unsupported reference types, see the [transient-force reference](/docs/api/transient-effects#wind-programmer-details).

</details>

## Wind Presets (Wind Preset Data Asset) {#wind-presets}

Save and reuse tuned wind setups across outfits and scenes (this is separate from whole-node [UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets)).

1. Select the target Kawaii Physics node and open **`Wind Scope`** from Details.
2. Select the target Procedural Wind under `Force`, then open the `Presets` menu.
3. Pick a preset such as `Breeze` (the node's existing `Wind Direction` is preserved).

<details>
<summary>Saving custom presets and editor vs. runtime application scope</summary>

- **Saving custom presets**: Assign a `Wind Preset Data Asset` (internal name `WindScopePresetDataAsset`) under `Project Settings > Plugins > Kawaii Physics > Wind Scope`, then use `Save as Preset > Add New Preset` in Wind Scope (saving is unavailable when only built-in presets exist).
- **Editor vs. runtime API difference**: Applying a preset from Wind Scope writes the 11 stored fields to the AnimBP node and also sets `Enabled = true` and `TimeScale = 1`. Runtime APIs preserve those two fields.
- See [Wind Scope](/docs/features/wind-scope#details-presets) for saving/overwriting workflows, and [wind preset APIs](/docs/api/transient-effects#wind-wind-preset-and-dynamic-parameter-details) for the 11 stored fields and runtime rules.

</details>

## Sharing Wind Across Meshes (Local, Shared, Auto) {#details-shared-wind}

<VersionBadge variant="experimental">Experimental (v1.22)</VersionBadge>

Set `Wind Source` to `Shared` or `Auto` to receive common wind from a [Kawaii Physics Shared Publisher](/docs/features/shared-publisher) in the same Actor family.

:::warning Experimental Feature
Shared Publisher is an experimental feature in v1.22 and its settings or behavior may change in future versions. In the editor, `Wind Source` and `Shared Wind Tag` carry "(Experimental)".
:::

- **`Shared Wind Tag`**: Matched **exactly** against the publisher's `Shared Group Tag` (parent tags do not match—for instance, `KawaiiPhysics.Shared` does not match `KawaiiPhysics.Shared.Default`).
- **`Shared`**: Uses the publisher's wind parameters (while the publisher is absent, continues advancing locally).
- **`Auto`**: Uses `Shared` while a publisher exists, otherwise falls back to `Local`.

<details>
<summary>Shared override rules, Time Scale, and Seed behavior</summary>

- Even while shared, `Phase Offset`, `Seed`, enabled state, bone filters, and force space remain configured per node.
- While shared, the wind phase clock advances with the publisher's `Time Scale`. The node's own Procedural Wind `Time Scale` applies only during local operation.
- While the publisher's `Enabled` or its `Shared Wind` `Enabled` is off, shared wind output is `0`.
- `Seed` is shared by Random strength and direction noise. Matching values reproduce those fluctuations, though edits during PIE take effect on the next play session (bit-exact determinism across all environments is not guaranteed).
- For programmatic control, see [Shared Publisher runtime control](/docs/api/transient-effects#publisher-runtime-control).

</details>

## Related UE documentation {#ue-docs}

- [Animation Notifies](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-notifies-in-unreal-engine) — Adding to Notify tracks, NotifyState ranges, and trigger conditions (UE 5.8).
- [Data Assets](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — How Data Assets work and creating asset instances (UE 5.8).

<span id="shared-wind" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"shared-wind": "/en/docs/features/procedural-wind#details-shared-wind"}} to="/en/docs/features/procedural-wind#details-shared-wind" label="Related specifications and usage" />
