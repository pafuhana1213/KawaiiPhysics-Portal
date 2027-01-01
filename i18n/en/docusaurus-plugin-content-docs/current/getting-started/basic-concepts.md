---
sidebar_position: 4
title: "Basic Concepts"
description: "How KawaiiPhysics works and an overview of its five core building blocks: bone chains, physics parameters, collision, curves, and external forces."
---

# Basic Concepts

<FeatureLead audience="Beginners & Artists">
Understand how KawaiiPhysics computes lightweight bone sway and how its five core configuration building blocks fit together.
</FeatureLead>

## Architecture & Data Flow

KawaiiPhysics does not rely on general-purpose physics engines like PhysX or Chaos; instead, it uses a custom lightweight algorithm to simulate bone motion. It runs as a single node inside the AnimGraph, taking an input pose and outputting the simulated pose.

![Architecture and data flow](/img/generated/architecture-dataflow.svg)

*Position of the KawaiiPhysics node inside the AnimGraph and its internal processing flow (diagram labels are in Japanese).*

## The 5 Core Building Blocks

Setting up KawaiiPhysics breaks down into five main stages:

<DocCardGrid columns={2}>
  <DocCard
    to="/docs/features/bone-chain"
    eyebrow="1. Choose what sways"
    title="Bone Chains"
    description="Automatically detect child bones from a Root Bone and exclude unwanted branches with Exclude Bones."
    cta="Configure bone chains →"
  />
  <DocCard
    to="/docs/features/physics-setup"
    eyebrow="2. Shape the motion feel"
    title="Physics Parameters"
    description="Tune Damping (settling speed), Stiffness (return force), Radius (thickness), and angle limits."
    cta="Adjust the sway →"
  />
  <DocCard
    to="/docs/features/collision-setup"
    eyebrow="3. Prevent body clipping"
    title="Collision"
    description="Use sphere, capsule, tapered capsule, box, and plane shapes, PhysicsAssets, or world collisions."
    cta="Set up collisions →"
  />
  <DocCard
    to="/docs/features/curve-editor"
    eyebrow="4. Vary from root to tip"
    title="Curves"
    description="Smoothly modulate stiffness, collision radius, and other parameters along the bone chain length."
    cta="Open Curve Editor guide →"
  />
  <DocCard
    to="/docs/features/wind-and-forces"
    eyebrow="5. Add environmental forces"
    title="Wind & External Forces"
    description="Apply gravity, Wind Directional Source, Procedural Wind, and AnimNotify-driven gusts."
    cta="Configure wind & forces →"
  />
</DocCardGrid>

For a complete specification of all properties, see the [Parameters Overview](/docs/parameters/overview).
