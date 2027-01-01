---
sidebar_position: 1
title: "パフォーマンス最適化"
description: "ボーン数・コリジョン・LOD・Tick頻度・Warm Upの調整と、stat Anim / Unreal Insightsによるプロファイリング手順。"
---

# パフォーマンス最適化

<FeatureLead audience="アーティスト・TA・プログラマー向け" sample="02_Physics（展示 2.9）">
KawaiiPhysics は PhysX / Chaos を使わない独自の軽量アルゴリズムですが、多数のキャラクターや細かいボーン構成を扱うときは、ボーン数・コリジョン・LOD を適切に絞ることでさらに負荷を抑えられます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'キャラクターが画面内に増えると、物理シミュレーションの CPU 時間が積み上がってしまう',
      solution: 'LOD Threshold で遠距離の評価をスキップし、Additional RootBones でノード数をまとめることで負荷を大きく削減できます',
    },
    {
      problem: '髪やスカートに細かいボーン・コリジョンを詰め込みすぎて重くなった',
      solution: '影響度の高いボーン数・コリジョン数から優先的に間引き、シンプルな形状へ整理することで効率よく軽量化できます',
    },
    {
      problem: '生成直後やリセット直後に揺れが跳ねるのを防ぎたいが、負荷増も抑えたい',
      solution: 'Warm Up Frames を必要最小限のフレーム数に設定し、落ち着いた見た目と初期化負荷のバランスを取れます',
    },
  ]}
/>

## 処理コストの要因（優先度順）

最適化は、影響度の大きい項目から手を付けるのが効果的です。

| 要因 | 影響度 | まず見直すポイント |
|---|---|---|
| **ボーン数** | 高 | `Root Bone` の開始位置を下げ、不要な枝を `Exclude Bones` で除外する |
| **コリジョン数** | 中〜高 | 形状をシンプルにし、重複コリジョンを減らす |
| **ノード数** | 中 | 同じ設定の複数チェーンを `Additional RootBones` で 1 ノードにまとめる |
| **カーブ使用** | 低 | 必要な箇所のみ使用（他の要因に比べ影響は小さめ） |

---

## 5つの最適化テクニック

### 1. ボーン数とノード数を減らす

`Root Bone` 配下の子孫ボーンすべてがシミュレーション対象になります（階層の中間ボーンだけを飛ばすことはできません）。

```text
スケルトンの階層例:
hair_root → hair_01 → hair_02 → hair_03 → hair_04 → hair_05
```

- **開始位置を絞る**：`hair_02` 以降だけ揺らしたい場合は、`Root Bone` に `hair_02` を指定します。
- **不要な枝を除外する**：`Exclude Bones` に指定したボーンとその子孫すべてが対象外になります。
- **ノードをまとめる（Additional RootBones）**：<VersionBadge>v1.17+</VersionBadge> 同じ揺れ設定でよい複数チェーンは、ノードを分けずに `AdditionalRootBones` で 1 ノードへ統合できます。

![Additional RootBones](/img/features/additional-rootbones.webp)

*1 つのノードで複数のボーンチェーンを制御し、ノード数を削減できます。*

### 2. コリジョンをシンプルに保つ

- 複雑な形状や過剰な個数を避け、必要最小限のシンプルな形状を使います。
- 役割が重複しているコリジョンを削除します。
- 遠距離モデル（高 LOD）ではコリジョン数や細分化を抑えます。

### 3. LOD で評価をスキップする（LOD Threshold）

ノードが `FAnimNode_SkeletalControlBase` から継承する **`LOD Threshold`**（`LODThreshold`）で、物理を評価する最大 LOD を制限できます。指定した LOD 以下でのみ評価され、それより高い（遠い）LOD では計算を丸ごとスキップします。

- **例**：LOD 0・LOD 1 のみ有効にし、LOD 2 以上でスキップする → Details の `LOD Threshold` を **`1`** に設定。

![LODによる最適化](/img/generated/performance-lod-optimization.svg)

*距離（LOD）に応じて計算対象やボーン・コリジョンを削減するイメージです。*

### 4. 更新頻度を抑える（Tick Interval / URO）

SkeletalMeshComponent の **`Tick Interval`** を広げる、または **URO（Update Rate Optimization）** を有効にしてアニメーション更新頻度を下げることで負荷を軽減できます。

### 5. Warm Up のフレーム数を適切に設定する

**Warm Up** を使うと、キャラクター生成時やリセット時に物理を指定フレーム数だけ空回しし、最初から落ち着いた姿勢で表示できます。

<DocVideo
  src="/video/sample/warm-up.mp4"
  poster="/video/sample/warm-up.jpg"
  alt="リセットの直後、Warm Upなしの鎖は水平の参照ポーズから垂れ下がり、Warm Upありの鎖は最初から真下に垂れている録画"
  caption="公式サンプル展示 2.9：左（Warm Up なし）はリセットのたび水平から落ち、右（Warm Up Frames = 120）は最初から垂れた状態で表示されます。"
/>

[Warm Up 機能の紹介動画（YouTube）](https://www.youtube.com/watch?v=stIOjZQh3Qw)

#### 設定手順

1. AnimGraph で KawaiiPhysics ノードを選び、Details の検索欄に `Warm Up` と入力します。
2. **Warm Up フレーム数**（`WarmUpFrames`）の左チェックボックス（`bNeedWarmUp`）を ON にし、空回しフレーム数を入力します。
3. `ResetDynamics` 時も空回しする場合は、**Reset Dynamics 時に Warm Up を行う**（`bUseWarmUpWhenResetDynamics`、デフォルト ON）をそのままにします。

![Detailsの検索欄にWarm Upと入力した状態。物理設定カテゴリに、左のチェックボックスが有効なWarm Upフレーム数（120）と、Reset Dynamics時にWarm Upを行う（有効）が並んでいる](/img/editor/warm-up-details-ja.webp)

*展示 2.9 右の鎖の Details。各行左端のチェックボックスはどちらも `bNeedWarmUp` と連動します。*

:::tip フレーム数と初期化負荷のバランス
`WarmUpFrames` が大きいほど落ち着いた形になりますが、その回数だけ初期化時に物理計算が走るためスパイクの原因になります。参照ポーズと自然姿勢の差に応じて必要最小限に留めてください（展示 2.9 は水平から真下まで落とすため `120` にしています）。
:::

<details>
<summary>AnimNode 関数から動的に Warm Up を有効にする</summary>

![AnimNode Functions](/img/features/animnode-functions.png)

AnimNode 関数から `SetNeedWarmUp` などで動的に有効化することもできます。詳細は [更新履歴 v1.13.0](/docs/changelog#v1130) を参照してください。

</details>

---

## プロファイリングとボトルネック特定

:::note 実機・対象ビルドで必ず計測する
処理時間は CPU・ビルド構成・キャラ数・ボーン数・コリジョン数・LOD・サブステップ設定で大きく変わります。他環境の数値を目安にせず、必ず対象ビルドを実環境でプロファイリングしてください。
:::

### 1. `stat Anim`（リアルタイム統計オーバーレイ）

ゲームまたは PIE のコンソールで `stat Anim` を実行し、画面に表示される **`KawaiiPhysics_`** で始まる統計を確認します。

### 2. Unreal Insights（詳細トレース）

`stat Anim` とは別ツールで、フレーム単位の詳細なボトルネックを追えます。

1. エディタ下部の **Trace / Insights** ステータスバーからトレースを開始します。
2. 重くなる状況を再現し、記録したトレースを Unreal Insights の **Session Browser** で開きます。
3. **Timing Insights** の CPU トラックでアニメーション処理時間を確認します。

### 3. コンソール変数で切り分ける

<VersionBadge>v1.16+</VersionBadge>

実行中にコンソール変数で ON/OFF やデバッグ描画を切り替えて負荷差を確認できます（全一覧は [コンソールコマンド / 変数](/docs/advanced/console-variables)）。

- `a.AnimNode.KawaiiPhysics.Enable` — 全ノードの有効 / 無効を切り替え
- `a.AnimNode.KawaiiPhysics.Debug` — デバッグ描画の切り替え
- `a.AnimNode.KawaiiPhysics.DebugDrawThickness` — デバッグ描画の線の太さ

![Console Debug](/img/features/console-debug.png)

*コンソール変数によるデバッグ表示の例です。*

### ボトルネック別の対処目安

- **ボーン数が多い** → `Root Bone` を見直す・`Exclude Bones` で間引く・`Bone Subdivision` を上げすぎない
- **コリジョン計算が重い** → コリジョン形状を簡略化する・重複を減らす
- **キャラクター数が多い** → `LOD Threshold`・URO・`Additional RootBones` を活用する
