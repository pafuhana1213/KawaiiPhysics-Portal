---
title: "Feature Samples"
description: "Index and navigation guide for the 7 themed exhibits in the official KawaiiPhysics sample. Find the right exhibit for the motion you want to tune."
---

import LegacyReference from '@site/src/components/LegacyReference';

# Feature Samples

<FeatureLead since="v1.22+" audience="Artists & Technical Artists" sample="L_KPS_AllExamples">
The official sample organizes exhibits into 7 themes with side-by-side single-feature comparisons and dedicated Animation Blueprints you can inspect directly in the editor.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'In a finished character AnimBP, it is hard to isolate which parameter is actually driving a motion issue',
      solution: 'Single-parameter comparison exhibits and dedicated AnimBPs let you see the exact difference each setting makes',
    },
    {
      problem: 'Finding which feature solves your sway, clipping, wind, or runtime control problem takes too much guesswork',
      solution: 'The 7-theme organization and symptom-based table point you straight to the matching exhibit and documentation',
    },
    {
      problem: 'Manually hunting down the matching AnimBP and documentation page for each exhibit slows down iteration',
      solution: 'Use PIE shortcuts (B / H keys) or the sign actor buttons to jump straight to the AnimBP and docs in one click',
    },
  ]}
/>

## Where to Start by Symptom {#artist-start}

| What You Want to Improve | Start with Theme | What to Compare |
|---|---|---|
| Hair keeps swinging after movement stops | `02_PhysicsSettings` | How quickly the tip settles (individual Damping / Stiffness comparisons) |
| Hair or clothing clips into the body | `03_Collision` | Collider shape placement and clearance under the same motion |
| Wind looks too uniform or flat | `04_Forces` (Exhibits 4.9–4.14) | Root-to-tip phase delay, strength variation, and gust response |
| Need to alter sway only during an action | `06_RuntimeControl` | How the effect enters, holds, and returns to normal |

If you want to see how features combine on a finished character, inspect the per-part Animation Blueprints in `07_Showcase` and then return to the single-feature exhibits to isolate individual settings (the 7 themes cover both existing and v1.22 features).

<DocFigure
  src="/img/sample-level.png"
  alt="Older sample screenshot with separate Damping and Stiffness rows, collision shape exhibits, and World Collision OFF and ON"
  caption="Screenshot from an earlier sample layout (prior to the v1.22.0 7-theme reorganization). The Damping/Stiffness rows compare one setting at a time, and the right panel compares World Collision OFF vs. ON."
/>

## Opening Exhibits & Navigation {#details-levels}

| Purpose | Content Location |
|---|---|
| Exhibits by theme | `Content/KawaiiPhysicsSample/Examples/` |
| All 7 themes in one level | `Content/KawaiiPhysicsSample/L_KPS_AllExamples` |

`L_KPS_AllExamples` places all 7 themes side by side. If you already know which theme you want to inspect, you can also open the corresponding level and AnimBP directly under `Examples/`.

### PIE Keyboard Shortcuts & Sign Buttons {#details-navigation}

Open a level, start **Play (PIE)**, and click inside the viewport to focus keyboard input:

| Key During PIE | Action |
|---|---|
| `Z` / `X` | Move to the previous / next exhibit within the current theme |
| `PageUp` / `PageDown` | Move to the previous / next theme |
| `H` | Open the current exhibit's documentation page in your browser |
| `B` | Open the current exhibit's Animation Blueprint in the editor |

In the editor viewport, each exhibit's sign Actor also exposes **Open Docs** and **Open AnimBP** buttons in its Details panel. Sign descriptions display in Japanese when the editor language is Japanese and in English otherwise.

## The 7 Themes & Related Docs {#details-topics}

| Theme | Main Exhibits | Related Documentation |
|---|---|---|
| `01_BoneChain` | Root Bone, Dummy, Exclude Bones, Additional Root Bones, Multiple Nodes & Tags | [Bone Chain Setup](/docs/features/bone-chain) |
| `02_PhysicsSettings` | Damping, Stiffness, World Damping, Limit Angle, Curves, Teleport, Warm Up, SkelCompMoveScale, Per Axis LimitAngle, TimeScale | [Adjusting the Sway](/docs/features/physics-setup) |
| `03_Collision` | Sphere, Capsule, Tapered Capsule, Box, Plane, Limits Data Asset, Physics Asset, World Collision, Simple World Collision (auto-gather, shapes, Skeletal Mesh, Gather Radius) | [Collision Setup](/docs/features/collision-setup) / [Tapered Capsule](/docs/features/collision-setup#tapered-capsule) / [Simple World Collision](/docs/features/simple-world-collision) |
| `04_Forces` | Gravity, Simple External Force, Force Presets, AnimNotify, Coordinate Spaces, Bone-Length Scaling, Character Gravity, Wind (Wind Directional Source, Procedural Wind, Wind Presets, Gust Notify, Shared Publisher) | [Wind and External Forces](/docs/features/wind-and-forces) / [Procedural Wind](/docs/features/procedural-wind) / [Shared Publisher](/docs/features/shared-publisher) |
| `05_Advanced` | Bone Constraint, Bone Subdivision, Sync Bone, Presets, Shared Collision | [Bone Constraint](/docs/features/bone-constraint) / [Bone Subdivision](/docs/features/bone-subdivision) / [Sync Bone](/docs/features/sync-bone) / [Settings Presets](/docs/features/settings-presets) / [Shared Collision](/docs/features/shared-collision) |
| `06_RuntimeControl` | Blueprint Alpha / Multipliers / Gusts, NotifyState, Sequencer, PostProcess AnimBP, AnimNode Function, External Force Volumes | [Settings Multiplier](/docs/features/settings-multipliers) / [AnimNotify](/docs/features/animnotify#settings-multiplier-notifies) / [Sequencer](/docs/features/sequencer) / [Runtime API](/docs/api/runtime-properties) |
| `07_Showcase` | Finished TA-style Sagimiya Kano setup broken down by body part | Inspect each exhibit's Animation Blueprint |

### Exhibit Index for 03 (Collision) and 04 (Forces) {#details-numbers}

Because `03_Collision` and `04_Forces` contain many exhibits, their numbers are listed below. Asset names use two-digit prefixes (such as `ABP_02_01_Damping_Default`, `ABP_04_03_BasicExternalForce`, and `ABP_07_Kano`) so alphabetical sorting matches the exhibit order.

| Number | `03_Collision` Exhibit |
|---|---|
| 3.1–3.8 | Sphere, Capsule, Capsule vs. Tapered Capsule, Box, Plane, Limits Data Asset, Physics Asset, World Collision |
| 3.9 | Simple World Collision Off / On |
| 3.10 | Shapes gathered by Simple World Collision |
| 3.11 | Skeletal Mesh Collision (`None` / `BoundingBox` / `PhysicsAsset`) |
| 3.12 | Gather Radius |

| Number | `04_Forces` Exhibit |
|---|---|
| 4.1 | Gravity Off / On |
| 4.2 | Simple External Force |
| 4.3 | External Force Preset: Basic |
| 4.4 | External Force Preset: Curve |
| 4.5 | AnimNotify / AnimNotifyState |
| 4.6 | External Force Space (`Bone` / `Component` / `World`) |
| 4.7 | Force Rate by Bone Length (with / without curve) |
| 4.8 | Character Gravity |
| 4.9 | Wind (Wind Directional Source) |
| 4.10 | Procedural Wind |
| 4.11 | Procedural Wind Components (Constant / Ripple / Sway) |
| 4.12 | Wind Preset Data Asset |
| 4.13 | Gust Notify (`Trigger Gust`) |
| 4.14 | Shared Publisher (Publisher / Consumer; experimental in v1.22) |

<details>
<summary>Changes from the v1.21.0 Sample</summary>

In v1.22.0, the previous `L_KawaiiPhysicsSample` level and `Samples/` folder were replaced with the 7-theme exhibit structure. Some recordings and screenshots in this documentation still show exhibits from earlier versions.

</details>

## Sample Exhibit Examples {#check-result}

<DocFigure
  src="/img/features/sample-v117.png"
  alt="Older sample montage with AnimNotify and volume exhibits, three collision source types, force-space comparisons, and a skirt motion comparison"
  caption="Screenshot from the v1.17 sample. Top right compares collision sources (AnimNode / DataAsset / PhysicsAsset), bottom left compares external force spaces, and bottom right compares skirt collision setups. (The Sequencer panel shown is an older exhibit, not the v1.22.0 Settings Multiplier track.)"
/>

## Character & Asset Usage Terms {#credits}

- **Gray-chan**: Distribution URL (from the public README): `http://rarihoma.xvs.jp/products/graychan`
- **TA-style Sagimiya Kano**: Provided by [TA Inc.](https://xta.co.jp/). Copyright (c) 2025 株式会社TA All rights reserved. [Usage Terms](https://uzurig.com/ja/terms_of_use_jp/)

Check the plugin license and each bundled character's usage terms separately.

## Related UE Documentation {#ue-docs}

- [Animation Blueprint Nodes](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-nodes-in-unreal-engine) — AnimGraph node placement, connections, and Details editing (UE 5.8)

<span id="prerequisites" hidden />
<span id="first-pass" hidden />
<span id="troubleshooting" hidden />
<span id="details-credits" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"prerequisites": "/en/docs/getting-started/feature-samples#details-levels", "first-pass": "/en/docs/getting-started/feature-samples#details-navigation", "troubleshooting": "/en/docs/getting-started/feature-samples#details-navigation", "details-credits": "/en/docs/getting-started/feature-samples#credits"}} to="/en/docs/getting-started/feature-samples#details-levels" label="Related specifications and usage" />
