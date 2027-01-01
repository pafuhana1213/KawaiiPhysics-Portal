---
sidebar_position: 1
title: "インストール"
description: "KawaiiPhysicsのインストール方法。Fab、GitHub、Git Submoduleからの導入手順を解説。"
---

# インストール

KawaiiPhysicsをプロジェクトに導入する方法を説明します。

## 方法1: Fab（推奨）

1. [Fab](https://www.fab.com/ja/listings/f870c07e-0a02-4a78-a888-e52a22794572) からプラグインを取得します。
2. Epic Games Launcherから、使用するUEバージョン（エンジン）にインストールします。
3. プロジェクトを開きます（エディタを起動中の場合は再起動してください）。

## 方法2: GitHubからダウンロード

1. [Releases](https://github.com/pafuhana1213/KawaiiPhysics/releases) から対応バージョンをダウンロードします。
2. プロジェクト直下の `Plugins` フォルダに展開します（フォルダがない場合は作成してください）。
3. プロジェクトを開きます（エディタを起動中の場合は再起動してください）。

```text
YourProject/
├── Content/
├── Plugins/
│   └── KawaiiPhysics/    ← ここに配置
└── YourProject.uproject
```

## 方法3: Git Submodule

```bash
cd YourProject
git submodule add https://github.com/pafuhana1213/KawaiiPhysics.git Plugins/KawaiiPhysics
```

## プラグインの有効化

1. **Edit > Plugins** を開きます。
2. 検索欄に `KawaiiPhysics` と入力して検索します。
3. **Enabled** にチェックを入れます。
4. エディタを再起動します。

![Pluginsウィンドウで「KawaiiPhysics」を検索し、Enabledにチェックが入った実際の画面](/img/editor/plugin-enable-ja.webp)

*UE 5.8での画面例です。表示されるバージョン番号は、導入したプラグインのバージョンによって異なります。*

## 確認

プラグインが正しくインストールされると、Animation Blueprintのノード一覧に **Kawaii Physics** が表示されます。

![AnimGraphでのKawaiiPhysicsノード](/img/animgraph-example.jpg)
