---
sidebar_position: 1
title: "Parameters Overview"
description: "Complete parameter reference for KawaiiPhysics. Physics, collision, limits, and external force settings."
---

# Parameters Overview

<!-- AUTO-GENERATED: This page is auto-generated from source code -->

<FeatureLead audience="Reference">
An index and quick reference of all configurable parameters on the KawaiiPhysics node. For task-oriented tuning workflows, see the <Link to="/docs/guides">Guides Overview</Link>.
</FeatureLead>

## Parameter Categories

<DocCardGrid columns={2}>
  <DocCard
    to="/docs/parameters/physics"
    eyebrow="Physics"
    title="Physics Parameters"
    description="Damping, Stiffness, angle limits, simulation space, bone chain configuration, subdivision, warm-up, and curves."
  />
  <DocCard
    to="/docs/parameters/collision"
    eyebrow="Collision"
    title="Collision Parameters"
    description="Sphere, capsule, tapered capsule, box, and plane limits; Data Asset / PhysicsAsset loading; World and Shared Collision."
  />
  <DocCard
    to="/docs/parameters/limits"
    eyebrow="Limits"
    title="Limits Parameters"
    description="Bone Constraint (inter-bone distance constraints), Sync Bone (movement sync), angle limits, and limits Data Assets."
  />
  <DocCard
    to="/docs/parameters/external-forces"
    eyebrow="External Forces"
    title="External Force Parameters"
    description="Gravity, wind (WindDirectionalSource), simple external force, External Force Presets, and filtering tags."
  />
</DocCardGrid>

<details>
<summary>View parameter category overview map</summary>

![Parameter category map](/img/generated/parameter-categories-map.svg)

*An overview of the main parameters organized into four categories: Physics / Collision / Limits / External Forces. (Diagram labels are in Japanese.)*

</details>

## Commonly Used Parameters Quick Reference

| Parameter | Reference Page | Type | Default | Role |
|---|---|---|---|---|
| `RootBone` | [Physics Parameters](/docs/parameters/physics#rootbone) | `FBoneReference` | — | Parent of the bone chain to apply physics |
| `Damping` | [Physics Parameters](/docs/parameters/physics#damping) | `float` | `0.1` | How quickly sway settles (damping coefficient) |
| `Stiffness` | [Physics Parameters](/docs/parameters/physics#stiffness) | `float` | `0.05` | How strongly bones return to the animated pose |
| `Radius` | [Physics Parameters](/docs/parameters/physics#radius) | `float` | `3.0` | Bone collision radius (UI name: Collision Radius) |
| `LimitAngle` | [Physics Parameters](/docs/parameters/physics#limitangle) | `float` | `0.0` | Conical rotation limit angle in degrees (`0` = unlimited) |
| `Gravity` | [External Force Parameters](/docs/parameters/external-forces#gravity) | `FVector` | `(0, 0, 0)` | Gravity direction and strength |

## Management with Data Assets and Presets

Depending on what you need to reuse, you can store settings in assets and share them across multiple AnimNodes or Animation Blueprints.

| Asset | What It Stores | Details |
|---|---|---|
| `UKawaiiPhysicsLimitsDataAsset` | Sphere, capsule, tapered capsule, box, and plane collision limits plus the editing Skeleton (does not store node settings such as `Damping`, `Stiffness`, or `Gravity`) | [Data Assets](/docs/features/data-assets) |
| `UKawaiiPhysicsBoneConstraintsDataAsset` | Bone pair settings for Bone Constraint | [BoneConstraintsDataAsset](/docs/features/data-assets#boneconstraintsdataasset) |
| `UKawaiiPhysicsPresetDataAsset` | Complete node physics and simulation settings | [Settings Presets](/docs/features/settings-presets) |
| External Force Presets | External force definitions such as Basic, Curve, Gravity, and Procedural Wind | [External Force Presets](/docs/features/external-force-presets) |
