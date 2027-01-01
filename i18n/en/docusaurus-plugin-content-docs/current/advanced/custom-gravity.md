---
sidebar_position: 3
title: "Custom Gravity"
description: "Customize gravity direction and strength in KawaiiPhysics for wall-walking, zero-gravity space, underwater buoyancy, and per-part setups."
---

# Custom Gravity

<FeatureLead audience="For Artists, TAs & Programmers">
Change the gravity vector's direction and strength freely to create wall-walking, zero-gravity space, underwater buoyancy, or distinct gravity per body part.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'When a character walks on walls or explores curved planets, hair and cloth still droop toward world-down',
      solution: 'Track Character custom gravity automatically with the Gravity preset, or update gravity direction dynamically at runtime',
    },
    {
      problem: 'You need zero-G floating in space or gentle upward buoyancy underwater',
      solution: 'Set Gravity to (0, 0, 0) or a gentle upward vector for instant zero-G or buoyancy effects',
    },
    {
      problem: 'Hair should hang downward normally while feathers or ribbons float upward',
      solution: 'Split parts into separate KawaiiPhysics nodes and assign each node its own Gravity vector',
    },
  ]}
/>

![Custom gravity directions](/img/generated/custom-gravity-directions.svg)

*How changing the Gravity vector alters motion across normal gravity, wall-walking, zero-G, and underwater buoyancy (diagram labels are in Japanese).*

## Choosing Between the Two Approaches

| Goal | Feature to Use | Characteristics |
|---|---|---|
| Fixed custom direction, zero-G, buoyancy, or custom runtime updates | **AnimNode `Gravity` property** (`Force` category) | Simple vector input; changeable at runtime via `SetGravity` |
| Follow UE 5.3+ Character custom gravity and `GravityScale` | **`FKawaiiPhysics_ExternalForce_Gravity` preset** (`External Forces` array) | Automatically stays in sync with `CharacterMovementComponent` |

## 1. Using the AnimNode Gravity Property

`Gravity` (`FVector`, in `cm/s²`) under the `Force` category **defaults to `(0, 0, 0)` (zero gravity)**. Set it explicitly whenever you want gravity to act (standard Earth gravity is `(0, 0, -980)`).

- **`bUseWorldSpaceGravity`** (default `true`): Interprets `Gravity` in world space when `true`, or component space when `false`.
- **`bUseDefaultGravityZProjectSetting`**: When enabled, multiplies `Gravity` by the absolute value of the project's `DefaultGravityZ`, letting you specify a unit direction like `(0, 0, -1.0)`.

### Switching Gravity Direction at Runtime

To update gravity during gameplay for wall-walking or gravity zones, call **`SetGravity`** (`BlueprintThreadSafe`) on [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library). For how to grab an AnimGraph node reference via `ConvertToKawaiiPhysics` and pass the updated vector, see [Runtime Control](/docs/advanced/runtime-control).

<details>
<summary>C++ example: configuring Gravity and runtime SetGravity</summary>

```cpp
// Downward (cm/s²)
Node->Gravity = FVector(0, 0, -980.0f);

// Forward
Node->Gravity = FVector(980.0f, 0, 0);

// Diagonal downward
Node->Gravity = FVector(0.5f, 0, -0.5f).GetSafeNormal() * 980.0f;

// Align with the character's local down direction at runtime (e.g., wall-walking)
FVector CharacterDown = -Character->GetActorUpVector();
KawaiiPhysics = UKawaiiPhysicsLibrary::SetGravity(KawaiiPhysics, CharacterDown * 980.0f);
```

</details>

## 2. Following Character Gravity Automatically (Gravity Preset)

To follow the custom gravity direction and `GravityScale` of UE 5.3+ `CharacterMovementComponent` automatically, add the **Gravity preset** (`FKawaiiPhysics_ExternalForce_Gravity`) to the node's `External Forces` array.

- `bUseCharacterGravityDirection = true`: Follows the Character's gravity direction.
- `bUseCharacterGravityScale = true`: Applies the Character's `GravityScale`.

For full behavior details and v1.22 changes, see [External Force Presets (Gravity)](/docs/features/external-force-presets#gravity-v122).

<details>
<summary>C++ example: FKawaiiPhysics_ExternalForce_Gravity</summary>

```cpp
FKawaiiPhysics_ExternalForce_Gravity GravityForce;
GravityForce.bUseCharacterGravityDirection = true;  // Follow Character gravity direction
GravityForce.bUseCharacterGravityScale = true;      // Use Character GravityScale
```

</details>

## Scene-by-Scene Recipes

| Scene | Recommended Setup |
|---|---|
| **Wall-walking character** | Pass `-WallNormal * 980` to `SetGravity` (or track Character gravity with the Gravity preset) |
| **Outer space (zero-G)** | `Gravity = (0, 0, 0)` (default) |
| **Underwater (buoyancy)** | Set a gentle upward vector such as `Gravity = (0, 0, 300)` |

<details>
<summary>C++ example: wall-walking, zero-G, and underwater buoyancy</summary>

```cpp
// Wall-walking: pull opposite to the wall normal
void UpdateGravity(FVector WallNormal)
{
    KawaiiPhysics = UKawaiiPhysicsLibrary::SetGravity(KawaiiPhysics, -WallNormal * 980.0f);
}

// Outer space (zero gravity)
Node->Gravity = FVector::ZeroVector;

// Underwater (gentle upward buoyancy)
Node->Gravity = FVector(0, 0, 300.0f);
```

</details>

## Applying Different Gravity Per Body Part

To give different body parts their own gravity on the same character, split them across separate KawaiiPhysics nodes and configure `Gravity` independently on each:

```text
AnimGraph
├── KawaiiPhysics (Hair: normal downward gravity)
│   Gravity = (0, 0, -980)
│
└── KawaiiPhysics (Feathers: upward buoyancy)
    Gravity = (0, 0, 200)
```
