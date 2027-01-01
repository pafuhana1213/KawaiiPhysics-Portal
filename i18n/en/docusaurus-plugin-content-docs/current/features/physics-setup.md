---
sidebar_position: 2
title: "Adjusting the Sway"
---

# Adjusting the Sway

<FeatureLead audience="Artists & Technical Artists" sample="02_PhysicsSettings (Exhibits 2.1–2.11)">
A practical tuning guide covering the core parameters (Damping, Stiffness, Radius), character-movement damping, angle limits, and teleport protection to achieve the exact motion feel you want.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Hair or cloth keeps swaying forever, or feels too stiff and barely moves',
      solution: 'Balance Damping (how quickly motion settles) and Stiffness (how strongly it returns to the animated pose)',
    },
    {
      problem: 'Character locomotion makes physics flail wildly, or a part needs to bend only along one direction',
      solution: 'Control locomotion inertia with World Damping / SkelCompMoveScale and constrain bending with Limit Angle (Cone / Per Axis)',
    },
    {
      problem: 'Hair or skirts explode on the frame a character teleports or respawns',
      solution: 'Configure Teleport thresholds so sudden single-frame jumps in location or rotation are ignored by physics',
    },
  ]}
/>

## 1. Damping — How Quickly Motion Settles

Gradually decays bone velocity. **Higher values settle faster; lower values keep swaying longer.**

<ParamMeta type="float" defaultValue="0.1" range="Typical: 0.1–0.3" category="Physics Settings" />

<DocVideo
  src="/video/sample/damping.mp4"
  poster="/video/sample/damping.jpg"
  alt="Characters run with Damping 0.02, 0.1 and 0.5; only the twin tails at 0.02 bounce widely to the sides"
  caption="Official sample exhibit 2.1: Left (0.02) bounces widely and keeps swinging; right (0.5) settles rapidly."
/>

- **Higher**: Settles quickly (calmer, heavier motion)
- **Lower**: Keeps swaying longer (lighter, livelier motion)

## 2. Stiffness — Return Force Toward the Input Pose

Controls how strongly bones pull back toward the original animation pose. **Higher values stay stiffer (closer to the pose); lower values feel softer and sway wider.**

<ParamMeta type="float" defaultValue="0.05" range="Typical: 0.05–0.2" category="Physics Settings" />

<DocVideo
  src="/video/sample/stiffness.mp4"
  poster="/video/sample/stiffness.jpg"
  alt="Characters run with Stiffness 0, 0.05 and 0.3; the hair keeps its shape better at higher values"
  caption="Official sample exhibit 2.2: From left (0) to right (0.3), higher values preserve the animated pose more strongly."
/>

- **Higher**: Stiffer with smaller sway amplitude
- **Lower**: Softer with larger sway amplitude

## 3. Radius — Collision Thickness

The collision sphere radius around each simulated bone.

<ParamMeta type="float" defaultValue="3.0 cm" category="Physics Settings" />

![Radius concept](/img/generated/radius-concept.svg)

*Conceptual diagram. Actual behavior depends on collider placement and parameters.*

- **Higher**: Reacts to colliders earlier (thicker, less likely to penetrate)
- **Lower**: Fits into tighter gaps, but can slip through colliders more easily

## 4. Character Movement Influence (World Damping / Move Scale) {#world-damping}

Controls how much of the character's (`SkeletalMeshComponent`) movement and rotation is suppressed from driving sway. **Higher values sway less during movement**: `1.0` follows rigidly (no inertial sway), while `0.0` feeds 100% of movement into physics.

<ParamMeta type="float" defaultValue="0.8" range="0.0–1.0" category="Physics Settings" />

<DocVideo
  src="/video/sample/world-damping-location.mp4"
  poster="/video/sample/world-damping-location.jpg"
  alt="Hanging chains oscillate left and right identically; WorldDampingLocation 0 swings above the pivot, 0.8 lags gently, and 1 hangs straight down while following"
  caption="Official sample exhibit 2.3: Left (0) swings far upward, center (default 0.8) trails naturally, and right (1) hangs straight down with no inertial lag."
/>

`WorldDampingRotation` (default `0.8`) works the same way for character rotation.

### Scaling Movement Per Axis (`SkelCompMoveScale`)

Scales how much component-space translation along each axis (X / Y / Z) affects simulation. Setting an axis to `0` ignores movement along that axis completely.

<DocVideo
  src="/video/sample/skel-comp-move-scale.mp4"
  poster="/video/sample/skel-comp-move-scale.jpg"
  alt="Hanging chains oscillate left and right; SkelCompMoveScale with Y=0 hangs straight down, default sways normally, and Y=5 swings dramatically"
  caption="Official sample exhibit 2.10: Under Y-axis oscillation, left (1, 0, 1) ignores it, center (1, 1, 1) behaves normally, and right (1, 5, 1) amplifies the swing."
/>

<span id="limit-angle" hidden />

## Angle Limits — Controlling the Bend Range {#angle-limits}

To cap excessive bending or restrict motion to specific directions, configure `LimitAngleMode` under `PhysicsSettings`.

| `LimitAngleMode` | Best For | Key Setting |
|---|---|---|
| **`Cone`** | Capping excessive sway in all directions equally | Set max angle in `LimitAngle` (`0` = unlimited) |
| **`Per Axis`** | Hinge-like single-axis sway or one-sided bend limits | Set per-axis Min / Max in `PerAxisLimitAngle` |

### Cone (Conical Limit)

Restricts how many degrees a bone may bend away from the input pose in any direction. `0` disables the limit.

<DocVideo
  src="/video/sample/limit-angle.mp4"
  poster="/video/sample/limit-angle.jpg"
  alt="Hanging chains oscillate identically; LimitAngle 0 swings horizontally, 10 stays nearly vertical, and 30 stops at a moderate diagonal"
  caption="Official sample exhibit 2.5: Left (0, unlimited) swings all the way sideways, center (10) stays nearly straight down, and right (30) stops at an angle."
/>

### Per Axis (Axis-Specific Limits)

<VersionBadge>v1.22+</VersionBadge>

<DocVideo
  src="/video/sample/per-axis-limit-angle.mp4"
  poster="/video/sample/per-axis-limit-angle.jpg"
  alt="Under a rotating external force, Cone 60 rotates all around, hinge swings left and right only, and one-sided swings right and stops at straight down"
  caption="Official sample exhibit 2.11: Left (Cone 60) swings in a full circle, center (Y locked, Z ±60) acts as a left-right hinge, and right (Y locked, Z 0–60) bends to one side only."
/>

**Setup Steps**

1. Switch `LimitAngleMode` to `Per Axis`.
2. Click **Lock** on any axis you want to freeze (sets both `Min` and `Max` to `0`).
3. For one-sided bending, set either `Min` or `Max` to `0`.
4. Check the bend boundaries and direction in the AnimBP preview; if it bends the opposite way, invert the signs and swap `Min` / `Max` (e.g., `0–60` → `-60–0`).

:::warning Watch the Different Meaning of `0`
In `Per Axis` mode, `0` means **locked (cannot rotate)**—the opposite of `Cone` mode where `LimitAngle = 0` means unlimited. See [PerAxisLimitAngle](/docs/parameters/physics#peraxislimitangle) for details.
:::

## Preventing Teleport Explosions (Teleport) {#teleport}

When a character teleports or respawns, sudden displacement can fling hair and clothing across the screen. Whenever single-frame movement exceeds `TeleportDistanceThreshold`, KawaiiPhysics skips applying that displacement to the simulation.

<ParamMeta type="float" defaultValue="300 cm" category="Physics Settings" />

<DocVideo
  src="/video/sample/teleport-distance.mp4"
  poster="/video/sample/teleport-distance.jpg"
  alt="On every teleport, the chain with Threshold 300 swings violently while Threshold 50 hangs straight down undisturbed"
  caption="Official sample exhibit 2.7: Teleporting 120 cm every 3 seconds. Left (50) ignores the jump and stays calm; right (default 300) swings violently."
/>

- **Lower value**: Ignores smaller teleports (keep it larger than your character's maximum normal single-frame speed such as dashing).
- **Rotation snaps**: `TeleportRotationThreshold` (degrees, default `10`, `0` to disable) handles sudden orientation snaps the same way (official sample exhibit 2.8).

<details>
<summary>Teleport Detection Change in v1.22.0 (TimeScale & High Frame Rates)</summary>

Starting in v1.22.0, teleport detection measures **displacement since the immediately preceding frame**. Even when [TimeScale](/docs/parameters/physics#timescale) is lowered or the game runs above `TargetFramerate` (producing frames without a physics substep), accumulated multi-frame motion will no longer trigger false teleport resets during normal turns as could happen under v1.21 fixed substepping.

</details>

## Starter Tuning Recipes by Body Part

Start by establishing the overall feel with `Damping` and `Stiffness`, then layer in collisions and curves as needed.

| Part | Damping | Stiffness | Intended Feel |
|---|---|---|---|
| **Hair (Long)** | Low (`0.1`) | Low (`0.05`) | Soft and lively |
| **Skirt** | Medium (`0.15`) | Medium (`0.1`) | Holds silhouette without over-swaying (+ collision) |
| **Tail** | Medium (`0.15`) | Low–Medium | Smooth and supple |
| **Accessory (Rigid)** | High (`0.3`) | High (`0.2`) | Small, quick settle |

:::tip
To vary sway or collision thickness between root and tip, modulate each parameter with a **curve** (see [Curve Editor](/docs/features/curve-editor)).
:::

## Related Pages

- [Basic Concepts](/docs/getting-started/basic-concepts) — Architecture and terminology
- [Bone Chain Setup](/docs/features/bone-chain) — Choosing which bones sway
- [Curve Editor](/docs/features/curve-editor) — Root-to-tip multiplier curves
- [Physics Parameters (Reference)](/docs/parameters/physics) — Full types, defaults, and ranges
