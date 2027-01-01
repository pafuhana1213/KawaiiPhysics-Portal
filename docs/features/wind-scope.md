---
title: "Wind Scope"
description: "波形を見て風の強さ・周期を調整し、プリセットを比較するアーティスト向けガイド。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# Wind Scope

<FeatureLead id="強弱の変わり方を数値だけで判断しない" since="v1.22+" audience="アーティスト・TA向け" sample="04_Forces（展示 4.11）">
Procedural Wind の各成分と合成結果をリアルタイム波形で見ながら、強さ・周期の調整やプリセット比較、突風テストを行えます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '数値だけ変えて再生を繰り返しても、強弱が細かすぎる原因がどの風成分なのか分かりにくい',
      solution: 'Constant・Sway・Ripple・Random・Gust・Total を波形で重ねて表示し、強さと周期を切り分けて確認できます',
    },
    {
      problem: 'プリセットを何度も適用して再生し直さないと、違いを比較できない',
      solution: 'プリセット一覧にカーソルを合わせるだけで、比較用の Total 波形を重ねてプレビューできます',
    },
    {
      problem: 'PIE 中に突風や値変更の効きをすぐ試したいが、設定値を汚したくない',
      solution: 'Live モードで編集結果を即反映でき、Test Gust で元設定を変えずに突風だけテストできます',
    },
  ]}
/>

![Wind Scopeウィンドウ。上部にプリセット、テスト突風、コピー、貼り付けと、外力 #0 ProceduralWind、ライブの表示がある。波形はTotalと一斉揺れの成分が重なった正弦波で、下部に表示幅8.0と一時停止がある](/img/editor/wind-scope-ja.webp)

*公式サンプル展示 4.11（SwayForce のみ有効）の Wind Scope。Live（ライブ）表示で一斉揺れ（Sway）の波形を確認できます。*

## 開き方と基本操作 {#open}

1. Animation Blueprint で対象の Kawaii Physics ノードを選びます。
2. Details の **フォース > 外力** カテゴリの先頭にある **`Wind Scope`** ボタンをクリックします（ノードのコンテキストメニュー `Wind Scope (Force [n])` からも開けます）。
3. `Force`（外力）で表示したい Procedural Wind を選びます。
4. `Window`（表示幅）で数周期が見える時間幅に調整し、必要なら `Pause`（一時停止）で波形を止めます。

![KawaiiPhysicsノードのDetailsで、フォース > 外力カテゴリの先頭にWind Scopeボタンがある](/img/editor/wind-scope-button-ja.webp)

## 波形の見方（Preview と Live） {#preview-live}

山が高いほど風が強く、山から次の山までの間隔が長いほど強弱の変化がゆっくりになります。

<DocFigure
  src="/img/generated/artist-presets-wind-wave-ja.svg"
  alt="同じConstant 2、Sway 1で、周期2秒と4秒の風の強さを比較した模式グラフ"
  caption="同じ強さ（Constant=2, Sway=1, Strength Cycle=1）で周期だけ 2 秒と 4 秒に変えた模式比較。"
  maxWidth={420}
/>

### Preview / Live の違いと取得範囲 {#details-波形の詳しい読み方}

| 表示 | データ |
|---|---|
| `Preview` | エディタ側の設定をコピーして計算した波形（Live 対象が取得できないときに表示） |
| `Live` | 実行中ノードから取得したサンプル波形（適用済みの動的更新を含む） |

表示できる成分は `Constant`・`Sway`・`Ripple`・`Strength Cycle`・`Random`・`Gust`・`Total` です。プリセット一覧にカーソルを合わせると、比較用の `Total` 波形が重ねて表示されます。

<details>
<summary>波形のサンプリング位置と停止時の注意点</summary>

- Preview / Live いずれも、**根元（`LengthRate = 0`）でサンプリングされた値**を表示します。毛先の位相遅れ、ボーンごとの力の投影、衝突後のボーン位置までは表示されません。
- Live 対象が存在しても新しいサンプルが届かない tick では直前の表示が保持されるため、波形が止まっていることだけでは Preview への切り替わりや風力 `0` とは判断できません。

</details>

### 共有風（Shared Publisher）を開いたときの挙動 {#details-詳細を調べる}

Shared Publisher の `Shared Wind` も Wind Scope で確認できます。受け取り側（Consumer）の共有風から開いた場合、表示対象が Publisher 側へリダイレクトされることがあります。

- バナーに表示される対象・タグや、**`Show local wind`** / **`Open publisher`** ボタンでローカル値と共有元を見分けられます。
- リダイレクト中は共有パラメータの編集・プリセット適用・Paste が制限されるため、編集したい場合は Publisher を開いて変更してください。

## 編集・コピー＆ペースト・テスト突風 {#details-edit-and-test}

Wind Scope 上で値を変えると、エディタ側のノード設定が更新され（Undo 対応・AnimBP アセットは変更扱い）、Live 対象があれば実行中ノードへもリアルタイムに反映されます。

| 操作 | 作用 |
|---|---|
| `Copy` | 現在の Procedural Wind 設定をクリップボードへコピー |
| `Paste` | クリップボードの対応データをノードへ反映（Live 対象があれば更新要求も送信） |
| `Test Gust` | Live 対象へ `Strength` / `Rise` / `Decay` 指定の一度限りの突風を送信（風の設定値自体は変更なし） |

Live 対象がない状態で `Test Gust` を実行するとスキップされた旨が通知されます。共有風の場合は Publisher 経由で突風が発生します（ゲーム中からの制御は [一時外力](/docs/features/procedural-wind#transient-forces) を参照）。

## プリセットの適用と保存 {#details-presets}

組み込みプリセットとして **`Breeze` / `Strong` / `Storm`** が用意されています。独自の風を保存したい場合は、`Project Settings > Plugins > Kawaii Physics` の **Wind Preset Data Asset**（内部名 `WindScopePresetDataAsset`）に保存先アセットを指定します。

| 操作 | 結果 |
|---|---|
| `Save as Preset > Add New Preset` | 現在値を `Custom n` として追加（`PresetTag` は未設定） |
| `Save as Preset > Overwrite` | 選択項目を上書き（保存先の名前・タグは保持） |
| `Reload` | 指定された Data Asset から一覧を再読み込み |

<details>
<summary>プリセット適用範囲と保存時の注意点</summary>

- **エディタ適用とランタイム API の違い**：`Presets` メニューから適用すると、`ToDynamicParams()` の 11 項目に加えて `Enabled = true` と `TimeScale = 1` も設定されます（ランタイム関数 `ApplyProceduralWindPreset` はこの 2 項目を維持します）。
- **Data Asset の保存とタグ**：保存先アセットが未指定の場合は保存できず Project Settings への案内が表示されます。保存すると Data Asset が未保存状態になります。追加したプリセットをゲーム側の API から呼ぶには、有効な `PresetTag` を設定してください。
- 編集途中で一覧が変わった場合は `Reload` で最新状態を読み込んでから上書き対象を確認してください。なお、風プリセットはノード全体の設定やボーン割り当てを置き換えるものではありません。詳細は [風プリセット](/docs/features/procedural-wind#wind-presets) を参照してください。

</details>

## 関連するUE公式ドキュメント {#ue-docs}

- [Data Assets（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — Data Asset の仕組みとインスタンス作成（UE 5.8; English）

<span id="details-開く前に用意するもの" hidden />
<span id="edit-and-test" hidden />
<span id="つまずいたとき" hidden />
<span id="details-つまずいたとき" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"details-開く前に用意するもの": "/docs/features/wind-scope#details-詳細を調べる", "edit-and-test": "/docs/features/wind-scope#details-edit-and-test", "つまずいたとき": "/docs/features/wind-scope#details-詳細を調べる", "details-つまずいたとき": "/docs/features/wind-scope#details-詳細を調べる"}} to="/docs/features/wind-scope#details-詳細を調べる" label="関連する仕様・操作へ" />
