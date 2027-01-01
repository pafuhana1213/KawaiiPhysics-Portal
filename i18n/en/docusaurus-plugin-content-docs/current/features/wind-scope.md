---
title: "Wind Scope"
description: "An artist's guide to inspecting Procedural Wind waveforms, tuning strength and periods, and saving presets."
---

import LegacyReference from '@site/src/components/LegacyReference';

# Wind Scope

<FeatureLead id="use-the-waveform-to-understand-the-numbers" since="v1.22+" audience="For Artists & TAs" sample="04_Forces (Exhibit 4.11)">
Inspect Procedural Wind components and their combined output as a real-time waveform to tune strength and periods, compare presets, and fire test gusts.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Tweaking numbers and replaying repeatedly makes it hard to tell which wind component is causing choppy strength changes',
      solution: 'Plot Constant, Sway, Ripple, Random, Gust, and Total together to separate strength from period visually',
    },
    {
      problem: 'Comparing wind presets requires applying them one by one and re-running playback each time',
      solution: 'Hover over any entry in the Presets list to overlay its comparison Total waveform immediately',
    },
    {
      problem: 'You want to test gusts or live edits during PIE without dirtying your authored wind setup',
      solution: 'Live mode reflects edits immediately, and Test Gust fires one-shot bursts without modifying base wind values',
    },
  ]}
/>

## Opening & Basic Controls {#open}

1. Select the target Kawaii Physics node in the Animation Blueprint.
2. Click the **`Wind Scope`** button at the top of the **Force > External Forces** category in Details (or open via the node context menu: `Wind Scope (Force [n])`).
3. Choose the Procedural Wind entry to inspect in `Force`.
4. Adjust `Window` to show several full cycles, and click `Pause` whenever you want to freeze the graph.

## Reading the Waveform (Preview & Live) {#preview-live}

Higher peaks mean stronger wind; wider spacing between peaks means slower strength changes.

<DocFigure
  src="/img/generated/artist-presets-wind-wave-en.svg"
  alt="Illustrative graph comparing wind periods of two and four seconds with Constant 2 and Sway 1"
  caption="Comparing 2-second and 4-second periods at identical strength (Constant=2, Sway=1, Strength Cycle=1)."
  maxWidth={420}
/>

### Preview vs. Live & Sampling Scope {#details-read-the-waveform-in-detail}

| Mode | Data Shown |
|---|---|
| `Preview` | Computed from copied editor settings whenever no live target is available |
| `Live` | Sampled from the running node, including applied dynamic updates |

Available curves are `Constant`, `Sway`, `Ripple`, `Strength Cycle`, `Random`, `Gust`, and `Total`. Hovering over an entry in the Presets menu overlays its comparison `Total` waveform.

<details>
<summary>Sampling location and paused-waveform notes</summary>

- Both Preview and Live plot **values sampled at the root (`LengthRate = 0`)**. They do not display tip phase delay, per-bone force projection, or post-collision bone positions.
- If a live target exists but no new samples arrive on a tick, the last plotted display is retained—so a frozen curve does not by itself mean the view switched to Preview or that wind is `0`.

</details>

### Behavior with Shared Wind (Shared Publisher) {#details-further-details}

Wind Scope also supports a Shared Publisher's `Shared Wind`. Opening Wind Scope from a shared-wind consumer may automatically redirect to its publisher.

- Check the target and tag in the banner, and use **`Show local wind`** or **`Open publisher`** to distinguish local values from the shared source.
- While redirected, editing shared parameters, applying presets, and Paste are restricted—open the publisher node to make edits.

## Editing, Copy/Paste, and Test Gusts {#details-edit-and-test}

Editing values in Wind Scope updates the editor node (Undo-aware, marking the AnimBP dirty) and pushes real-time updates to any resolved Live target.

| Action | Effect |
|---|---|
| `Copy` | Copies the current Procedural Wind settings to the clipboard |
| `Paste` | Applies compatible clipboard data to the node (and requests a live update if active) |
| `Test Gust` | Sends a one-shot gust (`Strength` / `Rise` / `Decay`) to the Live target without altering authored wind settings |

Running `Test Gust` with no Live target reports a skip. On shared wind, gusts route through the publisher (for gameplay trigger handles, see [transient forces](/docs/features/procedural-wind#transient-forces)).

## Applying & Saving Presets {#details-presets}

Built-in presets include **`Breeze`**, **`Strong`**, and **`Storm`**. To save custom wind setups, assign a **Wind Preset Data Asset** (internal name `WindScopePresetDataAsset`) under `Project Settings > Plugins > Kawaii Physics`.

| Action | Result |
|---|---|
| `Save as Preset > Add New Preset` | Appends current settings as `Custom n` (without a `PresetTag`) |
| `Save as Preset > Overwrite` | Replaces the selected entry while keeping its saved name and tag |
| `Reload` | Reloads entries from the assigned Data Asset |

<details>
<summary>Preset application scope and saving caveats</summary>

- **Editor vs. runtime API difference**: Applying from the `Presets` menu sets the 11 `ToDynamicParams()` fields plus `Enabled = true` and `TimeScale = 1` (runtime `ApplyProceduralWindPreset` preserves those two fields).
- **Data Asset saving & tags**: Without an assigned storage asset, saving is disabled and the menu links to Project Settings. Saving marks the Data Asset dirty. Assign a valid `PresetTag` before referencing a new preset from gameplay APIs.
- If the preset list changes externally while you work, click `Reload` before overwriting an entry. Wind presets do not replace whole-node physics settings or bone assignments; see [Wind Presets](/docs/features/procedural-wind#wind-presets) for details.

</details>

## Related UE documentation {#ue-docs}

- [Data Assets](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — How Data Assets work and creating asset instances (UE 5.8).

<span id="details-before-opening" hidden />
<span id="edit-and-test" hidden />
<span id="if-something-does-not-work" hidden />
<span id="details-if-something-does-not-work" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"details-before-opening": "/en/docs/features/wind-scope#details-further-details", "edit-and-test": "/en/docs/features/wind-scope#details-edit-and-test", "if-something-does-not-work": "/en/docs/features/wind-scope#details-further-details", "details-if-something-does-not-work": "/en/docs/features/wind-scope#details-further-details"}} to="/en/docs/features/wind-scope#details-further-details" label="Related specifications and usage" />
