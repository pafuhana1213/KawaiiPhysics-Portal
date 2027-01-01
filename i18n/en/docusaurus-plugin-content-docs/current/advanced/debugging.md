---
sidebar_position: 2
title: "Debugging"
description: "Investigate and troubleshoot KawaiiPhysics issues using editor debug toggles, GameplayTag filtering, symptom tables, and console commands."
---

# Debugging

<FeatureLead audience="For Artists, TAs & Programmers">
Use AnimBP viewport debug toggles, GameplayTag filters, and runtime console commands to quickly isolate why bones are not moving, penetrating meshes, or blowing up.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'You cannot tell visually which bones are simulated or whether colliders sit in the right places',
      solution: 'Toggle Bone, Length Rate, Collision, Limit Angle, and External Force overlays directly in the Details panel',
    },
    {
      problem: 'With many characters on screen, enabling debug draw produces a tangled web of overlapping lines',
      solution: 'Use GameplayTag filtering to show debug overlays only for the specific character or body part you are inspecting',
    },
    {
      problem: 'You need to verify live parameter values and CPU cost during PIE or in packaged builds',
      solution: 'Use p.KawaiiPhysics.DumpNodes, stat Anim, and LogKawaiiPhysics Verbose to inspect runtime state and timing',
    },
  ]}
/>

## Editor Debug Display

Selecting a KawaiiPhysics node in the AnimGraph renders bones, colliders, angle limits, and forces in the AnimBP preview viewport. Toggle each category under **Debug** in Details (**green buttons** indicate active overlays).

![Details Debug display toggles showing Common (Bone, Length Rate, Limit Angle), Collision (Sphere, Capsule, Box, Plane, Tapered Capsule), and Advanced (Sync Bone, Bone Constraint, External Force)](/img/editor/debug-display-toggles-ja.webp)

*Debug display toggles in the Details panel (Japanese editor UI; the Tapered Capsule button was added in v1.22.0).*

| Toggle | What It Visualizes |
|---|---|
| `Bone` | Bone chains under physics simulation |
| `Length Rate` | Normalized distance (`0`–`1`) along the chain from `RootBone`—matches the horizontal axis of [Curves](/docs/features/curve-editor#reading-the-curve) |
| `Limit Angle` | Allowed angular cone / per-axis range |
| `Sphere` / `Capsule` / `Box` / `Plane` / `Tapered Capsule` | Wireframe / plane-grid representation of each collision limit |
| `Sync Bone` | Source-to-target Sync Bone relationships |
| `Bone Constraint` | Bone-to-bone constraint pairs |
| `External Force` | Direction of active external forces |

### Collision Shape Visualization

![Collision debug display](/img/collision-example.webp)

*Example of collision shapes rendered with debug display enabled.*

<details>
<summary>Supported Collision Shapes & Box / Planar Examples</summary>

| Shape | Debug Visualization | Notes |
|---|---|---|
| Sphere | Wireframe sphere | - |
| Capsule | Wireframe capsule | - |
| Tapered Capsule | Wireframe tapered capsule | Added in v1.22.0 |
| Planar | Plane grid | Improved in v1.20.0 |
| Box | Wireframe box | Added in v1.20.0 |

![Improved Debug Draw for Box and Planar Limits](/img/features/debug-draw-box-plane.png)

*Debug draw for Box Limit and Planar Limit (v1.20.0).*

</details>

### GameplayTag Filtering {#gameplaytag-filtering}

<VersionBadge>v1.17+ (enhanced in v1.20)</VersionBadge>

In crowded scenes, filter runtime debug drawing by `GameplayTag` so only the character or body part you are diagnosing is drawn.

![Filter Tag](/img/features/filter-tag.png)

*Filtering debug overlays by GameplayTag.*

---

## Common Symptoms and Troubleshooting

| Symptom | Common Cause | What to Check / Fix |
|---|---|---|
| **Bones do not move** | Wrong `Root Bone` / `Stiffness` too high | `Root Bone` itself does not move—verify child bones exist. `Stiffness = 1.0` allows almost no motion; start around `0.05` |
| **Bones explode or never settle** | `Damping` too low | `Damping = 0.0` never converges; raise to `0.1` or higher |
| **Penetrating through the body** | Missing or undersized colliders / wrong `Driving Bone` | Enable collision debug display and inspect collider placement, radius, and `Driving Bone` |
| **High CPU cost** | Excessive bones or colliders | Audit simulated bone and collider counts; see [Performance Optimization](/docs/advanced/performance) |

---

## Runtime Investigation (Console Commands & Logs)

In PIE or runtime builds, use these console commands to inspect debug visuals, node configuration dumps, performance stats, and verbose logs:

```bash
# Enable runtime debug drawing
a.AnimNode.KawaiiPhysics.Debug 1

# Dump key settings of active runtime nodes to the log (v1.22+)
p.KawaiiPhysics.DumpNodes

# Show animation stats overlay (check KawaiiPhysics_* entries under STATGROUP_Anim)
stat Anim

# Enable verbose logging for LogKawaiiPhysics
Log LogKawaiiPhysics Verbose
```

For additional debug CVars and options, see [Console Commands / Variables](/docs/advanced/console-variables).

## Reporting Issues

If you encounter a bug that you cannot resolve, please open an issue on [GitHub Issues](https://github.com/pafuhana1213/KawaiiPhysics/issues) with the following details:

- Unreal Engine version
- KawaiiPhysics version
- Reproduction steps
- Screenshots or video clips
