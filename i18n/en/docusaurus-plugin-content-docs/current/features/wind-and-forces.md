---
sidebar_position: 3
title: "Wind and External Forces"
description: "Guide to configuring and combining Wind Directional Source, SimpleExternalForce, and Gravity in KawaiiPhysics."
---

# Wind and External Forces

<FeatureLead audience="For Artists & TAs" sample="04_Forces (Exhibits 4.1, 4.2, 4.9)">
Combine level wind (Wind Directional Source), steady directional pushes (SimpleExternalForce), and Gravity to drive natural motion in hair and clothing.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Hair and cloth need to blow in the same direction as level foliage (SpeedTree) and UE Cloth',
      solution: 'Simply enable bEnableWind to integrate directly with Wind Directional Sources placed in the level',
    },
    {
      problem: 'You want to quickly add steady gravity or a constant directional push',
      solution: 'Enter a vector in Gravity or SimpleExternalForce under the Force category for immediate results',
    },
    {
      problem: 'You need periodic swells, sudden gusts, or tip-weighted wind effects',
      solution: 'Add External Force Presets or Procedural Wind (v1.22+)—all active forces are summed automatically',
    },
  ]}
/>

## Choosing the Right Force Feature

| Goal | Feature to Use | Notes |
|---|---|---|
| Match level wind (Cloth / SpeedTree) | `bEnableWind` (this page) | Quickest setup; use the [Wind preset](/docs/features/external-force-presets) if you need a bone-length curve |
| Create waves, organic fluctuation, and gusts | [Procedural Wind](/docs/features/procedural-wind) <VersionBadge>v1.22+</VersionBadge> | Self-contained cycles, ripples, and gusts without a level wind actor |
| Apply a steady directional push | `SimpleExternalForce` (this page) | Use [Basic / Curve presets](/docs/features/external-force-presets) for timed pushes or curves |
| Apply gravity | `Gravity` (this page) | See [Custom Gravity](/docs/advanced/custom-gravity) for Character gravity tracking or wall-walking |

## Wind Directional Source (Level Wind Integration) {#wind-directional-source}

KawaiiPhysics can read strength and direction directly from Unreal Engine's **Wind Directional Source**. Sharing the same wind actor with Cloth and SpeedTree keeps the entire scene visually cohesive.

1. Place a **Wind Directional Source** in your level.
2. Enable `bEnableWind` in the KawaiiPhysics node's `Force` category.
3. Tune how strongly bones react with `WindScale`.
4. Optionally add directional variation using `WindDirectionNoiseAngle` (v1.21+).

| Property | Type | Default | Description |
|---|---|---|---|
| `bEnableWind` | `bool` | `false` | Enables influence from Wind Directional Sources |
| `WindScale` | `float` | `1.0` | Wind influence multiplier (when `bEnableWind` is enabled) |
| `WindDirectionNoiseAngle` | `float` | `0.0` | Random angular noise added to wind direction in degrees (when `bEnableWind` is enabled) |

![Wind noise OFF](/img/features/wind-noise-off.webp)

*With `WindDirectionNoiseAngle = 0` (no noise). Official sample exhibit 4.9 varies the Wind Directional Source's `Speed` over time via a Level Sequence to show changing wind strength.*

:::tip For finer wind control
Use the `Wind` preset under `External Forces` ([External Force Presets](/docs/features/external-force-presets)) to modulate wind from root to tip, or [Procedural Wind](/docs/features/procedural-wind) to author periodic swells and gusts directly on the node.
:::

## SimpleExternalForce (Direct Property)

Setting `SimpleExternalForce` (`FVector`) under `Force > External Force` pushes bones steadily in that direction. Toggle `bUseWorldSpaceSimpleExternalForce` (default `true`) to interpret the vector in world space or component space.

![A chain with SimpleExternalForce set to (0, 15, 0) pushed to the right and resting at an angle](/img/sample/simple-external-force.webp)

*Official sample exhibit 4.2: `SimpleExternalForce = (0, 15, 0)` applies a steady rightward push, holding the chain at a constant angle.*

For periodic impulses, time-varying curves, explosions, or jump drafts, use [External Force Presets](/docs/features/external-force-presets) (Basic, Curve, etc.).

<details>
<summary>Internal math and C++ example (SimpleExternalForce)</summary>

Each step adds `SimpleExternalForce * DeltaTime` to bone position. Because KawaiiPhysics uses Verlet integration, that displacement carries into the next step's velocity, acting as a continuous push in the specified direction.

```cpp
Node->SimpleExternalForce = FVector(100, 0, 0); // Steady push along +X
Node->bUseWorldSpaceSimpleExternalForce = true;
```

</details>

## Gravity

`Gravity` (`FVector`) in the `Force` category applies gravity to simulated bones. **The default is `(0, 0, 0)` (no gravity)**, so set a value explicitly whenever you want gravity to act.

| Property | Type | Default | Description |
|---|---|---|---|
| `Gravity` | `FVector` | `(0, 0, 0)` | Gravity vector (e.g., `(0, 0, -980)` for downward gravity) |
| `bUseDefaultGravityZProjectSetting` | `bool` | `false` | Multiplies by the project setting's `DefaultGravityZ` |
| `bUseWorldSpaceGravity` | `bool` | `true` | Interprets gravity in world space (`false` for component space) |
| `bUseLegacyGravity` | `bool` | `false` | Compatibility mode matching v1.19 and earlier (AdvancedDisplay; leave `false` for new setups) |

![Two horizontal chains: Gravity 0 stays horizontal while Gravity (0, 0, -2940) sags downward](/img/sample/gravity.webp)

*Official sample exhibit 4.1: `Gravity = 0` (left) stays horizontal, while `(0, 0, -2940)` (right) sags diagonally downward (tripled from `-980` because sag is subtle at the default `Stiffness = 0.05`).*

For wall-walking, zero-G buoyancy, or following UE 5.3+ Character custom gravity, see [Custom Gravity](/docs/advanced/custom-gravity).

### Use Legacy Gravity {#legacy-gravity}

<VersionBadge>Moved to AdvancedDisplay in v1.22</VersionBadge>

`bUseLegacyGravity` is a compatibility toggle for preserving the sag of assets tuned in v1.19 or earlier. Leave it set to **`false`** for all new setups (the official sample has no exhibit for this property).

<details>
<summary>Gravity integration differences and C++ example</summary>

- `false` (default): Adds `Gravity * dt` to velocity (AnimDynamics-compatible method).
- `true` (legacy): Adds `0.5 * Gravity * dt^2` directly to position (v1.19 and earlier method).

```cpp
// Standard downward gravity
Node->Gravity = FVector(0, 0, -980.0f);
```

</details>

## Force Composition & Runtime Control

All active forces are summed together and applied to the simulated bones:

```text
Final Force = Gravity + Wind + SimpleExternalForce + all ExternalForce presets
```

![Force composition](/img/generated/external-forces-composition.svg)

*How Gravity, Wind, and ExternalForce presets combine before being applied to physics bones.*

To modify forces dynamically during gameplay, use [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library) (`BlueprintThreadSafe`), or fire one-shot impacts via `AddExternalForcesToComponent(..., bIsOneShot = true)`. See [Runtime Control](/docs/advanced/runtime-control) for full workflows.

<details>
<summary>C++ runtime control example (SetWindScale / SetGravity)</summary>

```cpp
// Modulate wind scale with a sine wave (via node reference)
float WindStrength = 1.0f + FMath::Sin(GetWorld()->GetTimeSeconds()) * 0.5f;
KawaiiPhysics = UKawaiiPhysicsLibrary::SetWindScale(KawaiiPhysics, WindStrength);

// Update gravity direction
KawaiiPhysics = UKawaiiPhysicsLibrary::SetGravity(KawaiiPhysics, FVector(0, 0, -980.0f));
```

</details>
