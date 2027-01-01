---
title: "Simple World Collision"
description: "Automatically gather nearby walls, props, and floor Simple Collision to keep hair and clothing from clipping through the environment."
---

import LegacyReference from '@site/src/components/LegacyReference';

# Simple World Collision

<FeatureLead id="when-to-use" since="v1.22+" audience="For Artists & TAs" sample="03_Collision (Exhibits 3.9–3.12)">
Automatically gathers existing Simple Collision from nearby walls, furniture, and floors to prevent hair and clothing from clipping through level objects.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Hair or skirt hems clip through corridor walls or chairs when characters stand close or sit down',
      solution: 'Pushes simulated bones back out along the surfaces of nearby Static Mesh shapes for natural environment contact',
    },
    {
      problem: 'Authoring and tuning custom collision shapes manually for every prop and wall in a level is impractical',
      solution: 'Reuses the Simple Collision already present on level geometry—just enable it on the node',
    },
    {
      problem: 'Traditional sweep-based World Collision is accurate but too expensive to leave on everywhere',
      solution: 'Uses lightweight push-out from gathered shapes, with optional ground detection and nearby character collisions',
    },
  ]}
/>

<DocVideo
  src="/video/sample/simple-world-collision.mp4"
  poster="/video/sample/simple-world-collision.jpg"
  alt="With Simple World Collision off a chain passes through a box; with it on the chain is pushed out around the box"
  caption="Official sample exhibit 3.9: off (left) passes straight through the box; on (right) is pushed back along the box surface."
/>

## Enable in 5 Steps {#basic-setup}

As long as nearby walls and props have **Simple Collision** and a **Block** response to the simulated mesh's Object Type, setup takes five steps:

1. Open `Collision > Simple World Collision` on the Kawaii Physics node.
2. Enable `Use Simple World Collision`.
3. Confirm `Source` is set to `Local`.
4. Play the level (PIE).
5. Move the character slowly toward a box or wall and verify that simulated bones push out along its surface.

### Main Settings and Defaults {#details-main-settings-and-defaults}

| Setting | Default | Purpose & Tuning Guide |
|---|---|---|
| `Use Simple World Collision` | `false` | Turns the feature on or off |
| `Gather Interval` | `0.2` s | How often nearby obstacles are re-gathered (lower it if fast movement lags behind; `0` gathers every frame) |
| `Override Gather Radius` / `Gather Radius` | `false` / `200 cm` | Enable to limit the gather radius manually (automatic mesh-bounds calculation works well by default) |
| `Ground Collision` | `true` | Represents the floor as a thin box to prevent ground clipping when crouching or lying down |
| `Skeletal Mesh Collision` | `None` | Choose `Bounding Box` or `Physics Asset` to collide against other characters or creatures |

<details>
<summary>Additional settings (Source, Object Types, Convex Shape)</summary>

| Setting | Default | Description |
|---|---|---|
| `Source` | `Local` | Where shapes are gathered. Normally `Local` (gathered by this node); use `Shared` or `Auto` when sharing across meshes |
| `Object Types` | Empty | Object Types to gather. When empty, defaults to `WorldStatic` and `WorldDynamic` |
| `Convex Shape` | `Convex Hull` | How convex shapes (cylinders, cones, etc.) are approximated: `Convex Hull`, `Bounding Box`, `Bounding Sphere`, or `None` |

</details>

## Scene-Specific Adjustments

### Narrowing the Detection Range (Gather Radius)

By default, the gather range is derived automatically from mesh bounds. Enable `Override Gather Radius` to tighten the range if distant objects are being gathered unnecessarily or to reduce overhead.

<DocVideo
  src="/video/sample/simple-world-collision-gather-radius.mp4"
  poster="/video/sample/simple-world-collision-gather-radius.jpg"
  alt="A chain using automatic gather range rides over an obstacle while a chain with Gather Radius 30 passes through it"
  caption="Official sample exhibit 3.12: automatic range (left, cyan) detects the obstacle; Gather Radius = 30 cm (right, magenta) ignores obstacles outside that radius."
/>

### Supported Geometry (Static Mesh & Convex)

Spheres, boxes, capsules, and Convex Hulls authored as Simple Collision on Static Meshes are used directly.

<DocVideo
  src="/video/sample/simple-world-collision-shapes.mp4"
  poster="/video/sample/simple-world-collision-shapes.jpg"
  alt="Three chains pushed out by a sphere, cylinder, and cone obstacle"
  caption="Official sample exhibit 3.10: left to right—sphere, cylinder (Convex), and cone (Convex). Each chain is pushed out along the obstacle surface."
/>

### Colliding with Other Characters (Skeletal Mesh Collision)

By default (`None`), nearby Skeletal Meshes are ignored. To let hair or clothing react when characters brush past each other, switch `Skeletal Mesh Collision`:

- **`Bounding Box`**: Treats each character as a single box (lightweight, but stops slightly away from the body).
- **`Physics Asset`**: Collides against individual body shapes (more accurate).

<DocVideo
  src="/video/sample/simple-world-collision-skeletal-mesh.mp4"
  poster="/video/sample/simple-world-collision-skeletal-mesh.jpg"
  alt="Three chains showing different contact behavior for None, Bounding Box, and Physics Asset modes"
  caption="Official sample exhibit 3.11: left to right—None (passes through), Bounding Box (stops at the box boundary), and Physics Asset (follows the body contour)."
/>

## Troubleshooting & Limitations {#common-pitfalls}

- **Tunneling through thin walls or during fast motion**: Because this pushes bones out of current shapes without sweeping their motion path, very fast movement can cross thin walls in a single frame. Combine with traditional [World Collision](/docs/parameters/collision#world-collision) where strict sweep collision is required.
- **Not colliding with a Static Mesh**: Verify that the mesh has Simple Collision and its collision response to the simulated mesh's Object Type is **Block** (`Overlap` and `Ignore` are excluded).
- **Landscapes and complex-only floors**: Excluded from normal shape gathering, though enabling `Ground Collision` still detects floors through a separate ground path.

<span id="details-convex-hull-and-ground" hidden />

<details>
<summary>Technical details (Convex fallback, ground trace, and PhysicsAsset mode notes)</summary>

- **Gathering criteria & updates**: Only components matching `Object Types` with a `Block` response to the owning SkeletalMeshComponent's ObjectType are gathered (when `Override SkelComp Collision Params` is enabled, its ObjectType is used instead). Gathered component transforms are updated every frame.
- **Convex Hull fallback**: If hull data is unavailable or exceeds the Project Settings `Max Convex Planes` limit (default `64`), it automatically falls back to `Bounding Box`.
- **Downward ground trace**: When `Ground Collision` is enabled and no ground data is available from the owning Actor, a downward trace runs. This trace never treats a SkeletalMesh as ground—if it hits a SkeletalMeshComponent, it ignores that component and re-traces (up to 8 times), so ground is never placed on top of another character.
- **Physics Asset mode caveats**: Pose data from nearby SkeletalMeshes may lag by one frame, and animation-driven bone scale is not reflected in shape sizes.

</details>

## Sharing Across Meshes (Shared Publisher) {#details-sharing-and-limitations}

<VersionBadge variant="experimental">Experimental (v1.22)</VersionBadge>

When hair, jackets, and skirts are split across multiple meshes, a [Kawaii Physics Shared Publisher](/docs/features/shared-publisher) can gather nearby collisions once and share the results with every participating node (this is separate from the earlier [Shared Collision](/docs/features/shared-collision) feature).

- **`Shared`**: Uses only the publisher's gathered results (no push-out occurs while the publisher is absent).
- **`Auto`**: Uses shared results while a publisher exists, otherwise falls back to `Local`.
- **`Shared Tag`**: Must match the publisher's `Shared Group Tag` **exactly** (parent tags do not match; leaving it unset falls back to `Local` and logs a warning in development builds).

:::warning Experimental Feature
Shared Publisher is an experimental feature in v1.22 and its settings or behavior may change in future versions. In the editor, `Source` and `Shared Tag` display "(Experimental)".
:::

## For Programmers: Passing Custom Movement Floor Data {#ground-provider}

If your character uses Mover or a custom Movement Component instead of `CharacterMovementComponent`, implementing **`IKawaiiPhysicsGroundProvider`** lets you pass cached floor information directly into Simple World Collision and avoid extra downward traces.

<DocFigure
  src="/img/generated/artist-ground-flat-transparent.png"
  alt="Left: a ground Box built from floor data. Right: explicit no-ground data removes the ground Box."
  caption="Comparing valid floor data (left) with explicitly reported no-ground state (right), such as while airborne."
  maxWidth={420}
/>

<span id="details-ground-provider" hidden />

<details>
<summary>C++ implementation steps and return value semantics (IKawaiiPhysicsGroundProvider)</summary>

1. Enable `Ground Collision` under Simple World Collision.
2. Implement `IKawaiiPhysicsGroundProvider` on the owning Actor or one of its components (lookup walks from the owning Actor through attachment parents up to 8 levels).
3. Return the `FKawaiiPhysicsGroundHit` already cached by your movement logic from `GetKawaiiPhysicsGround(SkelComp)` (called every frame—do not run extra traces inside it).

| Return Value | Behavior |
|---|---|
| `bNoGround = true` | Removes the ground box immediately without falling back to CharacterMovement or traces (regardless of `bHit`) |
| `bNoGround = false`, `bHit = true` | Uses world-space `Location` and `Normal` (`Component` is optional) |
| Both `false` | Treated as undetermined; falls back to CharacterMovement `CurrentFloor`, then a downward trace |

Return `bNoGround = true` when movement confirms there is no floor (such as during a jump), which is distinct from leaving both flags `false` (undetermined). Landscape and complex-only floors are also supported through this path.

</details>

## Related Pages

- [Collision Setup (Body Collisions)](/docs/features/collision-setup)
- [Collision Parameters (Reference)](/docs/parameters/collision)
- [Official Samples (Exhibits 3.9–3.12)](/docs/getting-started/feature-samples)

## Related UE documentation {#ue-docs}

- [Simple versus Complex Collision](https://dev.epicgames.com/documentation/en-us/unreal-engine/simple-versus-complex-collision-in-unreal-engine) — Compare shape-based Simple Collision with polygon-based Complex Collision (UE 5.8).

<span id="sharing-and-limitations" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"sharing-and-limitations": "/en/docs/features/simple-world-collision#details-sharing-and-limitations"}} to="/en/docs/features/simple-world-collision#details-sharing-and-limitations" label="Related specifications and usage" />
