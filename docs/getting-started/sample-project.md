---
sidebar_position: 2
title: "公式サンプルを動かす"
description: "KawaiiPhysics公式サンプルプロジェクト（KawaiiPhysicsSample）の動かし方。C++ビルド環境がある場合・ない場合（Release / Fab利用）それぞれの手順を解説します。"
---

# 公式サンプルを動かす

<FeatureLead since="v1.22.0 サンプル（UE 5.8）" audience="はじめて使う方・アーティスト向け" sample="L_KPS_AllExamples">
公式サンプルプロジェクト（<code>KawaiiPhysicsSample</code>）を開き、髪や服の物理挙動と7テーマの比較展示を UE 上で動かして確認する手順です。
</FeatureLead>

:::note 対応する UE バージョンについて
最新の v1.22.0 サンプルは **UE 5.8** で作成されています。プラグイン本体は UE 5.3〜5.9 に対応しますが（5.9 は v1.22.1 から）、v1.22.0 サンプルのアセットは UE 5.7 以前では開けません。UE 5.3〜5.7 で試す場合は、下の折りたたみにある v1.21.0 サンプルをご利用ください。
:::

## 1. サンプルプロジェクトを入手する

初めて動かす場合は、最新の **v1.22.0**（タグ `20261130-v1.22.0`）を入手してください。

- [v1.22.0 のソース ZIP をダウンロード](https://github.com/pafuhana1213/KawaiiPhysics/archive/refs/tags/20261130-v1.22.0.zip)
- または Git でタグを指定してクローン：

```bash
git clone --branch 20261130-v1.22.0 --depth 1 https://github.com/pafuhana1213/KawaiiPhysics.git
```

<details>
<summary>プロジェクト構成・旧バージョン（v1.21.0）・開発版（master）について</summary>

### フォルダ構成と主要ファイル

| 項目 | 内容 |
|---|---|
| プロジェクトファイル | `KawaiiPhysicsSample.uproject` |
| サンプルレベル（v1.22.0） | `Content/KawaiiPhysicsSample/L_KPS_AllExamples` |
| プラグイン本体の対応 UE | 5.3〜5.9（詳しくは [対応表](/docs/#supported-versions)） |

```text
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
│   ├── KawaiiPhysics/                   ← プラグイン本体（C++ソース）
│   └── KawaiiPhysicsDev/                ← 開発用プラグイン（自動テスト用。配布物には含まれない）
└── KawaiiPhysicsSample.uproject         ← このプロジェクトファイルを開く
```

[`KawaiiPhysicsSample.uproject`](https://github.com/pafuhana1213/KawaiiPhysics/blob/20261130-v1.22.0/KawaiiPhysicsSample.uproject) は UE 5.8 向けに設定されており、`ModelContextProtocol`、`EditorToolset`、`SlateInspectorToolset` の各プラグインが有効になっています。

### UE 5.3〜5.7 で試す場合（v1.21.0）

タグ `20260624-v1.21.0` のサンプルは UE 5.3 に設定されています（展示構成は v1.22.0 と異なります）。

- [v1.21.0 のソース ZIP をダウンロード](https://github.com/pafuhana1213/KawaiiPhysics/archive/refs/tags/20260624-v1.21.0.zip)
- [v1.21.0 のリリース](https://github.com/pafuhana1213/KawaiiPhysics/releases/tag/20260624-v1.21.0)（UE バージョンごとのプリコンパイル版）

### 開発版 `master`

`master` は次期バージョン向けの開発中コンテンツを含む場合があります。試す場合は「C++ ビルド環境あり」の手順でソースからビルドしてください（公開済みプリコンパイル版とは互換性がない可能性があります）。

```bash
git clone --branch master --depth 1 https://github.com/pafuhana1213/KawaiiPhysics.git
```

</details>

## 2. プロジェクトを開く

リポジトリ内の `Plugins` フォルダには **C++ ソースコード** が入っているため、そのまま開くにはビルドが必要です。C++ ビルド環境の有無に合わせてタブを選んでください。

<span id="method-b" hidden />
<span id="method-b2" hidden />
<span id="method-a" hidden />

<Tabs>
  <TabItem value="no-cpp" label="C++ビルド環境なし（Release / Fab）" default>

ビルド済みのプリコンパイル版プラグインを使うことで、Visual Studio なしで起動できます。

:::warning UE バージョンを一致させてください
プリコンパイル版は **UE バージョンごとに別物** です。v1.22.0 サンプルを開く場合は、必ず **UE 5.8 用** を使用してください。
:::

### 下準備：開発用プラグイン（`KawaiiPhysicsDev`）を外す

v1.22.0 サンプルでは自動テスト用の C++ プラグイン `KawaiiPhysicsDev` が有効になっています（v1.21.0 サンプルでは不要）。先に次の2点を行ってください。

1. サンプルの `Plugins/KawaiiPhysicsDev` フォルダを **丸ごと削除** します。
2. `KawaiiPhysicsSample.uproject` をテキストエディタで開き、`Plugins` 配列から次のブロックを削除して保存します。

```json
{
	"Name": "KawaiiPhysicsDev",
	"Enabled": true
},
```

### 方法 B-1：GitHub Release のプリコンパイル版に差し替える

1. [v1.22.0 リリース](https://github.com/pafuhana1213/KawaiiPhysics/releases/tag/20261130-v1.22.0) の **Assets** から、UE 5.8 用の ZIP（`KawaiiPhysics_5.8_1.22.0.zip`）をダウンロードして展開します（中に `Binaries` フォルダを含む `KawaiiPhysics` フォルダが入っています）。
2. サンプル内の `Plugins/KawaiiPhysics` フォルダを **丸ごと削除** します。
3. 展開したプリコンパイル版の `KawaiiPhysics` フォルダを `Plugins/` へ配置します。

```text
KawaiiPhysicsSample/
└── Plugins/
    └── KawaiiPhysics/    ← ソース版を削除し、プリコンパイル版に置き換える
        ├── Binaries/     ← ビルド済みバイナリ
        ├── Content/
        └── KawaiiPhysics.uplugin
```

4. `KawaiiPhysicsSample.uproject` をダブルクリックして UE 5.8 で開きます。

### 方法 B-2：Fab 版（エンジン導入済み）を使う

[Fab](https://www.fab.com/ja/listings/f870c07e-0a02-4a78-a888-e52a22794572) からエンジンに KawaiiPhysics をインストール済みの場合は、差し替えも不要です。

1. Epic Games Launcher で、対象の UE バージョンに Fab 版 KawaiiPhysics がインストール済みであることを確認します。
2. サンプル内の `Plugins/KawaiiPhysics` フォルダを **丸ごと削除** します（残したままだとソース版が優先されビルドエラーになります）。
3. `KawaiiPhysicsSample.uproject` をダブルクリックして開きます。エンジン側の Fab 版が読み込まれ、ビルドなしで起動します。

  </TabItem>
  <TabItem value="with-cpp" label="C++ビルド環境あり（Visual Studio）">

お使いの UE バージョンに対応した **Visual Studio（C++ によるゲーム開発ワークロード）** がある場合は、リポジトリのソースのままビルドして開けます（セットアップ手順は [UE 公式ドキュメント](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/setting-up-visual-studio-development-environment-for-cplusplus-projects-in-unreal-engine) を参照）。

1. （任意）`KawaiiPhysicsSample.uproject` を右クリックし、**Generate Visual Studio project files** を実行します。
2. `KawaiiPhysicsSample.uproject` をダブルクリックします。
3. 「モジュールが見つかりません。リビルドしますか？」と表示されたら **はい** を選択します。
4. コンパイルが完了するとエディタが起動します。プラグインを改造して挙動を試したい場合もこの方法がおすすめです。

  </TabItem>
</Tabs>

## 3. サンプルレベルを再生する {#play-sample}

プロジェクトが起動したら、レベルを開いて **Play** または **Simulate** で動きを確認します。

| バージョン | 開くレベル（`Content/KawaiiPhysicsSample/` 内） |
|---|---|
| v1.22.0 / `master` | `L_KPS_AllExamples`（起動時に自動で開きます） |
| v1.21.0 | `L_KawaiiPhysicsSample` |

![L_KPS_AllExamplesをエディタで開いた実際の画面。ツールバーのPlayボタンを赤枠で示している](/img/editor/sample-level-play-ja.webp)

*`L_KPS_AllExamples` を UE 5.8 で開いた画面です。赤枠の **Play** ボタンを押して展示を確認できます。*

:::tip
キャラクターを移動・回転させると慣性で大きく揺れます。各展示の Animation Blueprint を開いてパラメータを変更し、挙動の違いを試してみてください。
:::

## よくあるトラブル

### バージョンの不一致に注意 {#version-mismatch}

プラグイン本体の対応範囲と、サンプルプロジェクトの対象 UE バージョンは異なります。**必ずサンプルの対象 UE バージョンで開き**、プリコンパイル版も同じ UE バージョン用を使用してください。別バージョンへの変換を試す場合は、事前にバックアップを取ってください。

### 「このプロジェクトはリビルドが必要です」と出て起動しない

`Plugins/KawaiiPhysics` または `Plugins/KawaiiPhysicsDev` が未ビルドのソースのままになっています。

- ビルド環境がある場合 → 「C++ビルド環境あり」タブの手順でリビルドを許可してください。
- ビルド環境がない場合 → 「C++ビルド環境なし」タブの手順で `KawaiiPhysicsDev` の削除とプリコンパイル版への差し替えを行ってください。

### プラグインが2つ読み込まれて競合する

エンジン（Fab 版）とプロジェクト（`Plugins/KawaiiPhysics`）の両方にプラグインがあると競合します。どちらか一方だけを残してください。

## 次のステップ

<DocCardGrid columns={2}>
  <DocCard
    to="/docs/getting-started/feature-samples"
    eyebrow="展示を効率よく回る"
    title="Feature Samples（7テーマ展示）"
    description="展示番号の一覧や、PIE 中のショートカット操作（H / B キーなど）を確認できます。"
    cta="展示一覧を見る →"
  />
  <DocCard
    to="/docs/getting-started/quick-start"
    eyebrow="自分のプロジェクトで使う"
    title="クイックスタート"
    description="自分のキャラクターの AnimGraph に KawaiiPhysics を組み込む手順です。"
    cta="クイックスタートへ →"
  />
</DocCardGrid>
