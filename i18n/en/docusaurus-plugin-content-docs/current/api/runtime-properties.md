---
title: "UKawaiiPhysicsLibrary — Node Properties and Presets"
description: "Reference for runtime node property read/write APIs, runtime preset application, and threading contracts added in v1.22.0."
---

import LegacyReference from '@site/src/components/LegacyReference';

# UKawaiiPhysicsLibrary — Node Properties and Presets

<FeatureLead since="v1.22.0+" audience="Blueprint / C++ Reference">
Reference for reading and writing properties on running KawaiiPhysics nodes, applying presets at runtime, and invoking feature-specific controls. For asset-editing APIs, see <Link to="/docs/api/editor-library">UKawaiiPhysicsEditorLibrary</Link>; for temporary effects that restore automatically, see <Link to="/docs/api/transient-effects">Transient Effects and Wind</Link>.
</FeatureLead>

## Quick Reference by Task {#when-to-use}

Read and write running node settings from Blueprint—for example, changing hair gravity during a gameplay event and restoring it afterward. Select parts by node tags and use the matching typed Set / Get functions.

| Goal | APIs | Section |
|---|---|---|
| Collect node references from a Component or AnimInstance | `CollectKawaiiPhysicsNodesFromComponent` / `FromAnimInstance` | [Querying Target Nodes](#details-target-selection) |
| Read or write arbitrary node properties (typed / Wildcard) | `SetNode*Property` / `GetNode*Property` | [Typed and Wildcard Property Access](#details-property-access) |
| Overwrite a running node with a preset Data Asset | `ApplyPresetDataAsset` | [Runtime Application](#preset-runtime-preset) |
| Control Simple World Collision, mirrored collision, wind, or temporary effects | Feature-specific APIs | [Presets and Feature Controls](#details-feature-control) |
| Check thread safety and valid call timing | `BlueprintThreadSafe` / GameThread constraints | [Calling Timing](#details-thread-contract) |

---

## Gravity Change Example {#artist-operation}

1. Pass the target mesh and `FilterTags` to `CollectKawaiiPhysicsNodesFromComponent` to obtain node references.
2. Call `GetNodeVectorProperty` with `PropertyName = Gravity` on each reference and store the original value.
3. Pass the new `FVector` to `SetNodeVectorProperty` and check `ExecResult`.
4. When the event ends, pass the stored original value back into the same setter.

:::tip Use transient APIs when automatic restoration is needed
Ordinary property edits do not automatically revert. For effects that should expire and restore cleanly after a duration, use a [Transient Effects API](/docs/api/transient-effects) such as [Settings Multiplier](/docs/features/settings-multipliers).
:::

---

## Changes since v1.21 {#details-changes}

Alpha access, external-force add/remove, typed/wildcard **external-force** property access, and C++ node collection already existed in v1.21. v1.22.0 adds **node-level property access** and APIs for new features (bone subdivision and fixed substepping are existing features).

| Old Name (Deprecated, Still Works) | Recommended Name Since v1.22.0 |
|---|---|
| `SetAlphaToComponent` | `SetAlphaOnComponent` |
| `GetAlphaFromComponent` | `GetAlphaOnComponent` |
| `AddExternalForcesToComponent` | `AddExternalForcesOnComponent` |
| `RemoveExternalForcesFromComponent` | `RemoveExternalForcesOnComponent` |
| `AddExternalForce` | `AddExternalForceWithExecResult` (with `Valid` / `NotValid` exec branches) |

These renames standardize API naming and do not change underlying physics behavior.

---

## Querying Target Nodes {#details-target-selection}

| API | Overview |
|---|---|
| `ConvertToKawaiiPhysics` | Converts an `FAnimNodeReference` to an `FKawaiiPhysicsReference` |
| `CollectKawaiiPhysicsNodesFromAnimInstance` | Populates a `Nodes` reference array from an AnimInstance and returns success (Blueprint-exposed) |
| `CollectKawaiiPhysicsNodesFromComponent` | Collects from the main AnimInstance plus Linked and PostProcess AnimInstances (Blueprint-exposed) |
| `SetAlphaOnComponent` / `GetAlphaOnComponent` | Set applies to all matching nodes; Get reads the first matching node |

`FilterTags` filters by each node's `KawaiiPhysicsTag`. An empty filter collects all nodes, and `bFilterExactMatch` defaults to `false`.

<DocFigure src="/img/features/animnode-functions.png" alt="Existing Warm Up Blueprint passes left and right node references through Convert to Kawaii Physics into Set Need Warm Up" caption="Warm Up example showing how target node references are passed through Convert to Kawaii Physics into setters." />

---

## Typed and Wildcard Property Access {#details-property-access}

The Blueprint `Kawaii Physics` category exposes the following Set / Get pairs. Pass the C++ property's internal `FName` (not its editor display name) as `PropertyName`, and always inspect `ExecResult`.

| Value Type | Shared API Name Stem (`Set...` / `Get...`) |
|---|---|
| `bool` / `int32` / `float` | `NodeBoolProperty` / `NodeIntProperty` / `NodeFloatProperty` |
| `FVector` / `FRotator` / `FTransform` | `NodeVectorProperty` / `NodeRotatorProperty` / `NodeTransformProperty` |
| `FName` / `FGameplayTag` | `NodeNameProperty` / `NodeGameplayTagProperty` |
| Type connected to the pin | `NodeWildcardProperty` |

<details>
<summary>Eligible properties, automatic re-initialization, and Wildcard C++ contract</summary>

- **Eligible properties**: Only properties declared on `FAnimNode_KawaiiPhysics` that pass preset property classification are accessible. `Transient`, `EditorOnly`, and excluded fields are rejected. Typed functions require matching types; wildcard access requires the connected pin type to match the property type.
- **Automatic re-initialization**: Depending on the modified property, bone, Shared Collision, or Simple World Collision re-initialization is automatically requested.
- **Wildcard C++ contract**: Wildcard functions are Blueprint-only `CustomThunk` implementations. Do not call the header's placeholder `int32` parameter signature directly from C++ for arbitrary types. String and low-level C++ helpers without `UFUNCTION` are kept separate from Blueprint-exposed APIs.

</details>

---

## Presets and Feature Controls {#details-feature-control}

### Runtime Application {#preset-runtime-preset}

`UKawaiiPhysicsLibrary::ApplyPresetDataAsset(ExecResult, KawaiiPhysics, Preset, Options)` accepts a node reference, a [UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets), and apply options, reporting success via `ExecResult`.

- For safety, `ExternalForces` and `CustomExternalForces` are excluded from copying (unlike editor preset application, which can replace forces too).
- Applying a preset requests `ModifyBones` and Shared Collision re-initialization.
- This overwrites node settings permanently rather than restoring prior values after a duration. Use [Settings Multiplier](/docs/features/settings-multipliers) for temporary overrides, and review [Calling Timing](#details-thread-contract) for threading rules.

### Representative Feature APIs

| Purpose | Representative APIs / Reference |
|---|---|
| Simple World Collision | `SetUseSimpleWorldCollision`, `SetSimpleWorldCollisionSource`, `SetSimpleWorldCollisionSharedTag`, `SetSimpleWorldCollisionGatherInterval` → [Simple World Collision](/docs/features/simple-world-collision) |
| Mirrored collision generation | `SetMirrorDataTableForLimits` (corresponds to `Mirror Data Table for Collision`), `SetSkipMirroredBoneWithExistingCollision` |
| Procedural Wind | `SetProceduralWindParameters` / `OnComponent`, `ApplyProceduralWindPreset` / `OnComponent` → [Procedural Wind](/docs/features/procedural-wind) |
| Temporary effects | `StartPhysicsSettingsMultiplier` / `OnComponent`, `AddTransientExternalForce` / `OnComponent`, and corresponding Stop APIs → [Transient Effects and Wind](/docs/api/transient-effects) |
| Shared Publisher | `SetSharedPublisherEnabled`, `SetSimpleWorldCollisionSettingsOnSharedPublisher`, wind `OnSharedPublisher` APIs → [Runtime Control](/docs/api/transient-effects#publisher-runtime-control) |

`GenerateTransientHandle` and the `PushPhysicsSettingsMultiplier` family are C++-only and not exposed as Blueprint nodes. See [Transient Effects and Wind](/docs/api/transient-effects) for lifetime, blending, and handle rules.

---

## Calling Timing {#details-thread-contract}

:::warning Threading Contract
`BlueprintThreadSafe` does not add synchronization against animation evaluation threads. Node property access executes immediately on the referenced node—call it only from a valid ThreadSafe AnimGraph context or from the GameThread while the target is not evaluating.
:::

- **Collecting from AnimGraph**: Restrict collection to the caller's own AnimInstance / Component.
- **Operating on other objects**: Run on the GameThread outside the target's animation evaluation.
- **Use dedicated feature APIs**: Diagnostic APIs are GameThread-only, and wind parameter updates are queued through a pending request. Avoid mutating Shared Publisher wind clocks or internal force state via named property access; use the dedicated APIs instead.

## Related Pages

- [What's New in v1.22](/docs/preview)
- [Physics Setup](/docs/features/physics-setup)

## Related UE documentation {#ue-docs}

- [Animation Blueprint Nodes](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-nodes-in-unreal-engine) — Review AnimGraph node placement, connections, and Details editing. (UE 5.8)

<span id="artist-preparation" hidden />
<span id="details-artist-preparation-notes" hidden />
<span id="details-artist-operation-notes" hidden />
<span id="artist-results" hidden />
<span id="details-artist-results-notes" hidden />
<span id="technical-reference" hidden />
<span id="details-technical-reference" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-preparation": "/en/docs/api/runtime-properties#details-target-selection", "details-artist-preparation-notes": "/en/docs/api/runtime-properties#details-target-selection", "details-artist-operation-notes": "/en/docs/api/runtime-properties#artist-operation", "artist-results": "/en/docs/api/runtime-properties#details-property-access", "details-artist-results-notes": "/en/docs/api/runtime-properties#details-property-access", "technical-reference": "/en/docs/api/runtime-properties#details-thread-contract", "details-technical-reference": "/en/docs/api/runtime-properties#details-thread-contract"}} to="/en/docs/api/runtime-properties#details-target-selection" label="Related specifications and usage" />
