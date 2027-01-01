---
sidebar_position: 1
title: "インストール"
description: "KawaiiPhysicsのインストール方法。Fab、GitHub、Git Submoduleからの導入手順を解説。"
---

# インストール

<FeatureLead since="UE 5.3〜5.9 対応" audience="すべてのユーザー">
KawaiiPhysics をプロジェクトへ導入し、Animation Blueprint で使える状態にするまでの手順です。ビルド不要で最も手軽な <strong>Fab</strong> からの導入をおすすめします。
</FeatureLead>

## 1. プラグインを入手する

開発環境に合わせて、いずれかの方法で導入してください。

<Tabs>
  <TabItem value="fab" label="Fab（推奨）" default>

1. [Fab](https://www.fab.com/ja/listings/f870c07e-0a02-4a78-a888-e52a22794572) から KawaiiPhysics を取得します。
2. Epic Games Launcher を開き、使用する UE バージョン（エンジン）へインストールします。
3. プロジェクトを開きます（エディタを起動中の場合は再起動してください）。

  </TabItem>
  <TabItem value="github" label="GitHub Releases">

1. [GitHub Releases](https://github.com/pafuhana1213/KawaiiPhysics/releases) から使用する UE バージョンに対応したリリースをダウンロードします。
2. プロジェクト直下の `Plugins` フォルダに展開します（フォルダがない場合は新規作成してください）。
3. プロジェクトを開きます（エディタを起動中の場合は再起動してください）。

```text
YourProject/
├── Content/
├── Plugins/
│   └── KawaiiPhysics/    ← ここに配置
└── YourProject.uproject
```

  </TabItem>
  <TabItem value="submodule" label="Git Submodule">

C++ ビルド環境があり、Git でプラグインのバージョンを管理したい場合は Submodule として追加できます。

```bash
cd YourProject
git submodule add https://github.com/pafuhana1213/KawaiiPhysics.git Plugins/KawaiiPhysics
```

  </TabItem>
</Tabs>

## 2. プラグインを有効化する

1. エディタのメニューから **Edit > Plugins** を開きます。
2. 検索欄に `KawaiiPhysics` と入力します。
3. **Enabled** にチェックを入れます。
4. 画面の案内に従ってエディタを再起動します。

![Pluginsウィンドウで「KawaiiPhysics」を検索し、Enabledにチェックが入った実際の画面](/img/editor/plugin-enable-ja.webp)

*UE 5.8 での画面例です。表示されるバージョン番号は導入したプラグインによって異なります。*

## 3. 導入を確認する

再起動後、Animation Blueprint の AnimGraph で右クリックし、ノード一覧に **Kawaii Physics** が表示されていれば導入完了です。

![AnimGraphでのKawaiiPhysicsノード](/img/animgraph-example.jpg)

## 次のステップ

<DocCardGrid columns={2}>
  <DocCard
    to="/docs/getting-started/quick-start"
    eyebrow="自分のキャラで試す"
    title="クイックスタート"
    description="ノード配置から Root Bone 設定、最初の揺れ確認までを5分で進めます。"
    cta="クイックスタートへ →"
  />
  <DocCard
    to="/docs/getting-started/sample-project"
    eyebrow="公式サンプルで学ぶ"
    title="公式サンプルを動かす"
    description="髪・スカート・コリジョン・風の比較展示を UE 上で動かして確認できます。"
    cta="サンプル手順へ →"
  />
</DocCardGrid>
