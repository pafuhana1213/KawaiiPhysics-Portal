---
title: "Kawaii Physics Shared Publisher"
description: "Manage Procedural Wind and nearby Simple World Collision from a single Publisher node and distribute them to multiple KawaiiPhysics nodes."
---

import LegacyReference from '@site/src/components/LegacyReference';
import SharedPublisherComparison from '@site/src/components/SharedPublisherComparison';

# Kawaii Physics Shared Publisher

<FeatureLead id="when-to-use" since="v1.22+" experimental audience="For Artists, TAs & Programmers" sample="04_Forces (Exhibit 4.14)">
Centralizes Procedural Wind and nearby Simple World Collision in a single Publisher node and distributes them to multiple meshes on the same character.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'Hair, clothing, and capes live on separate meshes, so changing wind direction or strength means editing every node',
      solution: 'Author shared wind once on the Publisher, while each node focuses on its own physics feel (soft hair, heavy cape)',
    },
    {
      problem: 'Multiple meshes each gather nearby walls and props independently, duplicating setup and runtime work',
      solution: 'The Publisher gathers Simple World Collision once and shares the results with every participating mesh',
    },
    {
      problem: 'Concern that shared settings might accidentally bleed across different characters',
      solution: 'Sharing is strictly scoped to nodes in the same Actor family with an exact GameplayTag match',
    },
  ]}
/>

:::warning Experimental Feature
Kawaii Physics Shared Publisher ships as an experimental feature in v1.22, and its settings or behavior may change in future versions. In the editor, the node title and the following consumer properties carry "(Experimental)":

- Simple World Collision: `Source`, `Shared Tag`
- Procedural Wind: `Wind Source`, `Shared Wind Tag`
- Trigger Gust Notify: `Gust Target`, `Shared Publisher Tag`
:::

<SharedPublisherComparison locale="en" />

## Two Requirements for Sharing {#details-initial-requirements}

- **Same Actor family**: Identified by walking attachment parents (or parent Actors when unattached) up to the root Actor. Matching tags do not share across separate Actor families.
- **Always-updated AnimGraph branch**: Publishing happens during **Update**. Placing the Publisher on a zero-weight blend branch or inactive state stops publishing even if the pose pin is connected.

To share hand-authored body collision shapes between nodes instead, use [Shared Collision](/docs/features/shared-collision).

## Setup in 4 Steps {#details-initial-setup}

1. Place one **Kawaii Physics Shared Publisher** node in the body mesh's Post Process AnimBP, or on an always-updated trunk right before Output Pose.
2. Choose the publisher's `Shared Group Tag` (default: `KawaiiPhysics.Shared.Default`). Keep **only one** publisher per Actor family and tag.
3. **Collision consumers**: Enable `Use Simple World Collision`, set `Source` to `Shared` or `Auto`, and set `Shared Tag` to the publisher's tag.
4. **Wind consumers**: Add Procedural Wind, set `Wind Source` to `Shared` or `Auto`, and set `Shared Wind Tag` to the publisher's tag.

:::note About `Simple World Collision readers` in Preview Status
In the publisher's Details panel (`Preview Status`), `Simple World Collision readers` counts only collision consumers—Procedural Wind consumers are not included. If you share only wind, the count can remain `0` while wind publishes normally (check that the serial number is advancing).
:::

### Tag Matching Rules {#tags}

Consumer tags are matched **exactly** against the publisher's `Shared Group Tag` (parent tags do not match—for example, if the publisher uses `KawaiiPhysics.Shared.Default`, a consumer set to `KawaiiPhysics.Shared` will not connect).

| Where | Property | Role |
|---|---|---|
| Publisher | `Shared Group Tag` | Identifies the published group (the only tag that matters on the publisher) |
| Collision consumer (Kawaii Physics node) | Simple World Collision's `Shared Tag` | Selects which publisher to read by its `Shared Group Tag` |
| Wind consumer (Procedural Wind) | `Shared Wind Tag` | Selects which publisher to read by its `Shared Group Tag` (unused on the publisher) |

### Sample {#sample}

Try official sample exhibit 4.14 (`04_Forces`). Changing the wind direction in `ABP_04_14_Publisher` immediately updates the wind received by `ABP_04_14_Consumer` (this exhibit shares wind only, with Simple World Collision gathering disabled).

## Where to Tune What {#tuning}

| Change You Want | Where to Tune It |
|---|---|
| Common wind direction and strength across hair and clothing | Publisher's `Shared Wind` |
| Softer hair vs. a heavier cape | Each Kawaii Physics node's physics settings |
| Shared gather radius and target filtering for nearby props | Publisher's `Simple World Collision` |

### Sharing Nearby Collision {#details-collision-sharing}

Gather interval, Object Types, gather radius, convex handling, ground, and SkeletalMesh settings are all configured on the publisher's `Simple World Collision`. While shared, the consumer's local gather settings are ignored and used only if `Auto` falls back to `Local`.

| Publisher Setting | Default | Purpose |
|---|---|---|
| `Enabled` (inside Simple World Collision) | `true` | Enables collision sharing independently |
| `Gather Scope` | `ActorFamily` | Combines bounds of all participating meshes (`SkeletalMeshComponent` uses only the publisher mesh bounds) |
| `Gather Interval` | `0.2` s | Interval for gathering new targets (`0` gathers every frame) |
| `Object Types` | Empty | Object Types to gather (empty uses `WorldStatic` and `WorldDynamic`) |
| `Override Gather Radius` / `Gather Radius` | `false` / `200 cm` | Overrides the automatic bounds-based gather radius |
| `Override Collision Channel` / `Collision Channel` | `false` / `Pawn` | Overrides the query Collision Channel (when off, tests `Block` against the owning mesh's ObjectType) |
| `Gather Family Members` | `false` | Gathers participating family meshes for mutual collision |
| `Skeletal Mesh Collision` | `None` | How nearby SkeletalMeshes are represented (`None`, `Bounding Box`, or `Physics Asset`) |

<details>
<summary>Requirements for mutual collision between family meshes</summary>

Enable `Gather Family Members`, include `Pawn` in `Object Types`, and select a suitable `Skeletal Mesh Collision` mode. Targets must also `Block` the query Collision Channel. Each consumer automatically excludes its own mesh shapes.

</details>

### Sharing Wind {#details-wind-sharing}

The publisher's `Shared Wind` distributes 13 parameters from wind direction through `Random Force Period`, along with the wind phase clock and active gusts (up to 8). `Phase Offset`, `Seed`, `Enabled`, bone filters, and force space remain per-consumer settings.

| Consumer `Source` | Collision Without Publisher | Wind Without Publisher |
|---|---|---|
| `Local` | Gathers locally | Computes locally |
| `Shared` | No push-out | Continues with local time accumulation |
| `Auto` | Falls back to `Local` | Falls back to `Local` |

:::note Publisher `Enabled = false` Is Not "Absent"
When a publisher is present with `Enabled = false`, it continues sending its heartbeat and shares a disabled state (no collision push-out and zero wind). An `Auto` consumer will not switch to `Local` and re-enable itself just because the publisher is disabled.
:::

<details>
<summary>Wind phase clock, TimeScale, and preset application details</summary>

- **Phase clock & `Time Scale`**: While shared, the wind phase advances using world game time and the publisher `Shared Wind`'s `Time Scale` so all consumers stay in sync. Changing the consumer Procedural Wind's `Time Scale` or the node's [TimeScale](/docs/parameters/physics#timescale) does not alter phase progression (applying the force to bones still integrates in the node's physics time).
- **Disabled behavior**: While the publisher's `Enabled` or its `Shared Wind` `Enabled` is off, consumer wind is `0` and the phase clock stops.
- **Initialization wind preset**: When `Wind Preset Data Asset` and `Wind Preset Tag` are set, initialization and reinitialization apply the eleven preset fields to `Shared Wind` and also set `Enabled = true` and `TimeScale = 1` (unlike the standard runtime wind preset API, which preserves those two fields). See [Wind Presets](/docs/features/procedural-wind#wind-presets) for details.

</details>

## Runtime Control & Diagnostics {#runtime-control}

- Gameplay-triggered updates to shared parameters or gusts: [UKawaiiPhysicsLibrary (Shared Publisher runtime control)](/docs/api/transient-effects#publisher-runtime-control)
- Inspecting active sharing state at runtime: [GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics)

## Related UE documentation {#ue-docs}

- [Gameplay Tags](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-gameplay-tags-in-unreal-engine) — Tag dictionary and hierarchy reference; consult each KawaiiPhysics section for exact matching rules (UE 5.8).

<span id="prerequisites" hidden />
<span id="setup" hidden />
<span id="common-pitfalls" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"prerequisites": "/en/docs/features/shared-publisher#details-initial-requirements", "setup": "/en/docs/features/shared-publisher#details-initial-setup", "common-pitfalls": "/en/docs/features/shared-publisher#details-initial-requirements"}} to="/en/docs/features/shared-publisher#details-initial-requirements" label="Related specifications and usage" />
