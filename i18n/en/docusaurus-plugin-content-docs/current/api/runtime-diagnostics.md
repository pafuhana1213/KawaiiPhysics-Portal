---
title: "GetRuntimeNodeInfosOnComponent"
description: "API reference for querying evaluated bone positions, effective radii, collision shapes, and constraints from running KawaiiPhysics nodes."
---

import LegacyReference from '@site/src/components/LegacyReference';

# GetRuntimeNodeInfosOnComponent

<FeatureLead since="v1.22.0+" audience="Blueprint / C++ Reference">
Diagnostic API reference for reading the latest evaluated results (bone positions, input poses, effective radii, collision shapes, and constraints) from running KawaiiPhysics nodes. For editor asset auditing, see <Link to="/docs/features/node-audit">Kawaii Node Audit</Link>.
</FeatureLead>

## Quick Reference by Task {#when-to-use}

When hair penetrates the body, runtime diagnostics expose the exact relationship between the input pose, evaluated bone positions, effective radii, and active collision shapes—ready for custom debug overlays, logging, or inspection UI (the caller implements drawing and root-cause logic).

| Goal | API | Thread / Build Constraints |
|---|---|---|
| Query bone positions, effective radii, collision shapes, and constraints | [`GetRuntimeNodeInfosOnComponent`](#details-query) | **GameThread (after component Tick)** |
| Query count of gathered Simple World Colliders | [`GetSimpleWorldColliderCount` / `OnComponent`](#details-related-diagnostics) | Standard use |
| Inspect Subsystem gather counts and ground source | [`GetSimpleWorldCollisionDebugInfo`](#details-related-diagnostics) | **GameThread-only, `DevelopmentOnly`** |
| Inspect Shared Publisher reader counts and status <VersionBadge variant="experimental">Experimental</VersionBadge> | [`GetSharedPublisherDebugInfo`](#details-related-diagnostics) | **GameThread-only** |

<DocFigure src="/img/generated/artist-runtime-diagnostics-en.svg" alt="A dotted input-pose chain overlaid with an orange evaluated chain, effective-radius circles, and a blue collision capsule" caption="Conceptual diagnostic overlay: dotted input positions, orange evaluated positions/radii, and blue collision. This is not a UE screenshot or measured result." />

---

## Calling GetRuntimeNodeInfosOnComponent {#details-query}

Call the function in the Blueprint `Kawaii Physics` category with `MeshComp`, `FilterTags`, and `bFilterExactMatch`. Outputs are `OutInfos` and `OutError`; the return value is the matched node count.

<details>
<summary>View C++ signature</summary>

```cpp
static int32 GetRuntimeNodeInfosOnComponent(
    USkeletalMeshComponent* MeshComp,
    const FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch,
    TArray<FKawaiiPhysicsRuntimeNodeInfo>& OutInfos,
    FString& OutError);
```

</details>

### Calling Steps and Contract

1. Call on the **GameThread after the target component has ticked** (outside parallel animation evaluation). Placing it in the same Actor's Tick does not by itself guarantee execution order—declare ordering explicitly with a Tick group (e.g., `TG_PostPhysics`) or `AddTickPrerequisiteComponent`.
2. An empty `FilterTags` matches all nodes across the main, linked, and post-process AnimInstances. Set `bFilterExactMatch = true` when exact tag matching is required.
3. Inspect the return value (`OutInfos` and `OutError` are cleared on every call):
   - `-1`: error occurred (inspect `OutError`)
   - `0`: no matching nodes
   - positive integer: number of nodes returned
4. Verify `bEvaluated == true` on each entry before reading positions (`Bones` and `Limits` do not contain valid positions prior to evaluation). Note that `bEvaluated` indicates cached evaluation data exists, not that evaluation occurred on the current frame.

---

## Available Fields {#details-fields}

| Struct / Array | Main Fields |
|---|---|
| `FKawaiiPhysicsRuntimeNodeInfo` | `AnimInstanceClassName`, `NodeIndex`, `RootBone`, `Tag`, `SimulationSpace`, `bEvaluated`, `SimulationToComponent` |
| `Bones` | Bone name, array Index / ParentIndex, post-physics `Location`, input `PoseLocation`, effective `Radius`, `LengthRateFromRoot`, `bSkipSimulate` |
| `Limits` | Shape, source, original array name/index, driving bone, enabled state, position, rotation, dimensions |
| `Constraints` | Connected bone indices/names and `AnimNode` / `DataAsset` / `AutoDummy` source |

<details>
<summary>Coordinate space, dummy bones, and non-uniform scale notes</summary>

- **Coordinate space & units**: Positions and dimensions are in **Component Space** in centimeters. `Radius` includes active temporary settings multipliers.
- **Non-uniform scale**: When `bNonUniformScale = true`, radii and dimensions are approximations and should not be treated as exact collision geometry.
- **Dummy bones & indices**: Dummy bones have `BoneName = None` and distinguish `Tip`, `InterBone`, and `Bridge` via `DummyType`. `ParentIndex` and constraint indices refer to the `Bones` array, not skeleton bone indices. `bSkipSimulate` flags bones pinned to the input pose (such as chain roots).

</details>

---

## Collision Data Limitations {#details-collision-limits}

- Use `SourceArrayName` and `SourceIndex` on `Limits` entries to trace back to authored settings. `bEnabled` reflects actual usage during the latest collision step (accounting for disabled settings and dimensions), not merely a raw toggle.
- Shape-specific fields: Capsule exposes `Start` (`+Z` end) and `End` (`-Z` end), Tapered Capsule exposes `Radius0` / `Radius1`, Box exposes half-size `Extent`, Plane exposes `PlaneNormal`, and inner Sphere sets `bInnerSphere`.

:::warning Convex shapes are excluded from `Limits`
Check `NumConvexLimits` for the Simple World Collision convex count and `ConvexFallbackShape` for the fallback configuration. Absence of convex shapes in a diagnostic drawing does not mean convex collision is inactive.
:::

---

## Related Diagnostics {#details-related-diagnostics}

- **`GetSimpleWorldColliderCount` / `GetSimpleWorldColliderCountOnComponent`**: Counts spheres, capsules, tapered capsules, boxes, ground boxes, and Convex shapes. The component variant sums across matching nodes, so shared shapes may be counted multiple times rather than representing a unique world-shape total.
- **`GetSimpleWorldCollisionDebugInfo`**: GameThread-only, `DevelopmentOnly` API reading Subsystem diagnostics such as gathered counts and ground source. Returns `false` when no entry exists (uninitialized node, disabled feature, or Shipping build).
- **`GetSharedPublisherDebugInfo`**: GameThread-only API reading diagnostics for Shared Publisher (experimental in v1.22). Returns `false` when no entry exists. `NumReaders` counts Simple World Collision consumers only and excludes Procedural Wind consumers.

See [Simple World Collision](/docs/features/simple-world-collision) for collection behavior.

## Related UE documentation {#ue-docs}

- [Animation Blueprint Nodes](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-nodes-in-unreal-engine) — Review AnimGraph node placement, connections, and Details editing. (UE 5.8)

<span id="artist-preparation" hidden />
<span id="details-artist-preparation-notes" hidden />
<span id="artist-operation" hidden />
<span id="details-artist-operation-notes" hidden />
<span id="artist-results" hidden />
<span id="details-artist-results-notes" hidden />
<span id="technical-reference" hidden />
<span id="details-technical-reference" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-preparation": "/en/docs/api/runtime-diagnostics#details-query", "details-artist-preparation-notes": "/en/docs/api/runtime-diagnostics#details-query", "artist-operation": "/en/docs/api/runtime-diagnostics#details-query", "details-artist-operation-notes": "/en/docs/api/runtime-diagnostics#details-query", "artist-results": "/en/docs/api/runtime-diagnostics#details-fields", "details-artist-results-notes": "/en/docs/api/runtime-diagnostics#details-fields", "technical-reference": "/en/docs/api/runtime-diagnostics#details-query", "details-technical-reference": "/en/docs/api/runtime-diagnostics#details-query"}} to="/en/docs/api/runtime-diagnostics#details-query" label="Related specifications and usage" />
