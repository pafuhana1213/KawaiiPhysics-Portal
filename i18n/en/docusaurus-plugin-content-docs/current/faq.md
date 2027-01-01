---
sidebar_position: 100
title: "FAQ"
description: "Frequently asked questions about KawaiiPhysics: troubleshooting, performance, compatibility, and features like Fixed Substepping, Sync Bone, and Shared Collision."
---

# FAQ

<FeatureLead since="Latest v1.22.2" audience="Supports UE 5.3–5.9">
Frequently asked questions organized by category. Answers reflect the latest release (v1.22.2).
</FeatureLead>

## Jump Straight to Solutions by Symptom

<RecipeGrid
  items={[
    {
      symptom: 'Bones do not move or sway too wildly',
      hint: 'Check Root Bone, Stiffness / Damping, Alpha, and CVars',
      to: '#faq-troubleshooting',
    },
    {
      symptom: 'Hair or skirts penetrate through the body or legs',
      hint: 'Combine Limits, Bone Subdivision, Sync Bone, and Bone Constraint',
      to: '#faq-penetration',
    },
    {
      symptom: 'Physics explodes right after teleporting or spawning',
      hint: 'Check Teleport thresholds, ResetDynamics, Warm Up, and Simulation Space',
      to: '#faq-teleport',
    },
    {
      symptom: 'Motion changed across frame rates or after an upgrade',
      hint: 'Review Fixed Substepping (v1.21+) and v1.22 behavior changes',
      to: '#faq-framerate',
    },
    {
      symptom: 'Change sway only during specific motions or cutscenes',
      hint: 'Use AnimNotify, Set Alpha, Settings Multiplier, and Trigger Gust',
      to: '#faq-anim-control',
    },
    {
      symptom: 'High CPU cost / need better performance',
      hint: 'Check bone counts, LOD, Subdivision, and leftover debug draw CVars',
      to: '#faq-performance',
    },
  ]}
/>

---

## General, Licensing & Supported Versions

### Q: Is KawaiiPhysics free? Can I use it commercially?

**A:** Yes. KawaiiPhysics is free under the **MIT License** and may be used in commercial projects. Simply include the copyright/license notice.

### Q: How is it different from PhysX or Chaos?

**A:** KawaiiPhysics runs its own lightweight solver without relying on a general-purpose physics engine like PhysX or Chaos. Because it enforces bone lengths at every step, bones never stretch or shrink even under extreme motion. It integrates cleanly with skeletal animation and is ideal for secondary motion such as hair, skirts, chests, and accessories.

### Q: Where can I download it?

**A:** All distribution channels provide identical plugin contents (see [Installation](/docs/getting-started/installation) for setup steps):

- **[GitHub Releases](https://github.com/pafuhana1213/KawaiiPhysics/releases/)** — Prebuilt binaries ready to use without a C++ build toolchain
- **[Fab](https://www.fab.com/listings/f870c07e-0a02-4a78-a888-e52a22794572)** — Available since v1.19.0
- **[BOOTH](https://pafuhana1213.booth.pm/items/5943534)** — Follow the store page to receive release notifications

### Q: Which Unreal Engine versions are supported?

**A:** UE 4.27 and later are supported. Match the plugin version to your engine version:

| UE Version | KawaiiPhysics | Notes |
|---|---|---|
| **5.3–5.9** | **v1.22.x (latest)** | Distributed on Fab & GitHub Releases |
| 5.2 | v1.16.x | [v1.16.0 release](https://github.com/pafuhana1213/KawaiiPhysics/releases/tag/20240719-v1.16.0) includes prebuilt binaries for UE 5.2 / 5.3 / 5.4 |
| 5.0, 5.1 | v1.14.x | Available on GitHub Releases |
| 4.27 | v1.11.1 | Final UE4 release |

---

## Setup

### Q: What should I set as Root Bone?

**A:** Set the **parent bone** of the chain you want to simulate (e.g. `head` or `spine_03` for hair). `Root Bone` itself does not move; its descendant bones are simulated.

### Q: How do I simulate multiple body parts?

**A:** There are two main approaches:

1. **Use separate nodes**: Best when each part needs different stiffness, damping, or collision settings.
2. **Use `Additional Root Bones`** (v1.17+): Convenient when multiple chains can share the same physics settings inside one node ([Bone Chain Setup](/docs/features/bone-chain#additional-root-bones)).

### Q: How do I prevent specific bones from swaying?

**A:** Add them to `ExcludeBones`. **Each excluded bone and all of its descendants** are left out of simulation. When using `Additional Root Bones`, each root can have its own exclude list.

---

## Troubleshooting {#faq-troubleshooting}

### Q: Bones do not move

**A:** Check these four items:

1. Does `Root Bone` have child bones?
2. Is `Stiffness` too high? (Start around `0.05`.)
3. Is the node wired properly in the AnimBP, and is `Alpha` greater than `0`?
4. Is the console variable `a.AnimNode.KawaiiPhysics.Enable` set to `0`?

### Q: Hair or cloth penetrates through the body {#faq-penetration}

**A:** Start by placing Spherical, Capsule, Tapered Capsule, Box, or Planar collision limits to match the body silhouette. If chains still slip through gaps, layer these features:

- [Bone Subdivision](/docs/features/bone-subdivision) (v1.21+) inserts proxy dummies between bones for finer collision resolution
- [Sync Bone](/docs/features/sync-bone) drives cloth along with leg or limb motion to cut down interpenetration
- [Bone Constraint](/docs/parameters/limits#bone-constraint) maintains distance between adjacent cloth chains

### Q: A skirt penetrates through the legs

**A:** Colliders alone often leave gaps for fast-moving legs. Combining three features works best:

1. [Sync Bone](/docs/features/sync-bone) (v1.20+, enhanced in v1.21) reflects leg bone motion onto the skirt
2. [Bone Constraint](/docs/parameters/limits#bone-constraint) preserves distance between neighboring chains so cloth does not tear or stretch apart
3. `BoneConstraintSubdivisionCount` in [Bone Subdivision](/docs/features/bone-subdivision) inserts collision dummies between columns (chains)

### Q: Sway is too intense or never settles

**A:** Raise `Damping` (typically `0.1`–`0.3`). Raising `Stiffness` also pulls bones back toward the animated pose more quickly.

### Q: Motion changes depending on frame rate {#faq-framerate}

**A:** [Fixed Substepping](/docs/advanced/fixed-substepping) (added in v1.21.0) is **enabled by default**. If motion still varies with fps, check that `Use Fixed Substepping` is ON under **Project Settings > Plugins > Kawaii Physics** (low-fps / hitch cost is capped by `Max Substeps`, default `4`).

### Q: Motion changed after updating to v1.22

**A:** v1.22.0 includes bug fixes that affect simulation results. If you use collision-only Bone Subdivision, `bUseCharacterGravityScale` on Gravity external forces, or Box collisions, review [Behavior changes in the Changelog](/docs/changelog#v1220-behavior-changes) and retune settings such as Stiffness if needed.

### Q: Motion changed after updating to v1.21

**A:** Starting in v1.21.0, [Fixed Substepping](/docs/advanced/fixed-substepping) is enabled by default, which can slightly alter motion compared to older versions (usually making it more stable). To restore legacy single-step behavior, turn `Use Fixed Substepping` **OFF** in Project Settings.

### Q: Physics explodes when the character teleports {#faq-teleport}

**A:** Combine the following protections:

- Configure `TeleportDistanceThreshold` (default `300`) and `TeleportRotationThreshold` (default `10` degrees) to ignore single-frame jumps ([parameter details](/docs/parameters/physics#teleportdistancethreshold))
- Call `ResetDynamics` from Blueprint immediately after teleporting, or pass `ETeleportType::ResetPhysics` to `SetWorldLocation`
- Pair with Warm Up if you also want to eliminate post-reset bounce

### Q: Simulation breaks when the Root Bone moves rapidly

**A:** Switch [Simulation Space](/docs/parameters/physics#simulationspace) (v1.19+) from `ComponentSpace` (default) to `WorldSpace` or `BaseBoneSpace`. For `BaseBoneSpace`, choose the reference bone via `SimulationBaseBone`. (Non-`ComponentSpace` modes add a small amount of CPU overhead.)

### Q: Sway is unsettled right after spawning or starting playback

**A:** Enable **Warm Up** by turning on `bNeedWarmUp` and setting `WarmUpFrames` ([parameter details](/docs/parameters/physics#warmupframes)). Enabling `bUseWarmUpWhenResetDynamics` also warms up automatically after `ResetDynamics`.

### Q: Performance is poor {#faq-performance}

**A:** Check these five areas first (see [Performance Optimization](/docs/advanced/performance) for details):

1. Trim simulated bone counts and collision shapes
2. Skip distant evaluation with `LOD Threshold` or reduce Alpha by distance
3. Avoid setting `Bone Subdivision` or `Max Substeps` higher than necessary
4. Only switch `Simulation Space` away from `ComponentSpace` where actually needed
5. Verify you did not leave `a.AnimNode.KawaiiPhysics.Debug` enabled

---

## Features & Integration

### Q: How do I make hair and cloth react to wind?

**A:** Enable `bEnableWind` and place a **Wind Directional Source** in the level. Tune strength with `WindScale` and directional flutter with `WindDirectionNoiseAngle` (v1.21+). For artistic waves, traveling ripples, and gusts, see [Procedural Wind](/docs/features/procedural-wind) and [Wind and Forces](/docs/features/wind-and-forces).

### Q: Can I change the direction of gravity?

**A:** Yes. Use `Gravity Direction` (v1.20+) to point gravity in any direction—for sideways gravity, zero-G float, or wall-running characters. See [Custom Gravity](/docs/advanced/custom-gravity).

### Q: How do I amplify or temporarily disable sway during an animation? {#faq-anim-control}

**A:** Use [AnimNotify](/docs/features/animnotify):

- `Add ExternalForce (Pulse)` / `AnimNotifyState AddExternalForce` to inject forces at a specific frame or interval
- [AnimNotifyState SetAlpha](/docs/advanced/runtime-control#animnotifystate-setalpha) to drive the physics blend ratio (`Alpha`) along the timeline
- v1.22+ `Settings Multiplier` and `Trigger Gust` Notifies to temporarily scale stiffness/damping or fire gusts right from the animation

### Q: Can I change parameters at runtime?

**A:** Yes. Use `UKawaiiPhysicsLibrary` (`SetPhysicsSettings`, `SetGravity`, `SetWindScale`, `ResetDynamics`, `SetAlphaOnComponent`, etc.) or AnimBP variables. See [Runtime Control](/docs/advanced/runtime-control).

### Q: Can I share settings via Data Assets?

**A:** Yes. Use `KawaiiPhysicsLimitsDataAsset` (collisions), `KawaiiPhysicsBoneConstraintsDataAsset` (bone constraints), and `UKawaiiPhysicsPresetDataAsset` (node presets, v1.22+). AnimNodes include one-click export buttons for each. See [Data Assets](/docs/features/data-assets) and [Settings Presets](/docs/features/settings-presets).

### Q: How do I share collisions across multiple meshes or equipment pieces?

**A:** Use [Shared Collision](/docs/features/shared-collision) (v1.21+). Enable `bSharedCollisionSource` on the source node, enable `bUseSharedCollision` on target nodes, and assign the same `SharedCollisionGroupTag` to share colliders across separate `SkeletalMeshComponent`s or `ChildActor`s.

---

## Other & Support

### Q: I found a bug or have a feature request

**A:** Please post on [GitHub Issues](https://github.com/pafuhana1213/KawaiiPhysics/issues) or [GitHub Discussions](https://github.com/pafuhana1213/KawaiiPhysics/discussions).

### Q: Where can I find more detailed information?

**A:** Browse the feature guides on this site, and check [GitHub Releases](https://github.com/pafuhana1213/KawaiiPhysics/releases) and the [Changelog](/docs/changelog) for release notes.
