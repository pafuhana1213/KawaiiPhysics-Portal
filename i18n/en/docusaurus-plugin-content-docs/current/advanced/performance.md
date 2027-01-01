---
sidebar_position: 1
title: "Performance Optimization"
description: "Optimize bone counts, collisions, LOD, Tick rate, and Warm Up, and profile performance with stat Anim and Unreal Insights."
---

# Performance Optimization

<FeatureLead audience="For Artists, TAs & Programmers" sample="02_Physics (Exhibit 2.9)">
KawaiiPhysics uses its own lightweight algorithm without PhysX or Chaos. When scaling to crowds or dense bone chains, trimming bone counts, collision shapes, and distant LOD evaluations keeps CPU cost low.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'As more characters appear on screen, CPU time spent in physics simulation starts to add up',
      solution: 'Skip distant characters with LOD Threshold and consolidate matching chains into fewer nodes via Additional RootBones',
    },
    {
      problem: 'Dense hair or skirt bone chains and overlapping colliders are causing frame drops',
      solution: 'Focus first on the highest-impact factors—reducing simulated bones and simplifying collision shapes',
    },
    {
      problem: 'You want to eliminate spawn and reset pops without introducing heavy initialization spikes',
      solution: 'Tune Warm Up Frames to the smallest count that achieves a settled initial pose',
    },
  ]}
/>

## Processing Cost Factors (By Priority)

Optimize the highest-impact factors first:

| Factor | Impact | First Things to Check |
|---|---|---|
| **Bone count** | High | Move `Root Bone` lower down the chain and exclude unused branches with `Exclude Bones` |
| **Collision count** | Medium–High | Simplify collision shapes and remove redundant overlapping colliders |
| **Node count** | Medium | Merge chains that share settings into one node using `Additional RootBones` |
| **Curve usage** | Low | Use only where needed (minor impact compared to bones and collisions) |

---

## 5 Optimization Techniques

### 1. Reduce Bone and Node Counts

Every descendant bone under `Root Bone` is included in the simulation (you cannot skip intermediate bones while simulating deeper ones).

```text
Example skeleton hierarchy:
hair_root → hair_01 → hair_02 → hair_03 → hair_04 → hair_05
```

- **Start further down the chain**: If only `hair_02` and below need to sway, set `Root Bone` to `hair_02`.
- **Exclude unused branches**: Any bone listed in `Exclude Bones`—along with all of its descendants—is omitted from simulation.
- **Merge nodes with `Additional RootBones`**: <VersionBadge>v1.17+</VersionBadge> Combine multiple chains that use identical physics settings into a single AnimNode instead of creating separate nodes.

![Additional RootBones](/img/features/additional-rootbones.webp)

*Drive multiple bone chains from a single node to cut down node overhead.*

### 2. Keep Collisions Simple

- Avoid overly dense collider arrays and stick to the simplest shapes that hold the silhouette.
- Remove overlapping colliders serving the same region.
- Reduce collision count and subdivision on distant LOD meshes.

### 3. Skip Evaluation with LOD Threshold

Every KawaiiPhysics node inherits **`LOD Threshold`** (`LODThreshold`) from `FAnimNode_SkeletalControlBase`, which sets the maximum LOD level at which the node runs. The node evaluates at or below that LOD and is completely skipped at higher (more distant) LODs.

- **Example**: Evaluate only on LOD 0 and LOD 1, and skip on LOD 2+ → set `LOD Threshold` to **`1`** in Details.

![LOD-based optimization](/img/generated/performance-lod-optimization.svg)

*Conceptual overview of scaling down evaluated bones, collisions, and simulation by distance/LOD (diagram labels in Japanese).*

### 4. Reduce Update Frequency (Tick Interval / URO)

Increase the SkeletalMeshComponent's **`Tick Interval`** or enable **URO (Update Rate Optimization)** to lower animation evaluation frequency on distant or secondary characters.

### 5. Set Warm Up Frames Appropriately

**Warm Up** runs the physics simulation for a specified number of idle steps on spawn or reset so chains appear settled from frame one.

<DocVideo
  src="/video/sample/warm-up.mp4"
  poster="/video/sample/warm-up.jpg"
  alt="Right after reset, the chain without Warm Up drops down from a horizontal reference pose, while the chain with Warm Up is already hanging straight down"
  caption="Official sample Exhibit 2.9: On the left (no Warm Up), the chain falls from horizontal on every reset; on the right (Warm Up Frames = 120), it appears already settled vertically."
/>

[Watch the Warm Up Feature Demo (YouTube)](https://www.youtube.com/watch?v=stIOjZQh3Qw)

#### Setup Steps

1. Select the KawaiiPhysics node in the AnimGraph and type `Warm Up` into the Details search box.
2. Check the checkbox to the left of **Warm Up Frames** (`bNeedWarmUp`) and enter the number of warm-up steps.
3. Keep **Use Warm Up When Reset Dynamics** (`bUseWarmUpWhenResetDynamics`, ON by default) enabled if you also want warm-up after `ResetDynamics`.

![Details panel filtered by Warm Up showing Warm Up Frames enabled at 120 and Use Warm Up When Reset Dynamics enabled](/img/editor/warm-up-details-ja.webp)

*Details panel for the right-hand chain in Exhibit 2.9 (Japanese editor UI). The leading checkboxes toggle `bNeedWarmUp`.*

:::tip Balancing Stability and Initialization Cost
Higher `WarmUpFrames` counts produce a more settled starting pose, but run that many simulation steps upfront during initialization—which can cause spawn hitches. Keep the count as small as needed for the gap between your reference pose and resting pose (Exhibit 2.9 uses `120` because the chain starts horizontal and settles straight down).
:::

<details>
<summary>Enabling Warm Up Dynamically via AnimNode Functions</summary>

![AnimNode Functions](/img/features/animnode-functions.png)

You can also toggle Warm Up dynamically from AnimNode functions such as `SetNeedWarmUp`. See [Changelog v1.13.0](/docs/changelog#v1130) for details.

</details>

---

## Profiling and Identifying Bottlenecks

:::note Always Profile on Your Target Build and Hardware
Execution time varies widely depending on CPU, build configuration, character count, bone count, colliders, LOD, and substepping settings. Always measure directly in your target runtime environment rather than relying on numbers from other projects.
:::

### 1. `stat Anim` (Real-Time Stats Overlay)

Run `stat Anim` in the game or PIE console and check the on-screen entries beginning with **`KawaiiPhysics_`**.

### 2. Unreal Insights (Detailed Trace)

Use Unreal Insights alongside `stat Anim` to inspect frame-by-frame timing spikes:

1. Start a trace from the **Trace / Insights** status bar at the bottom of the editor.
2. Reproduce the heavy scenario, then open the trace in Unreal Insights' **Session Browser**.
3. Inspect animation CPU tracks in **Timing Insights**.

### 3. Isolating Cost with Console Variables

<VersionBadge>v1.16+</VersionBadge>

Toggle evaluation and debug drawing at runtime to measure exact cost differences (see [Console Commands / Variables](/docs/advanced/console-variables) for the complete list):

- `a.AnimNode.KawaiiPhysics.Enable` — Toggle all KawaiiPhysics nodes ON / OFF
- `a.AnimNode.KawaiiPhysics.Debug` — Toggle runtime debug drawing
- `a.AnimNode.KawaiiPhysics.DebugDrawThickness` — Debug line thickness

![Console Debug](/img/features/console-debug.png)

*Example of runtime debug visualization enabled via console variables.*

### Quick Bottleneck Remedies

- **Too many bones** → Move `Root Bone` lower, trim with `Exclude Bones`, and avoid excessive `Bone Subdivision`
- **Heavy collision checks** → Simplify collision shapes and remove duplicates
- **Many characters** → Combine `LOD Threshold`, URO, and `Additional RootBones`
