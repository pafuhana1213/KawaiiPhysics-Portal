---
sidebar_position: 4
title: "Curve Editor"
---

import RootToTip from '@site/static/img/generated/curve-root-to-tip-en.svg';
import HairExample from '@site/static/img/generated/curve-hair-example-en.svg';
import SkirtExample from '@site/static/img/generated/curve-skirt-example-en.svg';

<span id="カーブエディタ" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="curve-editor" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

# Curve Editor

<span id="概要" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="overview" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

<FeatureLead audience="Artists & Technical Artists" sample="02_PhysicsSettings (Exhibit 2.6)">
Smoothly vary physics parameter multipliers along a bone chain—from hair roots to tips, or from a skirt's waist to its hem.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Uniform stiffness from root to tip makes hair swing like a rigid stick instead of flexing naturally',
      solution: 'Taper the Stiffness curve from 1.0 at the root down to 0.1 at the tip to preserve root shape while letting tips flow',
    },
    {
      problem: 'Need extra leg-collision clearance at a skirt hem without making the waist collider awkwardly thick',
      solution: 'Ramp the Radius curve from 1.0 at the waist up to 3.0 at the hem so only the lower skirt gains wider collision clearance',
    },
  ]}
/>

<DocVideo
  src="/video/sample/curve-stiffness.mp4"
  poster="/video/sample/curve-stiffness.jpg"
  alt="A chain with uniform Stiffness 0.2 swings straight as a rod, while the chain with a tapering StiffnessCurve bends gracefully toward the tip"
  caption="Official sample exhibit 2.6: Both chains use Stiffness = 0.2. Left (no curve) swings straight; right (curve from 1 at root to 0 at tip) flexes smoothly toward the end."
/>

<span id="カーブの読み方" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="reading-curves" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

## Reading the Curve {#reading-the-curve}

- **Horizontal Axis (X)**: **Bone-length ratio** from the Root Bone (root `0` → tip `1`). `X = 1` corresponds to the endpoint of the longest path under the Root Bone (including dummy bones); endpoints of shorter branches fall below `1`.
- **Vertical Axis (Y)**: **Multiplier applied to the base value**. Each bone receives `base value × curve multiplier` (do not enter final raw parameter values on the Y axis).

<RootToTip style={{display: 'block', width: '100%', maxWidth: '420px', height: 'auto'}} />

<span id="使用例" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="設定例" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="setting-examples" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="尻尾" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="tail" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

## Common Examples {#examples}

The schematic diagrams below assume a chain whose tip reaches `X = 1` (purple marks the root and green marks the tip).

<span id="髪の毛" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="髪の毛-先端ほど形に戻る力を弱める" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="hair-reduce-the-return-force-toward-the-tip" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

### Hair: Reduce Return Force Toward the Tip {#hair}

To hold the hairstyle silhouette near the root while allowing fluid motion at the tips, taper the `Stiffness` multiplier downward from root to tip (the Root Bone itself follows the input pose).

<HairExample style={{display: 'block', width: '100%', maxWidth: '420px', height: 'auto'}} />

- **Example keys**: root `(0, 1.0)` → tip `(1, 0.1)`
- **Resulting values**: with a base `Stiffness` of `0.5`, the root uses `0.5 × 1.0 = 0.5` and the tip uses `0.5 × 0.1 = 0.05` (the dashed line represents the input pose and the solid line shows displaced hair).

<span id="スカート" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="スカート-裾ほど衝突半径を大きくする" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="skirt-increase-the-collision-radius-toward-the-hem" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

### Skirt: Increase Collision Radius Toward the Hem {#skirt}

To create wider leg-collision clearance at the hem than at the waist, ramp the `Radius` multiplier upward toward the hem.

<SkirtExample style={{display: 'block', width: '100%', maxWidth: '420px', height: 'auto'}} />

- **Example keys**: waist `(0, 1.0)` → hem `(1, 3.0)`
- **Resulting values**: with a base `Radius` of `5 cm`, the collision radius is `5 cm` at the waist and `15 cm` at the hem (blue circles show bone collision radii; orange capsules represent leg colliders). **This does not inflate the skirt geometry itself.**

<span id="カーブの設定" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="setting-up-curves" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

## Setting Up a Curve in the Editor {#setting-up-a-curve}

1. Select the KawaiiPhysics node in the AnimGraph.
2. Expand the target curve under `Physics Settings > Curves` in the Details panel.
3. Add keys in the curve editor and set their position (X) and multiplier (Y) (you can also insert intermediate keys or change interpolation modes).
4. Preview the motion and fine-tune both the base value and the curve together.

![Details panel filtered to Stiffness, showing base Stiffness 0.2 and a downward linear curve from (0, 1) to (1, 0) under Stiffness Rate by Bone Length Rate](/img/editor/stiffness-curve-details-ja.webp)

*Details panel from official sample exhibit 2.6 (Japanese editor UI; `ボーン長割合によるStiffness Rate補正` corresponds to `Stiffness Rate by Bone Length Rate`).*

<span id="カーブ-vs-固定値" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="curve-vs-fixed-value" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

:::tip Recommended Tuning Order
Dial in the overall motion with flat base values first, then add curves only to the parameters where you want root-to-tip variation.
:::

<span id="対応パラメータ" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

## Supported Parameters (6 Curves) {#supported-parameters}

All six curves use the same bone-length ratio × multiplier model:

| Details Panel Name | Target Parameter |
|---|---|
| `Damping Rate by Bone Length Rate` | Damping |
| `Stiffness Rate by Bone Length Rate` | Stiffness |
| `World Damping Location Rate by Bone Length Rate` | World Damping Location |
| `World Damping Rotation Rate by Bone Length Rate` | World Damping Rotation |
| `Radius Rate by Bone Length Rate` | Collision Radius |
| `LimitAngle Rate by Bone Length Rate` | Limit Angle |

For full specifications of the curve properties (`DampingCurveData`, etc.), see [Physics Parameters](/docs/parameters/physics).
