---
title: "Wind Scope"
description: "波形を見て風の強さ・周期を調整し、プリセットを比較するアーティスト向けガイド。"
---

import LegacyReference from '@site/src/components/LegacyReference';

import DocFigure from '@site/src/components/DocFigure';

# Wind Scope

:::tip バージョン情報
v1.22.0で追加
:::

## 概要 {#強弱の変わり方を数値だけで判断しない}

髪をゆっくりなびかせたいのに、風の強弱が細かく変化しすぎて落ち着かなく見えることがあります。Procedural Windの値を変えて再生を繰り返しても、どの成分が原因なのか把握しにくい場合があります。

Wind Scopeを使うと、風の各成分と合成結果を波形で視覚的に確認できます。強弱の間隔（周期）と力の強さを切り分けて調整できるため、数値の変更がどのように見た目へ影響するかを把握しやすくなります。

## PreviewとLive {#preview-live}

山が高いほど風の値が大きく、山から次の山までの間隔が長いほど強弱がゆっくり変わります。下の例は、強さを同じにして周期だけを2秒と4秒にした比較です。

<DocFigure src="/img/generated/artist-presets-wind-wave-ja.svg" alt="同じConstant 2、Sway 1で、周期2秒と4秒の風の強さを比較した模式グラフ" caption="模式波形: 周期だけを2秒から4秒へ変えた例です。波の高さが同じでも強弱の間隔が変わります。なお、実際のUI表示や髪・布の物理挙動そのものを予測する図ではありません。" maxWidth={420} />

図ではConstant=2、Sway=1、Strength Cycleの倍率1、ほかの力成分0を使っています。

### 波形の取得範囲 {#details-波形の詳しい読み方}

| 表示 | データ |
|------|--------|
| Preview | エディタ側の設定をコピーして計算した波形（Live対象が取得できない場合の表示） |
| Live | 取得できた実行中ノードのサンプル波形（適用済みの動的更新を含む） |

波形として表示できるのは、Constant、Sway、Ripple、Strength Cycle、Random、Gust、Totalの各成分です。表示する時間幅は `Window` で調整でき、`Pause` で波形の更新を一時停止できます。また、プリセット一覧にカーソルを合わせると、比較用のTotal波形が重ねて表示されます。

Preview・Liveのどちらのモードでも、表示されるのは根元（LengthRate=0）でサンプリングされた値です。毛先の位相遅れやボーンごとの力の投影、衝突後のボーン位置までは表示されません。また、Live対象が存在しても新しいサンプルが届かないtickでは直前の表示が保持されるため、波形が止まっていることだけではPreviewへの切り替わりや風力0とは判断できません。

## Wind Scopeの起動 {#open}

1. Animation Blueprintで対象のKawaii Physicsノードを選びます。
2. Detailsの `Wind Scope` を開きます。ボタンは **フォース > 外力** カテゴリの先頭にあります。
3. `Force`（日本語UIでは **外力**）で表示したい風を選びます。
4. `Window`（**表示幅**）で数周期が見える時間幅にします。
5. `Pause`（**一時停止**）で波形の表示を止めます。

![KawaiiPhysicsノードのDetailsで、フォース > 外力カテゴリの先頭にWind Scopeボタンがある](/img/editor/wind-scope-button-ja.webp)

![Wind Scopeウィンドウ。上部にプリセット、テスト突風、コピー、貼り付けと、外力 #0 ProceduralWind、ライブの表示がある。波形はTotalと一斉揺れの成分が重なった正弦波で、下部に表示幅8.0と一時停止がある](/img/editor/wind-scope-ja.webp)

*公式サンプル展示4.11（SwayForceだけを有効にした風）のWind Scopeです。Live（日本語UIでは **ライブ**）表示で、一斉揺れ（Sway）の成分だけが波形になっています。*

### 起動と共有元の解決 {#details-詳細を調べる}

Wind Scopeは、Detailsパネルの `Wind Scope` ボタン、またはノードのコンテキストメニューにある `Wind Scope (Force [n])` から開けます。ウィンドウ内の `Force` で対象の外力インデックスを確認でき、Shared Publisherの `Shared Wind` も表示対象になります。

受け取り側の共有風から開いた場合、編集対象がPublisherへリダイレクトされることがあります。バナーに表示される対象・タグや、`Show local wind` / `Open publisher` のボタンを使ってローカル値と共有元を見分けられます。リダイレクトされた状態では共有パラメータの編集・プリセット適用・Pasteが制限されるため、編集したい場合はPublisherを開いて変更してください。

## 編集・クリップボード・テスト突風 {#details-edit-and-test}

Wind Scope上で値を編集すると、エディタ側のノード設定が変更され、Live対象が取得できる場合は実行中のノードへも動的更新が送られます。Undo用トランザクションに対応していますが、AnimBPアセットを変更する操作になります。

| 操作 | 作用 |
|------|------|
| Copy | 現在のProcedural Wind設定をクリップボードへコピー |
| Paste | クリップボードの対応データをノードへ反映（Live対象があれば更新要求も送信） |
| Test Gust | Live対象へ `Strength` / `Rise` / `Decay` を指定した一度限りのテスト突風を送信（風の設定値自体は変更なし） |

Live対象が存在しない状態で `Test Gust` を実行すると、スキップされた旨が通知されます。共有風の場合はPublisher経由で突風が発生します。ゲーム中にハンドルを使って突風を制御する方法については、[一時外力](/docs/features/procedural-wind#transient-forces)を参照してください。

### プリセット適用と保存 {#details-presets}

`Presets` メニューからプリセットを選んで適用すると、`ToDynamicParams()` に含まれる11項目に加えて、`Enabled=true` と `TimeScale=1` も設定されます。通常のランタイム関数 `ApplyProceduralWindPreset` はこの2項目を変更せず維持するため、適用範囲が異なります。

独自アセットは `Project Settings > Plugins > Kawaii Physics` の **Wind Preset Data Asset**（内部名 `WindScopePresetDataAsset`）に指定します。組み込みは Breeze / Strong / Storm です。

| 操作 | 結果 |
|------|------|
| Save as Preset > Add New Preset | 現在値を Custom n として追加（PresetTagは未設定） |
| Save as Preset > Overwrite | 選択項目を上書き（保存先の名前・タグは保持） |
| Reload | 指定されたData Assetから一覧を再読み込み |

プリセットを保存すると対象のData Assetが変更され、未保存状態になります。保存先アセットが未指定の場合は保存できず、Project Settingsへの案内が表示されます。新規追加したプリセットをゲーム側のAPIから呼び出すには、有効な `PresetTag` を設定してください。

編集の途中でプリセット一覧が変わった場合は、`Reload` で最新の状態を読み込んでから上書き対象を確認してください。なお、風プリセットはノード全体の設定やボーン割り当てを置き換えるものではありません。保存される項目やランタイム適用の条件については、[風プリセット](/docs/features/procedural-wind#wind-presets)を参照してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [Data Assets（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — データをアセットとして保存する仕組みと、既存クラスのData Assetインスタンスの作成を確認できます。 (UE 5.8; English)

<span id="details-開く前に用意するもの" hidden />
<span id="edit-and-test" hidden />
<span id="つまずいたとき" hidden />
<span id="details-つまずいたとき" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"details-開く前に用意するもの": "/docs/features/wind-scope#details-詳細を調べる", "edit-and-test": "/docs/features/wind-scope#details-edit-and-test", "つまずいたとき": "/docs/features/wind-scope#details-詳細を調べる", "details-つまずいたとき": "/docs/features/wind-scope#details-詳細を調べる"}} to="/docs/features/wind-scope#details-詳細を調べる" label="関連する仕様・操作へ" />
