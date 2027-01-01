---
sidebar_position: 1
slug: /
title: "Documentation Home"
description: "Start here for KawaiiPhysics documentation: goal-oriented guides, troubleshooting recipes, official samples, and parameter/API references."
---

# KawaiiPhysics Documentation

<FeatureLead since="Latest v1.22.2" audience="UE 5.3–5.9">
Add a single node to your AnimGraph to apply lightweight, stable bone physics to hair, clothing, and accessories. Pick a starting point below based on your role and goal.
</FeatureLead>

## Where Would You Like to Start?

<DocCardGrid columns={2}>
  <DocCard
    to="/docs/getting-started/quick-start"
    eyebrow="First time here"
    title="5-Minute Quick Start"
    description="Go from installation to placing the AnimGraph node and seeing your first sway in the shortest possible path."
    cta="Start setup →"
  />
  <DocCard
    to="/docs/getting-started/feature-samples"
    eyebrow="Learn by example"
    title="Official Samples (7 Themed Exhibits)"
    description="Run side-by-side exhibits for hair, skirts, wind, and collisions in Unreal Engine and compare their Animation Blueprints."
    cta="Browse exhibits →"
  />
  <DocCard
    to="/docs/features/physics-setup"
    eyebrow="Artists & Technical Artists"
    title="Tune Sway & Prevent Penetration"
    description="Practical guides with in-engine videos covering Damping/Stiffness baselines, curve modulation, collisions, and wind."
    cta="Open tuning guide →"
  />
  <DocCard
    to="/docs/parameters/overview"
    eyebrow="Reference & Developers"
    title="Parameters / Blueprint & C++ API"
    description="Look up full property specifications, runtime control APIs, console variables, and internal architecture."
    cta="Browse reference →"
  />
</DocCardGrid>

## Find Solutions by Symptom or Goal

<RecipeGrid
  items={[
    {
      symptom: 'Sway is too wild or stops too quickly',
      hint: 'Check Damping / Stiffness baselines and per-part starter recipes',
      to: '/docs/features/physics-setup',
    },
    {
      symptom: 'Hair or skirts penetrate the body or legs',
      hint: 'Collider placement, PhysicsAsset reuse, Bone Subdivision, and Sync Bone',
      to: '/docs/features/collision-setup',
    },
    {
      symptom: 'Clothing clips through walls or furniture',
      hint: 'Automatically gather nearby Simple Collision shapes to push bones back (v1.22+)',
      to: '/docs/features/simple-world-collision',
    },
    {
      symptom: 'Give wind natural variation, ripples, and gusts',
      hint: 'Design expressive wind waves with Procedural Wind and Wind Scope',
      to: '/docs/features/procedural-wind',
    },
    {
      symptom: 'Physics explodes during teleports or camera cuts',
      hint: 'Choose between Teleport thresholds, Warm Up, and ResetDynamics',
      to: '/docs/features/physics-setup#teleport',
    },
    {
      symptom: 'Change sway only during specific motions or cutscenes',
      hint: 'AnimNotify, Settings Multiplier, and Sequencer track integration',
      to: '/docs/features/animnotify',
    },
  ]}
/>

## Highlights in v1.22

<DocCardGrid columns={3}>
  <DocCard
    to="/docs/features/simple-world-collision"
    badge="v1.22+"
    title="Simple World Collision"
    description="Automatically gathers Simple Collision from surrounding walls and props to reduce clipping without manual placement."
    cta="Learn more →"
  />
  <DocCard
    to="/docs/features/procedural-wind"
    badge="v1.22+"
    title="Procedural Wind"
    description="Combine constant wind, periodic waves, root-to-tip ripples, and gusts for natural wind motion."
    cta="Learn more →"
  />
  <DocCard
    to="/docs/features/settings-presets"
    badge="v1.22+"
    title="Presets & Diff Comparison"
    description="Reuse tuned physics settings across characters and selectively apply changes with Check Preset Diff."
    cta="Learn more →"
  />
</DocCardGrid>

For a complete overview of new features, see [What's New in v1.22](/docs/preview) and the [Changelog](/docs/changelog).

## Supported Versions {#supported-versions}

Choose the KawaiiPhysics version that matches your Unreal Engine version.

| UE Version | KawaiiPhysics | Notes |
|---|---|---|
| **5.3–5.9** | **v1.22.x (Latest)** | Available via Fab or GitHub Releases |
| 5.2 | v1.16.x | Prebuilt binaries available in the [v1.16.0 release](https://github.com/pafuhana1213/KawaiiPhysics/releases/tag/20240719-v1.16.0) |
| 5.0, 5.1 | v1.14.x | Available via GitHub Releases |
| 4.27 | v1.11.1 | Final UE4-compatible version |

## Links

- **Installation**: [Install via Fab, GitHub Releases, or Git Submodule](/docs/getting-started/installation)
- **Adoption**: [Commercial and indie titles using KawaiiPhysics](/adoption)
- **Community & Distribution**: [GitHub](https://github.com/pafuhana1213/KawaiiPhysics) / [Fab](https://www.fab.com/ja/listings/f870c07e-0a02-4a78-a888-e52a22794572) / [GitHub Discussions](https://github.com/pafuhana1213/KawaiiPhysics/discussions)
