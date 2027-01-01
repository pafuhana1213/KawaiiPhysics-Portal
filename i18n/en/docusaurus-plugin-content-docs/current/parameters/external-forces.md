---
sidebar_position: 5
title: "External Forces Parameters"
description: "Reference for KawaiiPhysics gravity, wind (WindDirectionalSource), simple external force, External Force Presets, and filtering tags."
---

# External Forces Parameters

<!-- AUTO-GENERATED: This page is auto-generated from source code -->

<FeatureLead audience="Reference">
Complete parameter specification for applying external forces to a KawaiiPhysics node. For basic setup workflows, see <Link to="/docs/features/wind-and-forces">Wind and External Forces</Link>; for preset-specific parameters, see <Link to="/docs/features/external-force-presets">External Force Presets</Link>.
</FeatureLead>

[View Source (AnimNode_KawaiiPhysics.h)](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## Parameter Quick Reference

| Parameter | Category | Type | Default | Role |
|---|---|---|---|---|
| [`Gravity`](#gravity) | Force | `FVector` | `(0, 0, 0)` | Gravity vector applied to bones |
| [`bUseLegacyGravity`](#buselegacygravity) | Force (Advanced) | `bool` | `false` | Compatibility setting for v1.19 and earlier gravity behavior |
| [`bUseDefaultGravityZProjectSetting`](#busedefaultgravityzprojectsetting) | Force | `bool` | `false` | Multiplies `Gravity` by the absolute value of project `DefaultGravityZ` |
| [`bUseWorldSpaceGravity`](#buseworldspacegravity) | Force | `bool` | `true` | Applies gravity in world space |
| [`bEnableWind`](#benablewind) | Force | `bool` | `false` | Enables influence from `WindDirectionalSource` |
| [`WindScale`](#windscale) | Force | `float` | `1.0` | Influence scale for `WindDirectionalSource` |
| [`WindDirectionNoiseAngle`](#winddirectionnoiseangle) | Force | `float` | `0.0` | Random noise angle applied to wind direction (degrees) |
| [`SimpleExternalForce`](#simpleexternalforce) | External Force | `FVector` | `(0, 0, 0)` | Steady push force applied every step |
| [`bUseWorldSpaceSimpleExternalForce`](#buseworldspacesimpleexternalforce) | External Force | `bool` | `true` | Applies simple external force in world space |
| [`ExternalForces`](#externalforces) <VersionBadge>v1.16+</VersionBadge> | External Force | `TArray<FInstancedStruct>` | — | Array of Instanced Struct external force presets |
| [`CustomExternalForces`](#customexternalforces-experimental) <VersionBadge variant="experimental">Experimental</VersionBadge> | External Force | `TArray<TObjectPtr<UKawaiiPhysics_CustomExternalForce>>` | — | Array of Blueprint / C++ custom external force objects |
| [`KawaiiPhysicsTag`](#kawaiiphysicstag) | Tag | `FGameplayTag` | — | Filtering tag for external forces and runtime control APIs |

---

## Gravity

### Gravity

<ParamMeta type="FVector" defaultValue="(0, 0, 0)" displayName="Gravity" category="Force" />

Gravity vector applied to bones. See [Wind and External Forces](/docs/features/wind-and-forces) for recordings.

```cpp
// Apply downward gravity (cm/s^2)
Gravity = FVector(0, 0, -980.0f);

// When bUseDefaultGravityZProjectSetting = true, specify only the direction;
// the magnitude is multiplied by the project setting's DefaultGravityZ (absolute value)
Gravity = FVector(0, 0, -1.0f);
```

### bUseLegacyGravity

<ParamMeta type="bool" defaultValue="false" displayName="Use Legacy Gravity" category="Force (AdvancedDisplay)" />

Compatibility flag matching the gravity calculation of v1.19 and earlier. Leave set to `false` for new setups (moved to AdvancedDisplay in v1.22; see [Wind and External Forces (Legacy Gravity)](/docs/features/wind-and-forces#legacy-gravity)).

| Value | Formula |
|---|---|
| `false` | AnimDynamics-compatible (adds `Gravity * dt` to velocity, then updates position) |
| `true` | Legacy-compatible (adds `0.5 * Gravity * dt^2` directly to position) |

### bUseDefaultGravityZProjectSetting

<ParamMeta type="bool" defaultValue="false" displayName="Use Project Setting Gravity" category="Force" />

Multiplies the `Gravity` vector by the absolute value of the project setting `DefaultGravityZ`.

### bUseWorldSpaceGravity

<ParamMeta type="bool" defaultValue="true" displayName="World Space Gravity" category="Force" />

Treats gravity in world space (`false` uses component space).

---

## Wind (WindDirectionalSource Integration)

### bEnableWind

<ParamMeta type="bool" defaultValue="false" displayName="Enable Wind" category="Force" />

Enables receiving external force influence from `WindDirectionalSource` actors in the level.

### WindScale

<ParamMeta type="float" defaultValue="1.0" displayName="Wind Scale" category="Force" />

Active when `bEnableWind == true`. Scales the strength of `WindDirectionalSource` wind, useful for matching Cloth and SpeedTree in the same level.

### WindDirectionNoiseAngle

<ParamMeta type="float" defaultValue="0.0" range="0.0 or higher (degrees)" displayName="Wind Direction Noise" category="Force" />

Active when `bEnableWind == true`. Random angular noise (degrees) added to wind direction to soften mechanical-looking sway.

![Wind External Force](/img/features/wind-externalforce.png)

*Integration example with Wind Directional Source.*

---

## Simple External Force

### SimpleExternalForce

<ParamMeta type="FVector" defaultValue="(0, 0, 0)" displayName="Simple External Force" category="Force|External Force" />

Pushes bones in an arbitrary direction. Every step, `SimpleExternalForce * DeltaTime` is added to bone positions; with Verlet integration this displacement carries into velocity and acts as a steady directional push (see [Wind and External Forces](/docs/features/wind-and-forces)).

### bUseWorldSpaceSimpleExternalForce

<ParamMeta type="bool" defaultValue="true" displayName="World Space External Force" category="Force|External Force" />

Treats `SimpleExternalForce` in world space.

---

## External Force Presets

### ExternalForces

<ParamMeta type="TArray<FInstancedStruct>" displayName="External Force Presets (Instanced Struct)" category="Force|External Force" since="v1.16.0+" />

Array of external force presets (Basic, Curve, Gravity, Procedural Wind, etc.). Custom presets can be extended in C++.

### CustomExternalForces (Experimental)

<ParamMeta type="TArray<TObjectPtr<UKawaiiPhysics_CustomExternalForce>>" displayName="CustomExternalForces(EXPERIMENTAL)" category="Force|External Force" />

<VersionBadge variant="experimental">Experimental</VersionBadge> Object-based array for adding custom presets from Blueprint or C++.

:::warning
Because this feature is experimental, behavior may be unstable. It may not work properly unless you click the AnimNode or compile the Animation Blueprint.
:::

<details>
<summary>View C++ declarations, preset UI screenshots, and demo</summary>

```cpp
UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Force|External Force",
    meta = (BaseStruct = "/Script/KawaiiPhysics.KawaiiPhysics_ExternalForce", ExcludeBaseStruct))
TArray<FInstancedStruct> ExternalForces;

UPROPERTY(EditAnywhere, BlueprintReadWrite, Instanced, Category = "Force|External Force",
    meta=(DisplayName="CustomExternalForces(EXPERIMENTAL)"))
TArray<TObjectPtr<UKawaiiPhysics_CustomExternalForce>> CustomExternalForces;
```

![External Force Preset System](/img/generated/external-force-presets.svg)

*Preset types and application flow. (Diagram labels are in Japanese.)*

![External Force Settings 1](/img/features/externalforce-settings1.png)

![External Force Settings 2](/img/features/externalforce-settings2.png)

![External Force Demo](/img/features/externalforce-demo.webp)

*Example of controlling sway with External Force presets.*

</details>

---

## Tag, AnimNotify & Runtime API

### KawaiiPhysicsTag

<ParamMeta type="FGameplayTag" displayName="Filtering Tag" category="Tag" />

GameplayTag used to filter target nodes when applying external forces or calling runtime APIs.

![Filter Tag](/img/features/filter-tag.png)

```cpp
// Apply external forces using a tag
FGameplayTagContainer FilterTags;
FilterTags.AddTag(FGameplayTag::RequestGameplayTag("KawaiiPhysics.Hair"));
UKawaiiPhysicsLibrary::AddExternalForcesOnComponent(MeshComp, ExternalForces, Owner, FilterTags);
```

### AnimNotify & Runtime Control Integration

- **AnimNotify** <VersionBadge>v1.17.0+</VersionBadge>: Trigger external forces at specific timings during animations ([AnimNotify guide](/docs/features/animnotify)).
- **Blueprint / C++ API**: Dynamically add or remove forces with `AddExternalForceWithExecResult`, `AddExternalForcesOnComponent`, and `RemoveExternalForcesOnComponent` ([Runtime Control](/docs/advanced/runtime-control) / [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library#external-force-api)).

<details>
<summary>View AnimNotify and Blueprint node examples</summary>

![AnimNotifyState External Force](/img/features/animnotify-externalforce.webp)

*Applying an external force via AnimNotifyState.*

![Blueprint Nodes](/img/features/bp-externalforce-nodes.png)

*Blueprint nodes for controlling external forces.*

</details>

## Related Pages

- [Wind and External Forces](/docs/features/wind-and-forces) — Introductory guide to wind, gravity, and external forces
- [External Force Presets](/docs/features/external-force-presets) — Details of Basic / Curve / Gravity / Wind presets
- [Custom Gravity](/docs/advanced/custom-gravity) — Customizing gravity direction
- [AnimNotify](/docs/features/animnotify) — Controlling external forces during animation
