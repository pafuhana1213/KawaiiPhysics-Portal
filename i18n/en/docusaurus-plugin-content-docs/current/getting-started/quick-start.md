---
sidebar_position: 3
title: "Quick Start"
description: "Get started with KawaiiPhysics in 5 minutes. Basic setup from adding an AnimGraph node to previewing physics."
---

# Quick Start

<FeatureLead audience="Beginners" sample="01_BoneChain (Exhibit 1.1)">
Follow these 5 steps to place a KawaiiPhysics node in your AnimGraph, assign a Root Bone, tune basic settings, and preview swaying hair or clothing on your character.
</FeatureLead>

## Prerequisites

- A project with the KawaiiPhysics plugin enabled (see [Installation](/docs/getting-started/installation) if not yet installed)
- A character with a Skeletal Mesh
- An Animation Blueprint for the character

## Get Swaying in 5 Steps

### Step 1: Open the Animation Blueprint

Open the Animation Blueprint of the character you want to apply physics to and switch to the **AnimGraph** tab.

### Step 2: Add a Kawaii Physics Node

Right-click in an empty area of the AnimGraph, add a **Kawaii Physics** node, and connect it into your pose flow.

![KawaiiPhysics node in AnimGraph](/img/animgraph-example.jpg)

### Step 3: Set the Root Bone

1. Select the Kawaii Physics node.
2. Type `Root Bone` in the Details panel search box.
3. Set **Root Bone** to the **parent bone** of the bone chain you want to sway.

![Details panel filtered to Root Bone, showing Torus001 assigned under Bones with Additional Root Bones below](/img/editor/root-bone-details-ja.webp)

*Details panel from official sample exhibit 1.1 (Japanese editor UI). `Torus001`, the parent of the chain, is assigned as Root Bone.*

:::tip
Physics is not applied to the Root Bone itself—only to **its child bones and below**. To animate hair, assign the parent bone of the hair chains (such as `head`).
:::

### Step 4: Adjust Basic Parameters

Type `Physics Settings` in the Details panel search box and start by adjusting these three parameters:

| Parameter | Role | Starting Range |
|---|---|---|
| **Damping** | Decay rate (higher settles faster) | `0.1` – `0.3` |
| **Stiffness** | Return strength (higher keeps original pose) | `0.05` – `0.2` |
| **World Damping Location** | Suppresses sway from character movement (higher sways less) | `0.5` – `0.8` |

![Details panel filtered to Physics Settings, showing Damping 0.1, Stiffness 0.05, World Damping Location 0.8, World Damping Rotation 0.8, Radius 3.0 cm, Limit Angle Mode Cone, and Limit Angle 0.0 degrees](/img/editor/physics-settings-details-ja.webp)

*Default values shown (Japanese editor UI). Compare each parameter's visual effect in the [Adjusting the Sway](/docs/features/physics-setup) videos.*

### Step 5: Preview the Motion

Play an animation or move the character in the Animation Blueprint preview viewport to verify the physics behavior.

![KawaiiPhysics preview](/img/intro-demo.webp)

## Next Steps

<DocCardGrid columns={3}>
  <DocCard
    to="/docs/getting-started/basic-concepts"
    eyebrow="Understand the architecture"
    title="Basic Concepts"
    description="See how bone chains, physics settings, collisions, curves, and external forces fit together."
    cta="Learn more →"
  />
  <DocCard
    to="/docs/features/physics-setup"
    eyebrow="Dial in the feel"
    title="Adjusting the Sway"
    description="Compare Damping and Stiffness videos and use per-part recipes to refine the motion."
    cta="Open tuning guide →"
  />
  <DocCard
    to="/docs/features/collision-setup"
    eyebrow="Stop clipping"
    title="Collision Setup"
    description="Prevent hair and skirts from clipping through the body using collider shapes and PhysicsAssets."
    cta="Configure collisions →"
  />
</DocCardGrid>

For a complete specification of every property, see the [Parameters Overview](/docs/parameters/overview).
