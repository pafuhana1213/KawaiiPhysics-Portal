---
sidebar_position: 9
title: "Bone Subdivision"
---

# Bone Subdivision

<FeatureLead since="v1.21+" audience="Artists & Technical Artists" sample="05_Advanced (Exhibit 5.3)">
Inserts virtual dummy points between real bones and across constraint lines inside the simulation—without modifying your skeleton—to increase collision resolution and eliminate gap penetration.
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'In skirts or long hair with widely spaced bones, legs or obstacles slip right through the gap between bones',
      solution: 'Vertical BoneSubdivisionCount inserts virtual inter-bone dummies along each segment to close the gap',
    },
    {
      problem: 'Legs poke through the horizontal spaces between adjacent vertical skirt chains',
      solution: 'Horizontal BoneConstraintSubdivisionCount (Bridge) places collision points along constraint lines to form a continuous surface',
    },
    {
      problem: 'Adding more real bones to the rig just for collision increases animation and skinning overhead',
      solution: 'Virtual dummies exist only inside KawaiiPhysics and are stripped before output, leaving rigs and animations untouched',
    },
  ]}
/>

<DocVideo
  src="/video/sample/bone-subdivision.mp4"
  poster="/video/sample/bone-subdivision.jpg"
  alt="A chain with BoneSubdivisionCount 0 slips past a small blue sphere; with 2 it catches on the sphere"
  caption="Official sample exhibit 5.3: Left (Count 0) slips past the blue sphere between bones; right (Count 2, collision-only) catches on the sphere via virtual dummies and bends around it."
/>

## Vertical Subdivision (Inter-Bone Dummies)

Configure these under `Bones > Bone Subdivision` in the Details panel (their AnimGraph pins are hidden by default).

### `BoneSubdivisionCount` (Dummy Subdivision Count)

Minimum number of virtual dummies inserted between adjacent real bones (`0` disables). Start with **`1–2`**.

<ParamMeta type="int32" defaultValue="0 (disabled)" range="0–10" category="Bones|Bone Subdivision" />

### `bBoneSubdivisionCollisionOnly` (Collision Only)

Editable when `BoneSubdivisionCount > 0`.

<ParamMeta type="bool" defaultValue="true" category="Bones|Bone Subdivision" />

- **`true` (Default, Recommended)**: Skips velocity integration (gravity, wind, etc.) and places dummies by interpolating real bones so they participate only in collision, Bone Constraints, and angle/plane limits. Lightweight and sufficient for most penetration fixes.
- **`false` (Full Physics)**: Simulates virtual dummies with full velocity, gravity, wind, and stiffness. Most natural motion, at higher CPU cost.

:::warning Behavior Change in v1.22
In v1.21.0, when `bBoneSubdivisionCollisionOnly = true`, stiffness referenced the inter-bone dummy's previous-step position instead of the real parent bone, altering sway even when nothing collided. v1.22 fixes this so `Stiffness` behaves as configured.

Assets that used `BoneSubdivisionCount >= 1` in v1.21.0 may sway differently after upgrading to v1.22—review their motion and retune `Stiffness` if necessary.
:::

### `bBoneSubdivisionDensifyByRadius` (Densify by Radius)

<ParamMeta type="bool" defaultValue="false" category="Bones|Bone Subdivision" />

Uses `BoneSubdivisionCount` as a floor and automatically adds extra dummies across longer segments so collision spheres cover gaps continuously (up to 50 per segment; short segments remain at the minimum).

:::warning
If you edit `Radius` or `RadiusCurve` while this option is enabled, you may need to reinitialize (for example, by recompiling the Animation Blueprint) to recompute dummy counts.
:::

## Horizontal Subdivision (BoneConstraint Subdivision / Bridge)

For multi-chain cloth setups like skirts, fills the **horizontal gaps between columns** with collision proxy points (bridge dummies). Combining it with `BoneSubdivisionCount` produces a 2D grid of collision points across the cloth surface (see [Bone Constraint](/docs/features/bone-constraint) to set up horizontal pairs).

![Concept of horizontal subdivision (Bridge)](/img/generated/bridge-subdivision-concept.svg)

*Without Bridge subdivision (left), colliders slip between columns; with it (right), bridge dummies fill the horizontal constraint lines to block penetration (diagram labels are in Japanese).*

### `BoneConstraintSubdivisionCount` (Horizontal Subdivision Count)

<ParamMeta type="int32" defaultValue="0 (disabled)" range="0–10" category="Bones|Bone Subdivision" />

Number of bridge dummies inserted along each horizontal Bone Constraint (operates independently of `BoneSubdivisionCount`). No dummies are inserted where endpoint collision spheres already overlap (spacing `<= 2 × Radius`).

### `BoneConstraintSubdivisionFeedbackScale` (Feedback Scale)

<ParamMeta type="float" defaultValue="1.0" range="0.0–2.0" category="Bones|Bone Subdivision" />

Controls how strongly collision pushback on a bridge dummy is transferred back to its endpoint real bones (`0` = none, `1.0` = standard). Lower this if the bounce-back feels too strong.

:::tip Exclude Individual Constraints from Subdivision
Enable `bExcludeFromSubdivision` on a specific `FModifyBoneConstraint` entry to skip bridge subdivision on that pair.
:::

## Debug Visualization Colors

Editor debug drawing color-codes virtual dummies and real bones:

| Bone Type | Color |
|---|---|
| Inter-bone dummy | Cyan |
| Tip dummy | Red |
| Real bone | Yellow |

## Performance Notes {#performance-notes}

:::warning
More dummy bones directly increase collision and constraint solver cost. Start with a low `BoneSubdivisionCount` (**`1–2`**) and enable `bBoneSubdivisionDensifyByRadius` only where needed.

If too many dummies are generated, KawaiiPhysics logs a warning. You can tune these thresholds under **Project Settings > Plugins > Kawaii Physics** via `Inter-Bone Dummy Warning Threshold` (default `100`) and `Bridge Dummy Warning Threshold` (default `200`), or set them to `0` to disable warnings (see [Project Settings](/docs/advanced/project-settings#performance-warnings)).
:::

<details>
<summary>Under the Hood & Blueprint Runtime Control</summary>

### Under the Hood

Virtual dummies do not exist in the real skeleton (their `BoneIndex` is negative) and are automatically excluded from the final output pose. Insertion counts are clamped based on bone spacing and collision radius so segments do not overlap excessively.

### Blueprint Runtime Functions

Modify subdivision parameters at runtime through the [KawaiiPhysics Library](/docs/api/kawaiiphysics-library):

| Function | Description |
|---|---|
| `Set/Get Bone Subdivision Count` | Vertical dummy subdivision count (re-initializes on change) |
| `Set/Get Bone Subdivision Collision Only` | Toggles collision-only mode |
| `Set/Get Bone Constraint Subdivision Count` | Horizontal dummy subdivision count (re-initializes on change) |
| `Set/Get Bone Constraint Subdivision Feedback Scale` | Bridge feedback strength (applied immediately) |

</details>

## Related Pages

- [Bone Constraint](/docs/features/bone-constraint)
- [Collision Setup](/docs/features/collision-setup)
- [Sync Bone](/docs/features/sync-bone)
- [Limit Parameters](/docs/parameters/limits)
- [Performance Optimization](/docs/advanced/performance)
- [Project Settings](/docs/advanced/project-settings)
