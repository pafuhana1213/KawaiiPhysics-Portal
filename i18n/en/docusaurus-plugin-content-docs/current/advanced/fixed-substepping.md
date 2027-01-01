---
sidebar_position: 5
title: "Fixed Substepping"
description: "Step the entire simulation at a fixed timestep so sway looks consistent across 30 fps, 60 fps, and variable frame rates."
---

# Fixed Substepping

<FeatureLead since="v1.21+ (ON by default)" audience="For All Users & Programmers">
Steps the entire simulation in fixed-timestep increments (`FixedDt = 1 / TargetFramerate`) as many times as needed per frame, delivering consistent sway regardless of frame rate.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Hair and clothing tuned at 60 fps in the editor sag differently or settle at a different speed at 30 fps or in heavy scenes',
      solution: 'Running the full solver—including gravity, collisions, and constraints—at a fixed timestep keeps motion consistent across frame rates',
    },
    {
      problem: 'You worry that low frame rates or brief hitches will spawn too many substeps and cause a performance spiral',
      solution: 'Max Substeps (default 4) caps work per frame and discards excess time to prevent a spiral of death',
    },
  ]}
/>

![Fixed Substepping concept](/img/generated/fixed-substepping-concept.svg)

*Real frame time is divided into fixed-timestep (`FixedDt`) substeps. Both 60 fps and 30 fps reach the same total simulated time, keeping sway consistent (diagram labels in Japanese).*

## Configuring in Project Settings

Configure this project-wide under **Project Settings > Plugins > Kawaii Physics** in the **Simulation** section (see also [Project Settings](/docs/advanced/project-settings)).

![Project Settings Plugins - Kawaii Physics page showing Simulation section with Use Fixed Substepping enabled and Max Substeps set to 4](/img/editor/project-settings-simulation-ja.webp)

*Simulation section under Project Settings > Plugins > Kawaii Physics showing default values (Japanese editor UI).*

### Use Fixed Substepping

<ParamMeta type="bool" defaultValue="true" category="Simulation" since="v1.21+" />

Runs the entire simulation in fixed-timestep substeps to eliminate frame-rate-dependent behavior.

### Max Substeps

<ParamMeta type="int32" defaultValue="4" range="1–16" category="Simulation" since="v1.21+" />

Maximum number of substeps executed per frame. Caps CPU work during low frame rates or hitches by discarding any leftover time beyond this limit.

---

## How It Works & Caveats

Actual frame `DeltaTime` is added to an accumulator, and the solver steps as many times as needed in increments of `FixedDt` (computed as `1 / TargetFramerate` from each node's **`Target Framerate`**, default `60`).

- **At low fps**: More substeps run per frame, increasing **CPU cost** (up to `Max Substeps`×). Avoid raising `Target Framerate` higher than needed—`60` is appropriate for most projects.
- **At high fps (`DeltaTime < FixedDt`)**: Some frames execute zero substeps and hold the previous state, carrying the remaining time forward to the next frame.

<details>
<summary>Under the Hood (Pose Interpolation & Worker-Thread Wind Caching)</summary>

```text
Accumulate real frame time (DeltaTime)
    ↓
Split into FixedDt (= 1 / TargetFramerate) increments
    ↓
Step the full solver that many times (collisions, constraints, external forces)
    ↓
Carry leftover time forward to the next frame
```

- Between substeps, the target input animation pose is interpolated via `Lerp` / `Slerp`, and wind, gravity, and external forces are applied on every substep.
- Scene wind queries are performed once per frame and cached, preserving animation worker-thread safety.
- Because gravity integration error is heavily frame-rate-dependent, damping normalization alone could not eliminate fps drift; fixed-stepping the entire solver resolves it at the root.

</details>

## Backward Compatibility

:::warning Behavior Change in v1.21.0 (Enabled by Default)
Fixed Substepping is **enabled (ON) by default starting in v1.21.0**. Motion may differ slightly from earlier versions (generally becoming more stable).

If you need to match legacy single-step behavior exactly, turn `Use Fixed Substepping` **OFF** in Project Settings.
:::

## Checking Performance

Profile any extra substep cost at low frame rates in your target build or device:

- **`stat Anim` (stats overlay)**: Run `stat Anim` in the game or PIE console and inspect entries starting with `KawaiiPhysics_`.
- **Unreal Insights (detailed trace)**: Start a trace from the editor's bottom Trace / Insights status bar, then inspect animation CPU tracks in Session Browser → Timing Insights.

## Related Pages

- [Project Settings](/docs/advanced/project-settings)
- [Performance Optimization](/docs/advanced/performance)
- [Physics Parameters](/docs/parameters/physics)
- [Debugging](/docs/advanced/debugging)
