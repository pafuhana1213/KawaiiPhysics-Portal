---
sidebar_position: 1
title: "Installation"
description: "How to install KawaiiPhysics using Fab, GitHub Releases, or Git Submodule."
---

# Installation

<FeatureLead since="UE 5.3–5.9" audience="All Users">
Install KawaiiPhysics into your project and enable it for use in Animation Blueprints. Installing from <strong>Fab</strong> is recommended because it requires no C++ compilation.
</FeatureLead>

## 1. Get the Plugin

Choose the installation method that best fits your development environment.

<Tabs>
  <TabItem value="fab" label="Fab (Recommended)" default>

1. Acquire KawaiiPhysics from [Fab](https://www.fab.com/ja/listings/f870c07e-0a02-4a78-a888-e52a22794572).
2. Open the Epic Games Launcher and install it to your target Unreal Engine version.
3. Open your project (restart the editor if it is already running).

  </TabItem>
  <TabItem value="github" label="GitHub Releases">

1. Download the release matching your UE version from [GitHub Releases](https://github.com/pafuhana1213/KawaiiPhysics/releases).
2. Extract it into your project's `Plugins` folder (create the folder if it does not exist).
3. Open your project (restart the editor if it is already running).

```text
YourProject/
├── Content/
├── Plugins/
│   └── KawaiiPhysics/    ← Place here
└── YourProject.uproject
```

  </TabItem>
  <TabItem value="submodule" label="Git Submodule">

If you have a C++ build environment and want to track the plugin version with Git, add it as a submodule:

```bash
cd YourProject
git submodule add https://github.com/pafuhana1213/KawaiiPhysics.git Plugins/KawaiiPhysics
```

  </TabItem>
</Tabs>

## 2. Enable the Plugin

1. Open **Edit > Plugins** from the editor menu.
2. Type `KawaiiPhysics` in the search box.
3. Check **Enabled**.
4. Follow the prompt to restart the editor.

![The Plugins window filtered to KawaiiPhysics with its Enabled box checked](/img/editor/plugin-enable-en.webp)

*Example in UE 5.8. The displayed version number depends on the plugin version you installed.*

## 3. Verify Installation

After restarting, open an Animation Blueprint, right-click in the AnimGraph, and confirm that **Kawaii Physics** appears in the node list.

![KawaiiPhysics node in AnimGraph](/img/animgraph-example.jpg)

## Next Steps

<DocCardGrid columns={2}>
  <DocCard
    to="/docs/getting-started/quick-start"
    eyebrow="Try on your character"
    title="Quick Start"
    description="Place a node, assign a Root Bone, and verify your first sway in 5 minutes."
    cta="Go to Quick Start →"
  />
  <DocCard
    to="/docs/getting-started/sample-project"
    eyebrow="Learn from official exhibits"
    title="Run the Official Sample"
    description="Explore side-by-side exhibits for hair, skirts, collisions, and wind in Unreal Engine."
    cta="Open sample guide →"
  />
</DocCardGrid>
