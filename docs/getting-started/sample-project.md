---
sidebar_position: 2
title: "公式サンプルを動かす"
description: "KawaiiPhysics公式サンプルプロジェクト（KawaiiPhysicsSample）の動かし方。C++ビルド環境がある場合・ない場合（Release / Fab利用）それぞれの手順を解説します。"
---

# 公式サンプルを動かす

公式サンプルで髪や服の物理挙動を試せます。初めて動かす場合は最新のv1.22.0サンプルを選んでください。UE 5.3〜5.7で試す場合は、v1.21.0のサンプルを使います。

:::note
v1.22.0のサンプルは **UE 5.8** で作られています。プラグイン本体はUE 5.3〜5.9に対応しますが（5.9はv1.22.1から）、サンプルのアセットは5.7以前では開けません。
:::

## サンプルの中身

[KawaiiPhysics リポジトリ](https://github.com/pafuhana1213/KawaiiPhysics) のトップ階層は以下の構成です。

```
KawaiiPhysics/
├── Config/
├── Content/
│   └── KawaiiPhysicsSample/
│       ├── L_KPS_AllExamples.umap       ← 全テーマの展示を並べたレベル
│       ├── Examples/                    ← テーマ別の展示
│       ├── Presets/                     ← 設定プリセット
│       ├── Model/
│       └── Other/
├── Plugins/
│   ├── KawaiiPhysics/                    ← プラグイン本体（C++ソース）
│   └── KawaiiPhysicsDev/                 ← 開発用プラグイン（自動テストなど。配布物には含まれない）
└── KawaiiPhysicsSample.uproject          ← このプロジェクトファイルを開く
```

| 項目 | 内容 |
|------|------|
| プロジェクトファイル | `KawaiiPhysicsSample.uproject` |
| サンプルレベル | `Content/KawaiiPhysicsSample/L_KPS_AllExamples` |
| v1.22.xプラグインの対応UEバージョン | 5.3〜5.9（5.9はv1.22.1から。詳しくは[対応表](/docs/#supported-versions)を参照） |

表の対応UEバージョンはプラグイン本体の対応範囲です。サンプルのアセットやレベルが別のUEバージョンで開けるとは限りません。

:::info
リポジトリの `Plugins` フォルダに含まれるプラグインは **C++ソースコード** で提供されています。そのままプロジェクトを開くにはプラグインのビルドが必要です。ビルド環境がない場合は、後述の[ビルド環境がない場合の手順](#method-b)でプリコンパイル版に差し替えてください。
:::

## サンプルプロジェクトの入手

### v1.22.0（推奨）

タグ `20261130-v1.22.0` を指定して入手します。[`KawaiiPhysicsSample.uproject`](https://github.com/pafuhana1213/KawaiiPhysics/blob/20261130-v1.22.0/KawaiiPhysicsSample.uproject) はUE 5.8向けに設定されており、`ModelContextProtocol`、`EditorToolset`、`SlateInspectorToolset` の各プラグインが有効になっています。

- [v1.22.0のソースZIPをダウンロード](https://github.com/pafuhana1213/KawaiiPhysics/archive/refs/tags/20261130-v1.22.0.zip)する
- またはGitでタグを指定してクローンする

```bash
git clone --branch 20261130-v1.22.0 --depth 1 https://github.com/pafuhana1213/KawaiiPhysics.git
```

C++ソースからビルドする場合は、UE 5.8のビルド環境を用意してください。ビルド環境がない場合は、[方法B](#method-b)でプリコンパイル版を使います。

### v1.21.0（UE 5.3〜5.7で試す場合）

タグ `20260624-v1.21.0` のサンプルは、UE 5.3に設定されています。展示の構成はv1.22.0と異なります。

- [v1.21.0のソースZIPをダウンロード](https://github.com/pafuhana1213/KawaiiPhysics/archive/refs/tags/20260624-v1.21.0.zip)
- [v1.21.0のリリース](https://github.com/pafuhana1213/KawaiiPhysics/releases/tag/20260624-v1.21.0)（UEバージョンごとのプリコンパイル版）

### 開発版 `master`

`master` は次のバージョンに向けた開発中の内容を含むことがあります。試す場合は [方法A](#method-a) でソースからビルドしてください。公開済みのプリコンパイル版は、`master` の開発中コンテンツと互換性がない可能性があります。

```bash
git clone --branch master --depth 1 https://github.com/pafuhana1213/KawaiiPhysics.git
```

:::tip
入手したサンプルが対象とするUEバージョンで開いてください。以下の方法Aまたは方法Bから、環境とバージョンに合う手順を選びます。
:::

---

## 方法A: ビルド環境がある場合（Visual Studio + C++） {#method-a}

Visual Studioなど、UEのC++をビルドできる環境がある場合は、ソースのまま開けます。

:::note
事前に **Visual Studio（C++によるゲーム開発 ワークロード）** など、お使いのUEバージョンに対応したビルド環境を用意してください。セットアップ方法は[公式ドキュメント](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/setting-up-visual-studio-development-environment-for-cplusplus-projects-in-unreal-engine)を参照してください。
:::

### 手順

1. （任意）`KawaiiPhysicsSample.uproject` を右クリックし、**Generate Visual Studio project files** を実行します。
2. `KawaiiPhysicsSample.uproject` をダブルクリックします。
3. 「モジュールが見つかりません。リビルドしますか？」というダイアログが出たら **はい** を選択します。
4. プラグインのコンパイルが走り、完了するとエディタが起動します。

ビルドが通れば、入手したバージョンのソースコードを使ってサンプルを試せます。プラグインを改造して挙動を試したい場合もこの方法がおすすめです。

そのまま [サンプルレベルを開いて再生する](#play-sample) に進んでください。

---

## 方法B: ビルド環境がない場合（Release / Fabのプリコンパイル版を使う） {#method-b}

以下はv1.22.0のサンプル向けの手順です。C++のビルド環境がない場合は、**プリコンパイル済み（ビルド済み）のプラグイン** を使ってサンプルを開きます。GitHub Release版とFab版のどちらかを選べます。

:::warning
プリコンパイル版は **UEのバージョンごとに別物** です。v1.22.0のサンプルではUE 5.8用を使ってください。
:::

:::note 開発用プラグインを外す
v1.22.0のサンプルでは、開発用のC++プラグイン `KawaiiPhysicsDev` が有効になっています。配布されているプリコンパイル版には含まれないため、どちらの方法でも、先に次の2つを行ってください。v1.21.0のサンプルでは不要です。

1. サンプルプロジェクトの `Plugins/KawaiiPhysicsDev` フォルダを **丸ごと削除** します。
2. `KawaiiPhysicsSample.uproject` をテキストエディタで開き、`Plugins` から次の項目を削除します。

```json
{
	"Name": "KawaiiPhysicsDev",
	"Enabled": true
},
```
:::

### 方法B-1: GitHub Releaseのプリコンパイル版に差し替える

GitHub Releaseで配布しているUEバージョンごとのビルド済みプラグインへ、サンプルのプラグインを差し替えます。リリースの **Assets** に使用するUEバージョンのzipがまだない場合は、公開されるまでお待ちいただくか、[方法A](#method-a)を使ってください。

1. [v1.22.0リリース](https://github.com/pafuhana1213/KawaiiPhysics/releases/tag/20261130-v1.22.0) の **Assets** から、UE 5.8用のzip（`KawaiiPhysics_5.8_1.22.0.zip`）をダウンロードします。
2. zipを展開すると、`Binaries` フォルダを含む `KawaiiPhysics` フォルダが作成されます。
3. 入手したサンプルプロジェクトの `Plugins/KawaiiPhysics` フォルダを **丸ごと削除** します。
4. 代わりに、展開したプリコンパイル版の `KawaiiPhysics` フォルダを `Plugins/` に配置します。

```text
KawaiiPhysicsSample/
└── Plugins/
    └── KawaiiPhysics/    ← ソース版を削除し、プリコンパイル版に置き換える
        ├── Binaries/     ← ビルド済みバイナリが入っている
        ├── Content/
        └── KawaiiPhysics.uplugin
```

5. `KawaiiPhysicsSample.uproject` をダブルクリックし、対応するUEバージョンで開きます。ビルドなしでエディタが起動します。

### 方法B-2: Fab版（エンジンにインストール済みのプラグイン）を使う {#method-b2}

[Fab](https://www.fab.com/ja/listings/f870c07e-0a02-4a78-a888-e52a22794572) からエンジンにKawaiiPhysicsをインストール済みの場合は、プロジェクト側のソースプラグインを取り除くだけで、エンジンにインストールされたプリコンパイル版が使われます。

1. Epic Games Launcherから、お使いのUEバージョンにKawaiiPhysics（Fab版）をインストール済みであることを確認します。
2. 入手したサンプルプロジェクトの `Plugins/KawaiiPhysics` フォルダを **丸ごと削除** します。
3. `KawaiiPhysicsSample.uproject` をダブルクリックし、対応するUEバージョンで開きます。プロジェクト内にプラグインがなくなることで、エンジン側のFab版が読み込まれ、ビルドなしで起動します。

:::note
方法B-2でプロジェクトの `Plugins/KawaiiPhysics` を残したままにすると、UEはプロジェクト側のソースプラグインを優先してビルドしようとします。必ずフォルダごと削除してください。
:::

そのまま [サンプルレベルを開いて再生する](#play-sample) に進んでください。

---

## サンプルレベルを開いて再生する {#play-sample}

プロジェクトが起動したら、デモを確認します。開くレベルは、入手したバージョンで異なります。

| バージョン | 開くレベル |
|---|---|
| v1.22.0 / `master` | `L_KPS_AllExamples`（プロジェクトを開くと最初に読み込まれます） |
| v1.21.0 | `L_KawaiiPhysicsSample` |

1. **Content Browser** で `Content/KawaiiPhysicsSample/` を開きます。
2. 上の表のレベルをダブルクリックして開きます。
3. ツールバーの **Play**（プレイ）または **Simulate**（シミュレート）を実行します。
4. サンプルキャラクターの髪や服が揺れる様子を確認できます。

![L_KPS_AllExamplesをエディタで開いた実際の画面。ツールバーのPlayボタンを赤枠で示している](/img/editor/sample-level-play-ja.webp)

*`L_KPS_AllExamples` をUE 5.8で開いた画面です。赤枠が **Play** ボタンです。v1.21.0のサンプルは展示の構成が異なります。*

:::tip
キャラクターを移動・回転させると、慣性で揺れものが大きく動きます。Animation Blueprintを開いてKawaiiPhysicsノードのパラメータを変更し、挙動の違いを試してみてください。
:::

## よくあるトラブル

### バージョンの不一致に注意 {#version-mismatch}

プラグイン本体の対応UEバージョンと、サンプルプロジェクトの対象UEバージョンは異なります。**必ずサンプルの対象UEバージョンで開いてください。** プリコンパイル版を使う場合も、同じUEバージョン向けのビルドを使用します。別のUEバージョンでの起動やアセット変換を試す場合は、事前にプロジェクトをバックアップした上で行ってください。

### 「このプロジェクトはリビルドが必要です」と出てエディタが起動しない

`Plugins/KawaiiPhysics` または `Plugins/KawaiiPhysicsDev` がソースコードのまま（ビルド未実施）の状態です。

- ビルド環境がある場合 → [方法A](#method-a) でリビルドを許可してください
- ビルド環境がない場合 → [方法B](#method-b) でプリコンパイル版に差し替えてください

### プラグインが2つ読み込まれて競合する

エンジン（Fab版）とプロジェクト（`Plugins/KawaiiPhysics`）の両方にプラグインがあると競合します。どちらか一方だけにしてください（[方法B-2](#method-b2)を参照）。

## 次のステップ

- [Feature Samples](/docs/getting-started/feature-samples) - 7テーマの展示一覧と操作方法
- [インストール](/docs/getting-started/installation) - 自分のプロジェクトへ導入する
- [クイックスタート](/docs/getting-started/quick-start) - 最初のセットアップ
- [基本概念](/docs/getting-started/basic-concepts) - 仕組みを理解する
