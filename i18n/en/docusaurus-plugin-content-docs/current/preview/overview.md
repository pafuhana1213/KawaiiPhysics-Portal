---
sidebar_position: 1
slug: /preview
title: "What's New in v1.22"
description: "An index of the main features added in KawaiiPhysics v1.22."
---

import LegacyReference from '@site/src/components/LegacyReference';

# What's New in v1.22

<FeatureLead since="v1.22+" audience="Supports UE 5.3–5.9">
Explore the highlights of KawaiiPhysics v1.22—from artist-focused collision, wind, and preset workflows to the complete 17-topic directory. For behavior changes and bug fixes in existing features, see the [Changelog](/docs/changelog).
</FeatureLead>

## Start Here (Highlighted Features) {#artist-start}

<DocCardGrid columns={3}>
  <DocCard
    to="/docs/features/simple-world-collision"
    eyebrow="Collision"
    badge="v1.22+"
    title="Simple World Collision"
    description="Automatically gathers nearby walls, furniture, and floors to reduce clipping without manual collider placement."
    cta="View guide →"
  />
  <DocCard
    to="/docs/features/procedural-wind"
    eyebrow="Wind & FX"
    badge="v1.22+"
    title="Procedural Wind"
    description="Layer steady wind, periodic waves, tip propagation, and gusts to design natural wind motion."
    cta="View guide →"
  />
  <DocCard
    to="/docs/features/shared-publisher"
    eyebrow="Multi-Mesh Sharing"
    badge="Experimental"
    title="Shared Publisher"
    description="Share a single wind source and nearby world collisions across hair, clothing, and equipment meshes."
    cta="View guide →"
  />
  <DocCard
    to="/docs/features/animnotify#settings-multiplier-notifies"
    eyebrow="Animation Control"
    badge="v1.22+"
    title="AnimNotify / NotifyState"
    description="Drive settings multipliers and wind gusts (Trigger Gust) directly from animation frames and intervals."
    cta="View guide →"
  />
  <DocCard
    to="/docs/features/sequencer"
    eyebrow="Cinematics"
    badge="v1.22+"
    title="Sequencer Multiplier Track"
    description="Keyframe Damping, Stiffness, and other multipliers alongside Weight directly in a Level Sequence."
    cta="View guide →"
  />
  <DocCard
    to="/docs/features/settings-presets#preset-diff"
    eyebrow="Reuse & Compare"
    badge="v1.22+"
    title="Presets & Check Preset Diff"
    description="Save tuned node settings as reusable assets and selectively apply only the differences you want."
    cta="View guide →"
  />
</DocCardGrid>

## Complete v1.22 Feature Directory (17 Topics) {#topics}

### Collision, Shapes & Sharing

| # | Topic | Goal |
|---|---|---|
| 1 | [Kawaii Physics Shared Publisher](/docs/features/shared-publisher) (experimental) | Share common wind and nearby world collisions across hair, clothing, and equipment |
| 5 | [Mirror Data Table for Collision](/docs/features/collision-mirroring) | Automatically mirror collision shapes from one side to matching bones on the other |
| 10 | [Tapered Capsule Collision](/docs/features/collision-setup#tapered-capsule) | Fit a collider to limbs or parts with different endpoint radii |
| 11 | [IKawaiiPhysicsGroundProvider](/docs/features/simple-world-collision#ground-provider) | Feed floor contact data from custom movement systems into world collision |

### Wind, Transient Effects & Cinematics

| # | Topic | Goal |
|---|---|---|
| 2 | [Settings Multiplier](/docs/features/settings-multipliers) | Temporarily scale stiffness or other settings during actions without touching base values |
| 3 | [Settings Multiplier / Trigger Gust](/docs/features/animnotify#settings-multiplier-notifies) | Author setting multipliers and wind gusts at animation frames or intervals |
| 4 | [Kawaii Physics Settings Multiplier](/docs/features/sequencer) | Keyframe physics multipliers directly on a Sequencer timeline |
| 12 | [Procedural Wind Gust / Transient External Force](/docs/features/procedural-wind#transient-forces) | Fire short wind gusts or temporary external forces on gameplay events |
| 13 | [Wind Preset Data Asset](/docs/features/procedural-wind#wind-presets) | Save tuned wind configurations as reusable Data Assets |
| 14 | [Wind Scope](/docs/features/wind-scope) | Inspect live wind waveforms while comparing and tuning settings |

### Presets, Auditing & Samples

| # | Topic | Goal |
|---|---|---|
| 9 | [Feature Samples](/docs/getting-started/feature-samples) | Find the official sample exhibit that matches your goal |
| 15 | [Check Preset Diff](/docs/features/settings-presets#preset-diff) | Inspect differences between a saved preset and a node's current values |
| 17 | [Kawaii Node Audit](/docs/features/node-audit) | Audit and inspect settings across AnimBPs project-wide |

### API, Diagnostics & Tooling

| # | Topic | Goal |
|---|---|---|
| 6 | [UKawaiiPhysicsLibrary](/docs/api/runtime-properties) | Update settings and forces dynamically from gameplay events |
| 7 | [GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics) | Compare configured values against live evaluated runtime values |
| 8 | [KawaiiPhysicsToolset](/docs/api/mcp) | Let an AI assistant create AnimBPs, tune settings, and query diagnostics |
| 16 | [UKawaiiPhysicsEditorLibrary](/docs/api/editor-library) | Edit and compare nodes from editor scripts and tools |

This directory covers the main documented features in v1.22. For a complete list of changes, see the [Changelog](/docs/changelog).

<LegacyReference targets={{"implementation-snapshot": "/en/docs/preview#official-release-documentation"}} to="/en/docs/preview#official-release-documentation" label="Read Related Documentation" />

<span id="official-release-documentation" hidden />

## Related Documentation {#related-docs}

- [Introduction and Supported Versions](/docs)
- [Installation](/docs/getting-started/installation)
- [Changelog](/docs/changelog)

<span id="development-version" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"development-version": "/en/docs/preview#topics"}} to="/en/docs/preview#topics" label="Related specifications and usage" />
