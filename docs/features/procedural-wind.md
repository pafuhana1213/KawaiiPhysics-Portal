---
title: "Procedural Wind"
description: "風の揺れを作り、短い突風と風プリセットを演出・再利用に使う方法。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# Procedural Wind

<FeatureLead id="when-to-use" since="v1.22+" audience="アーティスト・TA向け" sample="04_Forces（展示 4.11）/ 06_Runtime（展示 6.4）">
一定の風に周期的な強弱・毛先への波の伝播・ランダムな揺らぎ・短い突風を組み合わせて、自然な風表現をノード単体で作れます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '一定方向へ流すだけの風では、髪や服のなびきが単調に見える',
      solution: 'Constant・Sway・Ripple・Random を足し合わせ、自然な強弱や毛先へ伝わる波を細かく調整できます',
    },
    {
      problem: '着地や大技の瞬間だけ強い風を当てたいが、通常の風パラメータを書き換えて戻す管理が大変',
      solution: 'Trigger Gust Notify や API で「立ち上がり・維持・減衰」つきの突風を重ね掛けできます',
    },
    {
      problem: '別衣装や別シーンで同じ風の雰囲気を再現したいが、毎回手入力し直すのが面倒',
      solution: 'Wind Preset Data Asset に保存し、Wind Scope からワンクリックで再利用・比較できます',
    },
  ]}
/>

<DocVideo
  src="/video/sample/procedural-wind-components.mp4"
  poster="/video/sample/procedural-wind-components.jpg"
  alt="ConstantForce、SwayForce、RippleForceで鎖の揺れ方が変わる3本の録画"
  caption="公式サンプル展示 4.11：左から ConstantForce（一定の風）、SwayForce（全体の揺れ）、RippleForce（先端へ伝わる波）。"
/>

## 4ステップで始める {#基本的な設定}

まずは一定の風だけで効き方を確認し、必要な揺らぎだけを後から足すと調整しやすくなります。

1. KawaiiPhysics ノードの `External Forces` に要素を追加します。
2. 追加した要素の型を **`Procedural Wind`** にします。
3. `Constant Force` を `0` から少しずつ増やします。
4. レベルを再生し、なびき方を確認します。

### 表示モード（Simple / Advanced） {#details-more-wind-settings}

`Parameter Mode` は `Simple` で主な項目のみ、`Advanced` で全設定を表示します。`Simple` で隠れている項目も計算には使われます。波形で確認しながら調整したい場合は [Wind Scope](/docs/features/wind-scope) を開いてください。

## 風の調整ガイド {#tuning}

| 欲しい変化 | 最初に調整する項目 |
|---|---|
| 向きや基礎の強さを変える | `Wind Direction`、`Constant Force` |
| 全体の風を周期的に強く・弱くする | Advanced の `Sway Force`・`Sway Period` |
| 根元と毛先に時間差の波を付ける | `Ripple Force`、`Ripple Tip Phase Delay` |
| 規則的すぎる変化を少し崩す | `Random Force`、風向きノイズ |

### 風の成分と合成式 {#details-風を作る要素}

| 要素 | 役割 |
|---|---|
| `Constant` | 常に同じ強さで流す基礎の風 |
| `Sway` | 全ボーンを同じ位相で揺らす波 |
| `Ripple` | 根元から毛先へ伝わる波 |
| `Strength Cycle` | Constant・Sway・Ripple 全体に掛ける周期的な倍率 |
| `Random` | 滑らかなノイズによる強さの変化 |
| `Gust` | Notify や API から重ねる短い突風 |

```text
Total = (Constant + Sway + Ripple) * StrengthCycle + Random + Gust
```

<details>
<summary>Ripple の位相遅れと風向きノイズの補足</summary>

- `Ripple Tip Phase Delay` は毛先での位相遅れです。`0` では波の伝播がなくなり、負の値にすると毛先から根元へ逆向きに伝わります。
- `Wind Direction Noise Angle` と `Wind Direction Noise Period` で、風の強さだけでなく風向き自体にも揺らぎを付けられます。

</details>

## 短い突風を重ねる（Gust / Transient External Force） {#transient-forces}

アニメーションの特定のタイミングやゲームイベントに合わせて突風を重ねたい場合は **Gust** を使います。通常の風設定を書き換える必要はありません。

1. Animation Sequence を開き、突風を始めたい時刻へ移動します。
2. Notify トラックに **`KawaiiPhysics: Trigger Gust`** を追加します。
3. `Strength` を上げ、`RiseTime = 0.2` 秒・`HoldTime = 0.1` 秒・`DecayTime = 0.5` 秒のように合計時間が `0` より大きくなるよう設定します（3つの時間のデフォルトはすべて `0`）。
4. アニメーションを再生して確認します。

<DocFigure
  src="/img/generated/artist-gust-envelope-ja.svg"
  alt="突風が立ち上がり、維持され、減衰する時間と全期間"
  caption="突風エンベロープの模式図。全期間は RiseTime + HoldTime + DecayTime です。"
  maxWidth={420}
/>

<DocVideo
  src="/video/sample/procedural-wind-gust.mp4"
  poster="/video/sample/procedural-wind-gust.jpg"
  alt="真下に垂れた鎖が、3秒ごとの突風で右へ吹かれ、収まると元に戻る録画"
  caption="公式サンプル展示 6.4：StartProceduralWindGustOnComponent で3秒ごとに +Y 方向の突風を発生させています（定常風は 0）。"
/>

<details>
<summary>Blueprint / C++ からの突風制御・評価条件・上限</summary>

- Blueprint / C++ から突風を発生させたり途中で停止したりする場合は、ハンドルを返す `StartProceduralWindGustOnComponent` などの API を使用します。
- 突風の進行はアニメーション評価とノードの [TimeScale](/docs/parameters/physics#timescale) に従います。LOD や URO で評価が止まる条件にも注意してください。
- 汎用一時外力の寿命・最大 8 件の上限・使えない参照型などの詳細は [一時外力リファレンス](/docs/api/transient-effects#wind-programmer-details) を参照してください。

</details>

## 風プリセット（Wind Preset Data Asset） {#wind-presets}

調整済みの風をプリセットとして再利用できます（ノード全体の物理設定を保存する [UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets) とは別機能です）。

1. 対象の Kawaii Physics ノードを選び、Details から **`Wind Scope`** を開きます。
2. `Force` で対象の Procedural Wind を選び、`Presets` メニューを開きます。
3. `Breeze` などのプリセットを選びます（適用先ノードの風向き `Wind Direction` は上書きされず維持されます）。

<details>
<summary>独自プリセットの保存と適用範囲の違い</summary>

- **自分の風を保存する**：`Project Settings > Plugins > Kawaii Physics > Wind Scope` で `Wind Preset Data Asset`（内部名 `WindScopePresetDataAsset`）を指定し、Wind Scope の `Save as Preset > Add New Preset` を実行します（組み込みプリセットのみの状態では保存不可）。
- **エディタ適用とランタイム API の違い**：Wind Scope からプリセットを適用すると、AnimBP のノード設定（保存される11項目）に加えて `Enabled = true` と `TimeScale = 1` も設定されます。ランタイム API はこの2項目を維持します。
- 詳しい保存・上書き手順は [Wind Scope](/docs/features/wind-scope#details-presets)、保存される11項目と API は [風プリセット API](/docs/api/transient-effects#wind-風プリセット動的パラメータの詳細) を参照してください。

</details>

## 複数メッシュで風を共有する（Local・Shared・Auto） {#details-shared-wind}

<VersionBadge variant="experimental">実験的機能（v1.22）</VersionBadge>

`Wind Source`（風の計算元）を `Shared` または `Auto` にすると、同じ Actor ファミリーの [Kawaii Physics Shared Publisher](/docs/features/shared-publisher) から共通の風を受け取れます。

:::warning 実験的機能について
Shared Publisher は v1.22 では実験的機能であり、今後のバージョンで設定や挙動が変わる可能性があります。エディタでは `Wind Source` と `Shared Wind Tag` に「(Experimental)」と表示されます。
:::

- **`Shared Wind Tag`**：Publisher の `Shared Group Tag` と**完全一致**で照合されます（親タグでは一致しません。例：Publisher が `KawaiiPhysics.Shared.Default` のとき、`KawaiiPhysics.Shared` では共有不可）。
- **`Shared`**：Publisher の風パラメータを使用（Publisher 不在時はローカルの時間積算で継続）。
- **`Auto`**：Publisher があれば `Shared`、なければ `Local` として動作。

<details>
<summary>共有中の優先ルール・Time Scale・Seed の詳しい仕様</summary>

- 共有中でも、`Phase Offset`・`Seed`・有効状態・ボーンフィルタ・空間設定は各ノード側の値が使われます。
- 共有中の風の位相クロックは Publisher 側の `Time Scale` で進みます。ノード側の Procedural Wind の `Time Scale` はローカル動作時のみ有効です。
- Publisher または Publisher の `Shared Wind` の `Enabled` が無効な間は、共有している風は `0` になります。
- `Seed` は Random と風向きノイズで共通です。同じ値で揺らぎを再現できますが、PIE 中の変更は次回再生時から反映されます（全環境での完全一致を保証するものではありません）。
- コードからの制御は [Shared Publisher のランタイム制御](/docs/api/transient-effects#publisher-runtime-control) を参照してください。

</details>

## 関連するUE公式ドキュメント {#ue-docs}

- [アニメーション通知](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-notifies-in-unreal-engine) — Notify トラックへの追加、NotifyState の区間、発火条件（UE 5.8）
- [Data Assets（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — Data Asset の仕組みとインスタンス作成（UE 5.8; English）

<span id="shared-wind" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"shared-wind": "/docs/features/procedural-wind#details-shared-wind"}} to="/docs/features/procedural-wind#details-shared-wind" label="関連する仕様・操作へ" />
