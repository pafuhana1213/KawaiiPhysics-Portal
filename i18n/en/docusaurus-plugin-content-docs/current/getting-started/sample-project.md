---
sidebar_position: 2
title: "Running the Official Sample"
description: "How to run the official KawaiiPhysics sample project (KawaiiPhysicsSample). Separate steps for users with a C++ build environment and users without one (using Release/Fab binaries)."
---

# Running the Official Sample

Use the official sample to try out hair and clothing physics. For your first run, choose the latest v1.22.0 release. To try it in UE 5.3–5.7, use the v1.21.0 sample.

:::note
The v1.22.0 sample was made in **UE 5.8**. The plugin itself supports UE 5.3–5.9 (5.9 from v1.22.1), but the sample's assets do not open in 5.7 or earlier.
:::

## What the Sample Contains

The top level of the [KawaiiPhysics repository](https://github.com/pafuhana1213/KawaiiPhysics) is structured as follows.

```
KawaiiPhysics/
├── Config/
├── Content/
│   └── KawaiiPhysicsSample/
│       ├── L_KPS_AllExamples.umap       ← Level with the exhibits of all themes
│       ├── Examples/                    ← Exhibits by theme
│       ├── Presets/                     ← Settings presets
│       ├── Model/
│       └── Other/
├── Plugins/
│   ├── KawaiiPhysics/                    ← The plugin itself (C++ source)
│   └── KawaiiPhysicsDev/                 ← Development plugin (automated tests etc.; not shipped)
└── KawaiiPhysicsSample.uproject          ← Open this project file
```

| Item | Details |
|------|---------|
| Project file | `KawaiiPhysicsSample.uproject` |
| Sample level | `Content/KawaiiPhysicsSample/L_KPS_AllExamples` |
| UE versions supported by the v1.22.x plugin | 5.3–5.9 (5.9 from v1.22.1; see the [compatibility table](/docs/#supported-versions) for details) |

The UE versions in this table describe the plugin's supported range. They do not guarantee that the sample's assets and levels will open in a different UE version.

:::info
The `Plugins/KawaiiPhysics` folder included in the repository is **C++ source code**. Opening the project as-is requires building the plugin. If you do not have a build environment, replace it with a precompiled build using the [steps for users without a build environment](#method-b) below.
:::

## Getting the Sample Project

### v1.22.0 (Recommended)

Pin your download to tag `20261130-v1.22.0`. The [`KawaiiPhysicsSample.uproject`](https://github.com/pafuhana1213/KawaiiPhysics/blob/20261130-v1.22.0/KawaiiPhysicsSample.uproject) is configured for UE 5.8 and enables UE 5.8's `ModelContextProtocol`, `EditorToolset`, and `SlateInspectorToolset`.

- [Download the v1.22.0 source ZIP](https://github.com/pafuhana1213/KawaiiPhysics/archive/refs/tags/20261130-v1.22.0.zip)
- Or clone the tagged version with Git:

```bash
git clone --branch 20261130-v1.22.0 --depth 1 https://github.com/pafuhana1213/KawaiiPhysics.git
```

If building from C++ source, prepare a UE 5.8 build environment. If you do not have one, use a precompiled build as described in [Method B](#method-b).

### v1.21.0 (For UE 5.3–5.7)

The sample at tag `20260624-v1.21.0` is configured for UE 5.3. Its exhibit layout differs from v1.22.0.

- [Download the v1.21.0 source ZIP](https://github.com/pafuhana1213/KawaiiPhysics/archive/refs/tags/20260624-v1.21.0.zip)
- [v1.21.0 release](https://github.com/pafuhana1213/KawaiiPhysics/releases/tag/20260624-v1.21.0) (precompiled builds for each UE version)

### Development Version `master`

`master` may contain work in progress for the next version. To try it, build from source using [Method A](#method-a). The released precompiled builds may not be compatible with the development content in `master`.

```bash
git clone --branch master --depth 1 https://github.com/pafuhana1213/KawaiiPhysics.git
```

:::tip
Open the sample with the UE version specified by the version you downloaded. See Method A or B below for the steps that apply to your download.
:::

---

## Method A: Users with a Build Environment (Visual Studio + C++) {#method-a}

If you have an environment that can build UE C++ code, such as Visual Studio, you can open it directly from source.

:::note
Prepare a build environment that matches your UE version in advance, such as **Visual Studio (Game development with C++ workload)**. See the [official documentation](https://dev.epicgames.com/documentation/en-us/unreal-engine/setting-up-visual-studio-development-environment-for-cplusplus-projects-in-unreal-engine) for setup instructions.
:::

### Steps

1. (Optional) Right-click `KawaiiPhysicsSample.uproject` and run **Generate Visual Studio project files**
2. Double-click `KawaiiPhysicsSample.uproject`
3. When the dialog "Missing modules. Would you like to rebuild them?" appears, choose **Yes**
4. The plugin will compile, and the editor will launch once it finishes

Once the build succeeds, you can try the sample with the source code from the version you downloaded. This method is also recommended if you want to modify the plugin and experiment with its behavior.

Continue to [Open and play the sample level](#play-sample).

---

## Method B: Users without a Build Environment (Use Release/Fab Precompiled Binaries) {#method-b}

The steps below are for the v1.22.0 sample project. If you do not have a C++ build environment, open the sample using a **precompiled (prebuilt) plugin**. You can choose either the GitHub Release version or the Fab version.

:::warning
Precompiled versions are **specific to each UE version**. For the v1.22.0 sample, use the one for UE 5.8.
:::

:::note Remove the development plugin
The v1.22.0 sample enables `KawaiiPhysicsDev`, a C++ plugin for development. The distributed precompiled builds do not include it, so do the following first with either method. This is not needed for the v1.21.0 sample.

1. **Delete the entire** `Plugins/KawaiiPhysicsDev` folder in the sample project
2. Open `KawaiiPhysicsSample.uproject` in a text editor and remove this entry from `Plugins`

```json
{
	"Name": "KawaiiPhysicsDev",
	"Enabled": true
},
```
:::

### Method B-1: Replace with the GitHub Release Precompiled Build

Replace the plugin in the sample with the prebuilt plugin for your UE version from GitHub Releases. If the release's **Assets** do not have a zip for your UE version yet, wait until it is published or use [Method A](#method-a).

1. From **Assets** of the [v1.22.0 release](https://github.com/pafuhana1213/KawaiiPhysics/releases/tag/20261130-v1.22.0), download the zip for UE 5.8 (`KawaiiPhysics_5.8_1.22.0.zip`)
2. Extracting the zip gives you a `KawaiiPhysics` folder that includes a `Binaries` folder
3. **Delete the entire** `Plugins/KawaiiPhysics` folder in the sample project you obtained
4. Place the extracted precompiled `KawaiiPhysics` folder into `Plugins/` instead

```
KawaiiPhysicsSample/
└── Plugins/
    └── KawaiiPhysics/    ← Delete the source version and replace with the precompiled one
        ├── Binaries/     ← Contains the prebuilt binaries
        ├── Content/
        └── KawaiiPhysics.uplugin
```

5. Double-click `KawaiiPhysicsSample.uproject` and open it with the matching UE version
   → The editor launches without building

### Method B-2: Use the Fab Version (Plugin Installed to the Engine) {#method-b2}

If you have already installed KawaiiPhysics to your engine from [Fab](https://www.fab.com/ja/listings/f870c07e-0a02-4a78-a888-e52a22794572), simply removing the source plugin from the project makes it use the precompiled version installed in the engine.

1. Confirm that you have installed KawaiiPhysics (Fab version) for your UE version via the Epic Games Launcher
2. **Delete the entire** `Plugins/KawaiiPhysics` folder in the sample project you obtained
3. Double-click `KawaiiPhysicsSample.uproject` and open it with the matching UE version
   → With no plugin inside the project, the engine-side Fab version is loaded, and it launches without building

:::note
In Method B-2, if you leave the project's `Plugins/KawaiiPhysics` in place, UE will prioritize the project-side source plugin and try to build it. Be sure to delete the entire folder.
:::

Continue to [Open and play the sample level](#play-sample).

---

## Open and Play the Sample Level {#play-sample}

Once the project launches, check out the demo. The level to open depends on the version you downloaded.

| Version | Level to open |
|---|---|
| v1.22.0 / `master` | `L_KPS_AllExamples` (loaded first when the project opens) |
| v1.21.0 | `L_KawaiiPhysicsSample` |

1. Open `Content/KawaiiPhysicsSample/` in the **Content Browser**
2. Double-click the level from the table above
3. Click **Play** or **Simulate** in the toolbar
4. You can watch the sample character's hair and clothing sway

![L_KPS_AllExamples open in the editor, with the toolbar Play button outlined in red](/img/editor/sample-level-play-en.webp)

*`L_KPS_AllExamples` opened in UE 5.8. The red outline marks the **Play** button. The v1.21.0 sample has a different exhibit layout.*

:::tip
Moving and rotating the character makes the swaying parts move more dramatically due to inertia. Open the Animation Blueprint, change the parameters on the KawaiiPhysics node, and compare how the behavior differs.
:::

## Common Issues

### Watch Out for Version Mismatches {#version-mismatch}

The plugin's supported UE versions alone do not tell you whether the sample will launch. **Open the project using the UE version specified in the project configuration.** If you use a precompiled plugin, match its build's UE version to the one you use to open the project. If you need to try opening the project or converting assets in another UE version, do so on a backup and verify the result.

### "This project needs to be rebuilt" appears and the editor will not launch

`Plugins/KawaiiPhysics` or `Plugins/KawaiiPhysicsDev` is still in source form (not yet built).

- If you have a build environment → allow the rebuild in [Method A](#method-a)
- If you do not have a build environment → replace it with a precompiled build in [Method B](#method-b)

### Two plugins are loaded and conflict

If the plugin exists both in the engine (Fab version) and in the project (`Plugins/KawaiiPhysics`), they conflict. Keep only one of them (see [Method B-2](#method-b2)).

## Next Steps

- [Installation](/docs/getting-started/installation) - Add it to your own project
- [Quick Start](/docs/getting-started/quick-start) - Your first setup
- [Basic Concepts](/docs/getting-started/basic-concepts) - Understand how it works

See [Feature Samples](/docs/getting-started/feature-samples) for the themed exhibits.
