---
sidebar_position: 4
title: "Runtime Control"
description: "Dynamically control KawaiiPhysics Alpha, external forces, parameters, TimeScale, and resets at runtime via Blueprint, C++, and AnimNotify."
---

# Runtime Control

<FeatureLead since="v1.17+ (API refreshed in v1.22)" audience="For TAs & Programmers" sample="06_Runtime (Exhibit 6.9)">
Use `UKawaiiPhysicsLibrary` to thread-safely control physics strength (Alpha), external forces, simulation parameters, `TimeScale`, and resets at runtime.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'You need to disable physics during cutscenes or specific actions, or blow hair back on damage impact',
      solution: 'Component-level batch APIs (SetAlphaOnComponent / AddExternalForcesOnComponent) control matching GameplayTag nodes in a single call',
    },
    {
      problem: 'When an animation is slowed down for a slow-motion shot, physics sway still runs at normal speed and looks disconnected',
      solution: 'Match the v1.22+ TimeScale parameter to your animation playback rate so sway slows down naturally in sync',
    },
    {
      problem: 'Hair or clothing explodes on teleport or respawn',
      solution: 'Combine ResetDynamics with Warm Up to resume cleanly from a settled pose',
    },
  ]}
/>

![Runtime control flow](/img/generated/runtime-control-flow.svg)

*Overview of updating parameters, Alpha, external forces, and resets starting from either a node reference or a SkeletalMeshComponent (diagram labels in Japanese).*

## Choosing a Control Method

Functions in `UKawaiiPhysicsLibrary` are marked `BlueprintThreadSafe`, so they can be called safely from AnimGraph node functions and animation worker threads.

| Goal | Recommended Approach |
|---|---|
| Toggle physics (Alpha) or add forces across a component (optionally filtered by GameplayTag) | `*OnComponent` batch functions (`SetAlphaOnComponent`, `AddExternalForcesOnComponent`) |
| Fine-tune gravity, wind, damping, or reset on a specific node | Node-reference (`FKawaiiPhysicsReference`) setters and `ResetDynamics` |
| Tie changes to animation frames or motion intervals | [AnimNotify / AnimNotifyState](/docs/features/animnotify) |
| Temporarily scale sway without altering base settings | [Settings Multiplier](/docs/features/settings-multipliers) / [Transient-Effect API](/docs/api/transient-effects) |

---

## 1. Enable / Disable via Alpha {#alpha}

There is no per-node boolean enable switch. Instead, control physics blend strength with **Alpha (`0.0` = physics OFF / `1.0` = physics ON)**, using `FilterTags` to narrow targets by [KawaiiPhysicsTag](/docs/parameters/external-forces).

<Tabs>
<TabItem value="bp" label="Blueprint">

1. Reference the target `SkeletalMeshComponent`.
2. Call **`Set Alpha on Component`** (v1.22+) and pass an `Alpha` between `0.0` and `1.0`.
3. To target specific body parts only, add tags such as `KawaiiPhysics.Hair` to `Filter Tags`.

</TabItem>
<TabItem value="cpp" label="C++">

```cpp
#include "KawaiiPhysicsLibrary.h"

FGameplayTagContainer FilterTags;
FilterTags.AddTag(FGameplayTag::RequestGameplayTag(TEXT("KawaiiPhysics.Hair")));

// 0.0 = physics OFF (original animation pose), 1.0 = physics ON
UKawaiiPhysicsLibrary::SetAlphaOnComponent(
    GetMesh(),
    0.0f,
    FilterTags,
    /*bFilterExactMatch=*/ false
);
```

</TabItem>
</Tabs>

:::note v1.22.0 Renames (Deprecated APIs)
In v1.22.0, `SetAlphaToComponent` and `GetAlphaFromComponent` were deprecated in favor of **`SetAlphaOnComponent`** and **`GetAlphaOnComponent`**. The legacy names still work for compatibility, but new code should use `*OnComponent`.
:::

- **Animation-driven control**: Use [AnimNotifyState: Set Alpha](#animnotifystate-setalpha).
- **Debug bulk disable**: Run `a.AnimNode.KawaiiPhysics.Enable 0` to disable all KawaiiPhysics nodes globally ([Console Variables](/docs/advanced/console-variables)).

---

## 2. Dynamic External Forces

External forces are added as `FInstancedStruct` values ([External Force Presets](/docs/features/external-force-presets)). Use **`bIsOneShot = true`** for explosions or hit impacts, and `bIsOneShot = false` for sustained environmental forces (such as wind volumes or updrafts) that you later remove with `RemoveExternalForcesOnComponent`.

<DocVideo
  src="/video/sample/external-force-volume.mp4"
  poster="/video/sample/external-force-volume.jpg"
  alt="A character riding a moving platform enters a pink trigger volume; their hair blows straight upward inside the volume and settles back down upon leaving"
  caption="Official sample Exhibit 6.9: Entering the volume calls AddExternalForcesOnComponent with an upward force (Basic × 100), and leaving calls RemoveExternalForcesOnComponent."
/>

<Tabs>
<TabItem value="bp" label="Blueprint">

**Batch add to a component (simple from the game thread)**

1. Build an external-force preset (e.g. `KawaiiPhysics_ExternalForce_Basic`) using `Make Instanced Struct`.
2. Call **`Add External Forces on Component`** with `Mesh Comp`, `External Forces`, `Owner` (typically `Self`), and `Filter Tags`.
3. When removing a sustained force, call **`Remove External Forces on Component`** with the same `Owner`.

</TabItem>
<TabItem value="cpp" label="C++">

```cpp
// Batch add and remove per component (v1.22+ recommended names)
UKawaiiPhysicsLibrary::AddExternalForcesOnComponent(
    GetMesh(),
    ExternalForces, // TArray<FInstancedStruct>
    this,           // Owner (key used for removal)
    FilterTags,
    /*bFilterExactMatch=*/ false,
    /*bIsOneShot=*/ false
);

// Remove by Owner when no longer needed
UKawaiiPhysicsLibrary::RemoveExternalForcesOnComponent(
    GetMesh(),
    this,
    FilterTags,
    /*bFilterExactMatch=*/ false
);
```

</TabItem>
</Tabs>

:::note v1.22.0 Renames
`AddExternalForcesToComponent` and `RemoveExternalForcesFromComponent` were deprecated in favor of **`AddExternalForcesOnComponent`** and **`RemoveExternalForcesOnComponent`**. Single-node `AddExternalForce` is also deprecated in favor of `AddExternalForceWithExecResult` (which exposes an `ExecResult` pin). Legacy names remain functional for backward compatibility.
:::

---

## 3. Getting a Node Reference and Updating Parameters

To change per-node settings such as gravity, wind, or `PhysicsSettings`, first obtain an `FKawaiiPhysicsReference`. Each setter returns the same `FKawaiiPhysicsReference`, allowing clean method chaining.

<Tabs>
<TabItem value="bp" label="Blueprint">

1. Bind an **Anim Node Function** (such as `On Update`) on the KawaiiPhysics node in your AnimGraph.
2. Inside the function, call **`Convert to Kawaii Physics`** (or the Pure variant) to convert `FAnimNodeReference` into `FKawaiiPhysicsReference`.
3. Chain setters such as `Set Gravity` or `Set Physics Settings`.

*To gather references across a component or AnimInstance, you can also use `Collect Kawaii Physics Nodes From Component` or `Collect Kawaii Physics Nodes From Anim Instance`.*

</TabItem>
<TabItem value="cpp" label="C++">

```cpp
// Convert FAnimNodeReference to a KawaiiPhysics node reference
EAnimNodeReferenceConversionResult Result;
FKawaiiPhysicsReference KawaiiPhysics =
    UKawaiiPhysicsLibrary::ConvertToKawaiiPhysics(Node, Result);

// Chain dynamic updates to gravity, wind, and physics settings
KawaiiPhysics = UKawaiiPhysicsLibrary::SetGravity(KawaiiPhysics, FVector(0, 0, -980.0f));
KawaiiPhysics = UKawaiiPhysicsLibrary::SetWindScale(KawaiiPhysics, 2.0f);
KawaiiPhysics = UKawaiiPhysicsLibrary::SetEnableWind(KawaiiPhysics, true);

FKawaiiPhysicsSettings Settings = UKawaiiPhysicsLibrary::GetPhysicsSettings(KawaiiPhysics);
Settings.Damping = 0.2f;
Settings.Stiffness = 0.1f;
KawaiiPhysics = UKawaiiPhysicsLibrary::SetPhysicsSettings(KawaiiPhysics, Settings);
```

</TabItem>
</Tabs>

:::note If Changes Are Not Reflected
Dynamic updates such as `SetPhysicsSettings` take effect every frame only when `bUpdatePhysicsSettingsInGame` (default `true`) is enabled on the node. Disabling it saves a small amount of overhead, but runtime parameter changes will not be applied.
:::

<details>
<summary>Common Parameter Functions (see UKawaiiPhysicsLibrary for the full list)</summary>

| Function | Purpose |
|---|---|
| `SetGravity` / `GetGravity` | Gravity vector |
| `SetEnableWind` / `SetWindScale` | Wind toggle and scale |
| `SetPhysicsSettings` / `GetPhysicsSettings` | Batch update Damping, Stiffness, Radius, etc. |
| `SetDummyBoneLength` | Tip dummy-bone length (automatically schedules re-init) |
| `SetBoneSubdivisionCount` | Bone subdivision count (automatically schedules re-init) |
| `SetTeleportDistanceThreshold` / `SetTeleportRotationThreshold` | Teleport detection thresholds |
| `SetAllowWorldCollision` | Toggle world collision |
| `SetLimitsDataAsset` | Swap collision Data Asset |

For the complete function reference, see [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library).

</details>

---

## 4. Slowing Down or Speeding Up Physics Time (TimeScale) {#timescale}

<VersionBadge>v1.22+</VersionBadge>

When only the animation is slowed down (such as during slow-motion gameplay or cinematics), setting the node's [TimeScale](/docs/parameters/physics#timescale) to the same rate keeps physics sway naturally synchronized with the animation.

| Method | Best For | Overview |
|---|---|---|
| **AnimBP pin** | Values computed every frame inside the AnimBP | Expose the `TimeScale` pin in Details and bind a variable (clamped to `0.01`–`10`) |
| **Node property API** | Switching a specific node from gameplay events | Use `SetNodeFloatProperty` with `"TimeScale"` (no dedicated setter) |
| **Sequencer** | Matching cutscene slow motion | Add a float variable with **Expose to Cinematics** on the Actor BP, read it in the AnimBP, and wire it to the `TimeScale` pin |

<Tabs>
<TabItem value="bp" label="Blueprint (Node Property API)">

Call `Set Node Float Property` with `Property Name = "TimeScale"` and `Value = 0.25`. (`Get Node Float Property` returns the stored value as set; evaluation clamps the effective value to `0.01`–`10`.)

</TabItem>
<TabItem value="cpp" label="C++ (Node Property API)">

```cpp
EKawaiiPhysicsAccessResult Result;
KawaiiPhysics = UKawaiiPhysicsLibrary::SetNodeFloatProperty(
    Result, KawaiiPhysics, TEXT("TimeScale"), 0.25f
);
```

</TabItem>
</Tabs>

- **Versus `CustomTimeDilation`**: An Actor's `CustomTimeDilation` also slows AnimBP playback, double-slowing an animation you have already slowed. Use `TimeScale` when you only want physics sway to match the animation speed.
- **Stopping physics**: `TimeScale` cannot be `0` (minimum `0.01`). To turn off physics, set [Alpha](#alpha) to `0` (which blends back to the animation pose).
- **Excluded from presets**: `TimeScale` is classified as `RuntimeOnly`, so applying a [preset](/docs/features/settings-presets#runtime-only) never overwrites its runtime value. The [Sequencer Settings Multiplier track](/docs/features/sequencer) does not modify `TimeScale` either.

For property access rules, see [Node Properties and Presets API](/docs/api/runtime-properties#details-property-access).

---

## 5. Resetting State (ResetDynamics)

Resets the simulation back to its initial state after teleports, respawns, or abrupt animation cuts.

<Tabs>
<TabItem value="bp" label="Blueprint">

Inside an Anim Node Function, call `Convert to Kawaii Physics (Pure)` and, when valid, execute **`Reset Dynamics`**.

</TabItem>
<TabItem value="cpp" label="C++">

```cpp
bool bOk = false;
FKawaiiPhysicsReference Ref;
UKawaiiPhysicsLibrary::ConvertToKawaiiPhysicsPure(Node, Ref, bOk);
if (bOk)
{
    UKawaiiPhysicsLibrary::ResetDynamics(Ref);
}
```

</TabItem>
</Tabs>

:::note Warm Up on Reset
When `bUseWarmUpWhenResetDynamics` (default `true`) is enabled and `WarmUpFrames` is `1` or higher, resetting runs `WarmUpFrames` of warm-up even if `bNeedWarmUp` is `false`, ensuring physics resumes from a settled state.
:::

---

## 6. Event Integration

### AnimNotify / AnimNotifyState {#animnotify}

<VersionBadge>v1.17+ / v1.20+ / v1.22+</VersionBadge>

To trigger forces or blend overrides directly on an animation timeline, use the dedicated AnimNotify / AnimNotifyState classes (see [AnimNotify](/docs/features/animnotify) for details):

| Class | Type | Behavior |
|---|---|---|
| `AnimNotify_KawaiiPhysicsAddExternalForce` | AnimNotify | Applies an external force once at the trigger frame (OneShot) |
| `AnimNotifyState_KawaiiPhysicsAddExternalForce` | AnimNotifyState | Applies an external force over the interval (added on Begin, removed on End) |
| `AnimNotifyState_KawaiiPhysicsSetAlpha` | AnimNotifyState | Controls the physics blend ratio (Alpha) over the interval |

### AnimNotifyState: Set Alpha {#animnotifystate-setalpha}

Controls the physics blend ratio during an animation using a float curve or constant value (internally setting component Alpha).

```text
Animation Timeline:
[=======================================]
     [--Set Alpha: 0.0 -> 1.0--]
     ↑                        ↑
     Start (Physics OFF)      End (Physics ON)
```

Useful for suppressing physics during specific motions or smoothly blending in and out around cutscenes.

<details>
<summary>C++ Example: Applying an Impact from a Gameplay Event (e.g. Damage)</summary>

```cpp
// Apply a one-shot external force preset when taking damage
void AMyCharacter::OnDamageReceived(float Damage, FVector HitDirection)
{
    // Build an FKawaiiPhysics_ExternalForce_Basic, wrap it in an FInstancedStruct,
    // and apply it with AddExternalForcesOnComponent(..., /*bIsOneShot=*/ true).
}
```

See the [UKawaiiPhysicsLibrary Reference](/docs/api/kawaiiphysics-library) for full signatures.

</details>
