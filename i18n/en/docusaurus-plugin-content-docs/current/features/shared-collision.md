---
sidebar_position: 10
title: "Shared Collision"
description: "Share computed body collision shapes across KawaiiPhysics nodes on the same character, separate meshes, or ChildActors."
---

# Shared Collision

<FeatureLead since="v1.21+" audience="For Artists, TAs & Programmers" sample="05_Advanced (Exhibit 5.7)">
Shares body collision shapes (Sphere, Capsule, Box, and Plane) computed by one KawaiiPhysics node with other meshes or ChildActors in the same character hierarchy.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Duplicating and syncing identical body collisions across separate hair, jacket, and skirt meshes is error-prone',
      solution: 'Designate the body node as a Source in one place and have costume nodes subscribe as Targets',
    },
    {
      problem: 'Simulated parts on a separate SkeletalMeshComponent or ChildActor need to collide against the character head and shoulders',
      solution: 'Assign the same GameplayTag within the same Actor family to share collisions even across separate AnimInstances',
    },
    {
      problem: 'Unsure how this differs from Shared Publisher (v1.22+)',
      solution: 'Shared Collision shares hand-authored body shapes between nodes; use Shared Publisher to share level walls or Procedural Wind',
    },
  ]}
/>

<DocVideo
  src="/video/sample/shared-collision.mp4"
  poster="/video/sample/shared-collision.jpg"
  alt="A chain hanging above a running character collides with and drapes over the character's head and shoulders"
  caption="Official sample exhibit 5.7: a chain on a separate mesh (Target) collides against the head and shoulder shapes published by the character node (Source) using the same tag."
/>

## How It Works (Source / Target)

Each node acts as either a **Source (publisher)** or a **Target (subscriber)** linked by `SharedCollisionGroupTag`. Sharing is scoped to the top-most Actor in the attach hierarchy (the Actor family), allowing parent→child, child→parent, and cross-AnimInstance sharing on the same Actor.

![Shared Collision sharing concept](/img/generated/shared-collision-concept.svg)

*The body mesh (Source) publishes computed collision shapes, and the costume mesh (Target) reads them with the matching GroupTag (diagram labels are in Japanese).*

## Setup

1. On the **Source node**, expand `Limits > Shared Collision` and enable `bSharedCollisionSource` (**Publish Collision**).
2. Assign a GameplayTag to `SharedCollisionGroupTag` (**Group Tag**).
3. On each **Target node**, enable `bUseSharedCollision` (**Use Shared Collision**) and assign the same `SharedCollisionGroupTag`.

### Settings (`Limits > Shared Collision`)

| Property | Type | Default | Description & Conditions |
|---|---|---|---|
| `bSharedCollisionSource` | `bool` | `false` | Publishes this node's collisions to the same Actor family (Source) |
| `bUseSharedCollision` | `bool` | `false` | Consumes collisions published by Sources (Target). Editable only when `!bSharedCollisionSource` (mutually exclusive) |
| `SharedCollisionGroupTag` | `FGameplayTag` | - | Tag identifying the shared group (editable when `bSharedCollisionSource \|\| bUseSharedCollision`) |

:::warning Evaluation Order & One-Frame Latency
To use same-frame data inside a single AnimGraph, place the **Source node so it evaluates before the Target node**. If the Target evaluates first—or across separate AnimInstances—tick order may cause the Target to read the previous frame's data (one-frame latency).
:::

## For Programmers: Internals, CVars & Blueprint API

<details>
<summary>Under the hood & CVar tuning (URO / LOD support)</summary>

Shared data is managed by `UKawaiiPhysicsSharedCollisionSubsystem` (a World-scoped subsystem) keyed by `(Actor family root, group tag)`. Sources publish in world space via a lock-free double buffer, and Targets merge all Sources in the same group at read time, transforming shapes into their own simulation space. Initialization runs on the GameThread (`PreUpdate`), keeping parallel worker-thread evaluation safe.

**Console variables (prefix `a.AnimNode.KawaiiPhysics.SharedCollision.`):**

| CVar | Default | Meaning |
|---|---|---|
| `ReadMaxAge` | `10` (frames) | Published data older than this is ignored on read. Increase when URO or LOD thins out evaluation |
| `CleanupMaxAge` | `60` (frames) | Grace period (in frames) before an unused slot is freed |
| `InitRetryThreshold` | `60` (retries) | Target initialization retries before emitting a warning log |
| `CleanupInterval` | `1.0` (sec) | Interval between cleanup passes |

</details>

<details>
<summary>Runtime control from Blueprint (UKawaiiPhysicsLibrary)</summary>

You can switch Source, Target, and group tags at runtime (changes safely re-initialize on the next frame).

| Function | Description |
|---|---|
| `Set/Get Shared Collision Source` | Enable/disable or query whether this node acts as a Source |
| `Set/Get Use Shared Collision` | Enable/disable or query whether this node acts as a Target |
| `Set/Get Shared Collision Group Tag` | Set or get the shared group tag |

See [KawaiiPhysics Library](/docs/api/kawaiiphysics-library) for full details.

</details>

## Sample & Related Pages

- **Official Sample**: `Content/KawaiiPhysicsSample/Examples/05_Advanced` Exhibit 5.7 (in v1.21.0 samples: `Samples/4-Advanced/4-9/`)
- [Kawaii Physics Shared Publisher](/docs/features/shared-publisher) — For sharing nearby walls/props (Simple World Collision) or Procedural Wind
- [Collision Setup](/docs/features/collision-setup) / [Collision Parameters](/docs/parameters/collision) / [Data Assets](/docs/features/data-assets)
