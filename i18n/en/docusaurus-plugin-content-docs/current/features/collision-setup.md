---
title: "Collision Setup"
description: "Configure Sphere, Capsule, Tapered Capsule, Box, Plane, and PhysicsAsset collisions to prevent hair and clothing from penetrating the body."
---

import LegacyReference from '@site/src/components/LegacyReference';

# Collision Setup

<FeatureLead audience="For Artists & TAs" sample="03_Collision (Exhibits 3.1–3.8)">
Place collision shapes that match the head, shoulders, legs, and torso to keep hair and skirts from clipping through the body.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Hair or skirts clip through the shoulders, chest, or thighs during motion',
      solution: 'Place Sphere, Capsule, Box, or other shapes that match each body part to push bones back out to the surface',
    },
    {
      problem: 'Standard equal-radius capsules leave excess gaps along tapered limbs like thighs or forearms',
      solution: 'Use Tapered Capsule (v1.22+) to set each endpoint radius independently, or reuse an existing PhysicsAsset directly',
    },
    {
      problem: 'You want hair and cloth to react to level walls and props without excessive simulation cost',
      solution: 'Choose between accurate sweep-based World Collision and lightweight Simple World Collision (v1.22+) depending on the scene',
    },
  ]}
/>

![Collision system overview](/img/generated/collision-system-overview.svg)

*Examples of collision placement and how each shape is used across the body (diagram labels are in Japanese).*

## Collision Types {#collision-types}

Choose the shape that best approximates the body part from the five basic collision types. For the full list of properties and defaults for each shape, see [Collision Parameters](/docs/parameters/collision).

<DocVideo
  src="/video/sample/collision-shapes.mp4"
  poster="/video/sample/collision-shapes.jpg"
  alt="Four-way split recording of chains pushed by Sphere, Capsule, Box, and Plane collisions"
  caption="Official sample exhibits 3.1, 3.2, 3.4, and 3.5: top row shows Sphere and Capsule, bottom row shows Box and Plane. Each chain is pushed along the surface of its collision shape."
/>

### Sphere {#sphere}

Best suited for spherical areas such as the head, shoulders, and chest.

![Sphere and capsule collision example](/img/collision-example.webp)

### Capsule {#capsule}

Best suited for cylindrical areas such as arms, legs, and the torso (the animation above also demonstrates capsule collisions).

### Tapered Capsule Collision {#tapered-capsule}

<VersionBadge>v1.22+</VersionBadge>

A capsule with independently configurable radii at both ends, ideal for limbs whose thickness tapers from root to tip. It avoids the common issue where an equal-radius capsule fits one end tightly while leaving a large gap at the other.

1. Add an entry under `Collision > Tapered Capsule Collision`.
2. Select the target bone in `Driving Bone`.
3. Adjust the two endpoint radii with `Radius0` (shape-local +Z end) and `Radius1` (−Z end).
4. Adjust the center-to-center distance between both ends with `Length`.

<DocFigure
  src="/img/generated/preview-tapered-shape-en.svg"
  alt="Separate endpoint radii and center-to-center Length"
  caption="Relationship between Radius0 (+Z side), Radius1 (−Z side), and center-to-center distance (Length)."
  maxWidth={420}
/>

<DocVideo
  src="/video/sample/tapered-capsule.mp4"
  poster="/video/sample/tapered-capsule.jpg"
  alt="Vertical blue Capsule and Tapered Capsule moving left and right with chains; the Capsule chain follows a straight side while the Tapered Capsule chain is pushed further outward near the thicker bottom"
  caption="Official sample exhibit 3.3: the standard Capsule (left) pushes the chain along a straight side, while the Tapered Capsule (right) pushes it along the sloped, wider bottom surface."
/>

<details>
<summary>Tapered Capsule shape notes</summary>

With strong tapers, contact surfaces should not be assumed to match Chaos geometry identically. In addition, if `Length` is short enough that one endpoint sphere completely encloses the other, the shape collapses to the larger sphere. See the [shape reference](/docs/parameters/collision#tapered-capsule) for the exact rule.

</details>

### Plane {#plane}

Used to stop bones against flat surfaces such as floors, walls, or a character's back.

### Box {#box}

A rectangular box collision shape, well suited for boxy body parts, equipment, props, or architectural geometry.

![Box Limits](/img/features/box-limits.webp)

*Example of rectangular collision using Box Limits.*

<details>
<summary>Common shape properties and C++ definition (FCollisionLimitBase / FBoxLimit)</summary>

```cpp
UPROPERTY()
TArray<FBoxLimit> BoxLimits;
```

**`FBoxLimit` properties:**

| Property | Type | Default | Description |
|---|---|---|---|
| `DrivingBone` | `FBoneReference` | - | Bone that the collision shape follows |
| `OffsetLocation` | `FVector` | `(0, 0, 0)` | Position offset from the Driving Bone |
| `OffsetRotation` | `FRotator` | `(0, 0, 0)` | Rotation offset from the Driving Bone (range -360 to 360) |
| `Extent` | `FVector` | `(5, 5, 5)` | Box half-extents along each axis |

`DrivingBone`, `OffsetLocation`, and `OffsetRotation` are shared across all collision shapes (`FCollisionLimitBase`). `FSphericalLimit` adds `Radius` (default `5`) and `LimitType` (`Inner` / `Outer`); `FCapsuleLimit` adds `Radius` (default `5`) and `Length` (default `10`).

</details>

## Collision Generation from PhysicsAsset {#physicsasset}

You can automatically convert collision bodies defined in an existing PhysicsAsset into KawaiiPhysics collision shapes.

![PhysicsAsset for Limits](/img/features/physicsasset-limits.png)

*Example of collision shapes generated automatically from a PhysicsAsset.*

### Usage {#usage}

1. Select the KawaiiPhysics node.
2. Assign an existing PhysicsAsset to **Physics Asset for Collision** (`PhysicsAssetForLimits`).
3. Its bodies are automatically imported as KawaiiPhysics collisions.

<DocVideo
  src="/video/sample/physics-asset-limits.mp4"
  poster="/video/sample/physics-asset-limits.jpg"
  alt="Two running characters side by side: without collision the raised thigh clips through the skirt; with PhysicsAssetForLimits the skirt is pushed forward by the legs"
  caption="Official sample exhibit 3.7: without collision (left) the thigh clips through the skirt; with a leg-only PhysicsAsset (PA_03_07_LegLimits, right) the skirt is pushed outward by the legs."
/>

:::warning Bodies on the simulated bones are imported too
`PhysicsAssetForLimits` imports every body in the asset without distinguishing whether it belongs to the bones simulated by this node. Assigning a PhysicsAsset that includes bodies on the hips, spine, or skirt bones directly to a skirt node will push the simulated bones out against themselves. Prepare a dedicated PhysicsAsset with those bodies removed (exhibit 3.7 keeps only the leg bodies).
:::

### Benefits {#benefits}

- Reuse existing PhysicsAssets to cut down manual collision authoring.
- Maintain consistent body collision across the entire character.

## World Collision (Colliding with Level Meshes) {#world-collision}

Enabling `bAllowWorldCollision` (**Allow World Collision**) performs accurate sweep tests against meshes in the level. While precise, it adds significant physics overhead.

<DocVideo
  src="/video/sample/world-collision.mp4"
  poster="/video/sample/world-collision.jpg"
  alt="Two chains swinging identically: with World Collision disabled the chain passes through an orange box; with it enabled the chain catches and stops on the box"
  caption="Official sample exhibit 3.8: disabled (left) passes straight through the box; enabled (right) catches and stops on the box."
/>

For lightweight collisions with walls and furniture, consider [Simple World Collision](/docs/features/simple-world-collision) (v1.22+, official sample `03_Collision` exhibits 3.9–3.12), which avoids per-bone sweeps. For detailed parameters, see [Collision Parameters](/docs/parameters/collision#world-collision).

## Adding Collisions and Bone Following {#adding-collision}

1. Select the KawaiiPhysics node.
2. Add elements to **Spherical Limits**, **Capsule Limits**, **Tapered Capsule Limits**, **Box Limits**, or **Planar Limits**.
3. Assign the bone to follow in **Driving Bone**.
4. Adjust offsets and dimensions while checking the viewport.

### Driving Bone {#driving-bone}

Each collision shape follows the motion of its assigned `Driving Bone`.

```text
upperarm_r (Driving Bone)
    ↓ Follows
[Capsule Collision] → Hair stops here
```

To generate opposite-side collisions automatically from one authored side, see [Mirror Data Table for Collision](/docs/features/collision-mirroring). To share body collisions across separate meshes, see [Shared Collision](/docs/features/shared-collision).

## Inside vs Outside {#inside-vs-outside}

For Sphere collisions, `Limit Type` controls whether bones are pushed outside the sphere or constrained inside it.

### Inside (Inner Limit) {#inside-inner-limit}

Keeps bones **inside** the sphere. Useful for preventing hair or accessories from straying too far from the head or body.

### Outside (Outer Limit) {#outside-outer-limit}

Keeps bones **outside** the sphere (default). Used for standard body collision so hair and clothing do not penetrate shoulders or the torso.

![Limit Type comparison](/img/generated/collision-limit-type.svg)

*Difference between Inner (inside limit) and Outer (outside limit).*

## Combining Multiple Shapes {#combining-multiple-shapes}

Production characters typically combine multiple shapes—for example, Spheres for the head, Capsules or Tapered Capsules for arms and legs, and a PhysicsAsset around the skirt.

![Combining multiple collision shapes](/img/generated/collision-multi-shape-setup.svg)

*Practical collision setup combining multiple shapes across the upper body and skirt.*

## Performance Considerations {#performance-considerations}

Each additional collision shape increases evaluation cost. Keep collision counts to the minimum needed and approximate complex anatomy with a small number of simple shapes. See [Performance](/docs/advanced/performance) for further guidance.

<LegacyReference redirect targets={{"mirror-data-table-for-collision": "/en/docs/features/collision-mirroring", "mirror-prerequisites": "/en/docs/features/collision-mirroring#mirror-prerequisites", "mirror-setup": "/en/docs/features/collision-mirroring#mirror-setup", "mirror-check-result": "/en/docs/features/collision-mirroring#mirror-check-result", "mirror-adjust": "/en/docs/features/collision-mirroring#mirror-adjust", "mirror-troubleshooting": "/en/docs/features/collision-mirroring#mirror-troubleshooting", "mirror-details-configuration": "/en/docs/features/collision-mirroring#mirror-details-configuration", "mirror-details-existing-collisions": "/en/docs/features/collision-mirroring#mirror-details-existing-collisions", "mirror-details-shape-notes": "/en/docs/features/collision-mirroring#mirror-details-shape-notes"}} to="/en/docs/features/collision-mirroring" label="Mirror Data Table for Collision" />

## Related UE documentation {#ue-docs}

- [Physics Asset Editor](https://dev.epicgames.com/documentation/en-us/unreal-engine/physics-asset-editor-in-unreal-engine) — Overview of PhysicsAssets and editing collision shapes for Skeletal Meshes (UE 5.8).
- [Mirroring Animation](https://dev.epicgames.com/documentation/en-us/unreal-engine/mirroring-animation-in-unreal-engine) — Creating a Mirror Data Table, left/right bone mappings, and Mirror Axis configuration (UE 5.8).
