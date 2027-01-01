---
sidebar_position: 2
title: "Running the Official Sample"
description: "How to run the official KawaiiPhysics sample project (KawaiiPhysicsSample), with separate steps for users with and without a C++ build environment (Release / Fab)."
---

# Running the Official Sample

<FeatureLead since="v1.22.0 Sample (UE 5.8)" audience="Beginners & Artists" sample="L_KPS_AllExamples">
Open the official sample project (<code>KawaiiPhysicsSample</code>) in Unreal Engine to inspect hair/cloth physics and explore the 7 themed comparison exhibits.
</FeatureLead>

:::note Supported UE Version for the Sample
The latest v1.22.0 sample was created in **UE 5.8**. While the plugin itself supports UE 5.3–5.9 (5.9 from v1.22.1), the v1.22.0 sample assets cannot be opened in UE 5.7 or earlier. To try the sample on UE 5.3–5.7, use the v1.21.0 sample listed in the collapsible section below.
:::

## 1. Download the Sample Project

For your first run, download the latest **v1.22.0** release (tag `20261130-v1.22.0`):

- [Download the v1.22.0 source ZIP](https://github.com/pafuhana1213/KawaiiPhysics/archive/refs/tags/20261130-v1.22.0.zip)
- Or clone the tagged version with Git:

```bash
git clone --branch 20261130-v1.22.0 --depth 1 https://github.com/pafuhana1213/KawaiiPhysics.git
```

<details>
<summary>Project Structure, Older Version (v1.21.0), and Development Branch (master)</summary>

### Folder Structure and Key Files

| Item | Details |
|---|---|
| Project file | `KawaiiPhysicsSample.uproject` |
| Sample level (v1.22.0) | `Content/KawaiiPhysicsSample/L_KPS_AllExamples` |
| Plugin UE compatibility | 5.3–5.9 (see the [compatibility table](/docs/#supported-versions)) |

```text
KawaiiPhysics/
├── Config/
├── Content/
│   └── KawaiiPhysicsSample/
│       ├── L_KPS_AllExamples.umap       ← Combined level with all 7 themed exhibits
│       ├── Examples/                    ← Individual themed exhibits
│       ├── Presets/                     ← Settings presets
│       ├── Model/
│       └── Other/
├── Plugins/
│   ├── KawaiiPhysics/                   ← Plugin itself (C++ source)
│   └── KawaiiPhysicsDev/                ← Development plugin (automated tests; not shipped)
└── KawaiiPhysicsSample.uproject         ← Open this project file
```

[`KawaiiPhysicsSample.uproject`](https://github.com/pafuhana1213/KawaiiPhysics/blob/20261130-v1.22.0/KawaiiPhysicsSample.uproject) is configured for UE 5.8 and enables `ModelContextProtocol`, `EditorToolset`, and `SlateInspectorToolset`.

### Trying on UE 5.3–5.7 (v1.21.0)

The sample at tag `20260624-v1.21.0` targets UE 5.3 (note that its exhibit layout differs from v1.22.0):

- [Download the v1.21.0 source ZIP](https://github.com/pafuhana1213/KawaiiPhysics/archive/refs/tags/20260624-v1.21.0.zip)
- [v1.21.0 release](https://github.com/pafuhana1213/KawaiiPhysics/releases/tag/20260624-v1.21.0) (precompiled builds per UE version)

### Development Branch (`master`)

`master` may contain work-in-progress content for upcoming releases. Build it from source using the "With C++ Build Environment" tab (published precompiled builds may not be compatible).

```bash
git clone --branch master --depth 1 https://github.com/pafuhana1213/KawaiiPhysics.git
```

</details>

## 2. Open the Project

The `Plugins` folder in the repository contains **C++ source code**, which requires compilation if opened as-is. Select the tab matching your environment.

<span id="method-b" hidden />
<span id="method-b2" hidden />
<span id="method-a" hidden />

<Tabs>
  <TabItem value="no-cpp" label="No C++ Build Environment (Release / Fab)" default>

Use a precompiled plugin binary to open the sample without Visual Studio.

:::warning Match the UE Version
Precompiled builds are **specific to each UE version**. When opening the v1.22.0 sample, make sure to use the **UE 5.8** build.
:::

### Prerequisite: Remove the Development Plugin (`KawaiiPhysicsDev`)

The v1.22.0 sample enables the automated-testing C++ plugin `KawaiiPhysicsDev` (not needed for the v1.21.0 sample). Complete these two steps first:

1. **Delete the entire** `Plugins/KawaiiPhysicsDev` folder inside the sample project.
2. Open `KawaiiPhysicsSample.uproject` in a text editor, remove the following block from the `Plugins` array, and save:

```json
{
	"Name": "KawaiiPhysicsDev",
	"Enabled": true
},
```

### Method B-1: Replace with the GitHub Release Precompiled Build

1. From **Assets** on the [v1.22.0 release](https://github.com/pafuhana1213/KawaiiPhysics/releases/tag/20261130-v1.22.0), download and extract the UE 5.8 ZIP (`KawaiiPhysics_5.8_1.22.0.zip`). It contains a `KawaiiPhysics` folder with a `Binaries` directory inside.
2. **Delete the entire** `Plugins/KawaiiPhysics` folder in the sample project.
3. Copy the extracted precompiled `KawaiiPhysics` folder into `Plugins/`:

```text
KawaiiPhysicsSample/
└── Plugins/
    └── KawaiiPhysics/    ← Delete the source copy and replace with precompiled build
        ├── Binaries/     ← Prebuilt binaries
        ├── Content/
        └── KawaiiPhysics.uplugin
```

4. Double-click `KawaiiPhysicsSample.uproject` to open it in UE 5.8.

### Method B-2: Use the Fab Version (Installed to the Engine)

If you already installed KawaiiPhysics into your engine from [Fab](https://www.fab.com/ja/listings/f870c07e-0a02-4a78-a888-e52a22794572), you do not need to copy any binaries:

1. Verify in the Epic Games Launcher that the Fab version of KawaiiPhysics is installed to your target UE version.
2. **Delete the entire** `Plugins/KawaiiPhysics` folder inside the sample project (leaving it in place causes UE to prioritize the source copy and attempt a build).
3. Double-click `KawaiiPhysicsSample.uproject`. UE loads the engine-installed Fab plugin and opens without compiling.

  </TabItem>
  <TabItem value="with-cpp" label="With C++ Build Environment (Visual Studio)">

If you have **Visual Studio (Game development with C++ workload)** configured for your UE version, you can build directly from the repository source (see the [Unreal Engine Visual Studio Setup Guide](https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-visual-studio-development-environment-for-cplusplus-projects-in-unreal-engine)).

1. (Optional) Right-click `KawaiiPhysicsSample.uproject` and run **Generate Visual Studio project files**.
2. Double-click `KawaiiPhysicsSample.uproject`.
3. When prompted with "Missing modules. Would you like to rebuild them?", click **Yes**.
4. Once compilation finishes, the editor opens automatically. This is also the best workflow if you want to modify plugin source code.

  </TabItem>
</Tabs>

## 3. Play the Sample Level {#play-sample}

Once the editor launches, open the sample level and click **Play** or **Simulate** to view the exhibits.

| Version | Level to Open (under `Content/KawaiiPhysicsSample/`) |
|---|---|
| v1.22.0 / `master` | `L_KPS_AllExamples` (opens automatically on startup) |
| v1.21.0 | `L_KawaiiPhysicsSample` |

![L_KPS_AllExamples open in the editor, with the toolbar Play button outlined in red](/img/editor/sample-level-play-en.webp)

*`L_KPS_AllExamples` opened in UE 5.8. Click the **Play** button outlined in red to inspect the exhibits.*

:::tip
Moving and rotating characters produces strong inertial sway. Open any exhibit's Animation Blueprint to tweak parameters and observe the differences directly.
:::

## Troubleshooting

### Watch Out for Version Mismatches {#version-mismatch}

The plugin's supported UE range differs from the sample project's target UE version. **Always open the sample with its target UE version** and use the matching precompiled build. If you attempt to convert the sample to another UE version, make a backup first.

### "This project needs to be rebuilt" prevents launch

`Plugins/KawaiiPhysics` or `Plugins/KawaiiPhysicsDev` still contains unbuilt C++ source.

- With a build environment → allow the rebuild as described in the "With C++ Build Environment" tab.
- Without a build environment → remove `KawaiiPhysicsDev` and switch to a precompiled build using the "No C++ Build Environment" tab.

### Two copies of the plugin conflict

Having KawaiiPhysics installed both in the engine (Fab) and in the project (`Plugins/KawaiiPhysics`) causes a conflict. Keep only one copy.

## Next Steps

<DocCardGrid columns={2}>
  <DocCard
    to="/docs/getting-started/feature-samples"
    eyebrow="Navigate exhibits efficiently"
    title="Feature Samples (7 Themed Exhibits)"
    description="Browse the exhibit index and learn PIE keyboard shortcuts (H / B keys, etc.)."
    cta="View exhibit list →"
  />
  <DocCard
    to="/docs/getting-started/quick-start"
    eyebrow="Use in your own project"
    title="Quick Start"
    description="Add KawaiiPhysics to your own character's AnimGraph in 5 minutes."
    cta="Go to Quick Start →"
  />
</DocCardGrid>
