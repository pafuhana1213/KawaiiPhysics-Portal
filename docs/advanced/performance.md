---
sidebar_position: 1
title: "パフォーマンス最適化"
---

import DocVideo from '@site/src/components/DocVideo';

# パフォーマンス最適化

KawaiiPhysicsのパフォーマンスを最適化する方法を説明します。

## パフォーマンス特性

KawaiiPhysicsはPhysX / Chaosなどの汎用物理エンジンを使用しないため、一般的な物理シミュレーションより軽量です。

### 処理コストの要因

| 要因 | 影響度 |
|-----|-------|
| ボーン数 | 高 |
| コリジョン数 | 中〜高 |
| ノード数 | 中 |
| カーブ使用 | 低 |

## 最適化テクニック

### 1. ボーン数の削減

必要最小限のボーンだけを物理対象にします。

```text
スケルトンの階層:
hair_root → hair_01 → hair_02 → hair_03 → hair_04 → hair_05
```

`Root Bone` 配下の子孫ボーンがシミュレーション対象になります。階層の中間ボーンを飛ばして、その先のボーンだけを対象にすることはできません。たとえば `hair_02` とその子孫だけを対象にするなら、`Root Bone` を `hair_02` に設定します。`Exclude Bones` に指定したボーンとその子孫は除外されるため、枝全体を除外したい場合に使います。

### Additional RootBonesの活用

v1.17.0から、1つのAnimNodeで複数のRoot Boneを制御できるようになりました。

![Additional RootBones](/img/features/additional-rootbones.webp)

*1つのノードで複数のボーンチェーンを制御できます。*

複数のKawaiiPhysicsノードを使用する代わりに、`AdditionalRootBones` を使うことでノード数を削減できます。

### 2. コリジョンの最適化

- シンプルな形状を使用します。
- 重複するコリジョンを削除します。
- LODに応じてコリジョン数を調整します。

### 3. LODによる無効化

ノードが `FAnimNode_SkeletalControlBase` から継承する `LODThreshold`（Detailsの表示名: `LOD Threshold`）で、評価する最大LODを指定できます。設定したLOD以下で評価され、それより高いLODでは評価をスキップします。

![LODによる最適化](/img/generated/performance-lod-optimization.svg)

*距離に応じたボーン数・コリジョン数の削減効果のイメージです。*

```text
例: LOD 0とLOD 1で有効にし、LOD 2以上では評価をスキップする
AnimGraphでKawaiiPhysicsノードを選び、DetailsのLOD Thresholdを1に設定する
```

### 4. Tick Rateの調整

SkeletalMeshComponentのTick間隔（`Tick Interval`）を広げる、またはURO（Update Rate Optimization）を有効にして更新頻度を下げることで、負荷を軽減できます。

### 5. Warm Up機能の活用

Warm Up機能を使用すると、キャラクター生成時に物理演算を事前に安定させることができます。物理を指定フレーム数だけ空回しし、落ち着いた形から表示します。

<DocVideo src="/video/sample/warm-up.mp4" poster="/video/sample/warm-up.jpg" alt="リセットの直後、Warm Upなしの鎖は水平の参照ポーズから垂れ下がり、Warm Upありの鎖は最初から真下に垂れている録画" caption="公式サンプル展示2.9の実機録画。参照ポーズが水平の鎖を、Gravity (0, 0, -980)、Stiffness 0で垂らし、4秒ごとにリセットしています。左のWarm Upなしはリセットのたびに水平から落ちます。右はWarm Up Frames 120で、最初から垂れた形で表示されます。" />

[Warm Up機能の紹介動画（YouTube）](https://www.youtube.com/watch?v=stIOjZQh3Qw)

**設定方法:**

1. AnimGraphでKawaiiPhysicsノードを選び、Detailsの検索欄に `Warm Up` と入力します。
2. **Warm Upフレーム数**（`WarmUpFrames`）の左のチェックボックスを有効にします。これが `bNeedWarmUp` です。
3. **Warm Upフレーム数** に空回しするフレーム数を指定します。
4. `ResetDynamics` のときも空回しする場合は、**Reset Dynamics時にWarm Upを行う**（`bUseWarmUpWhenResetDynamics`、デフォルトで有効）をそのままにします。

![Detailsの検索欄にWarm Upと入力した状態。物理設定カテゴリに、左のチェックボックスが有効なWarm Upフレーム数（120）と、Reset Dynamics時にWarm Upを行う（有効）が並んでいる](/img/editor/warm-up-details-ja.webp)

*展示2.9の右の鎖のDetailsです。各行の左端にあるチェックボックスはどちらも `bNeedWarmUp` を表しており、連動して切り替わります。*

:::tip
Warm Up Framesが大きいほど落ち着いた形に近づきますが、物理計算の回数が増えるため初期化時の負荷が上がります。必要なフレーム数は、入力ポーズと落ち着いた形の差で変わります。展示2.9は水平の鎖が垂れ下がるまで待つため、120フレームにしています。
:::

![AnimNode Functions](/img/features/animnode-functions.png)

AnimNode関数からWarm Upを動的に有効にすることも可能です。詳細は [更新履歴 v1.13.0](/docs/changelog#v1130) を参照してください。

## プロファイリング

### `stat Anim` での確認

ゲームまたはPIEのコンソールで `stat Anim` を実行し、画面に表示される `KawaiiPhysics_` の統計を確認します。これは実行中の統計オーバーレイです。

### Unreal Insightsでの確認

1. エディタ下部のTrace / Insightsステータスバーからトレースを開始します。
2. 測定したい状況を再現し、記録したトレースをUnreal InsightsのSession Browserで開きます。
3. Timing InsightsのCPUトラックで、アニメーション処理の時間を確認します。

Unreal Insightsはトレースを記録・解析するツールです。`stat Anim` の統計オーバーレイとは別の手順で使います。

### コンソール変数によるデバッグ

:::tip バージョン情報
v1.16.0で追加
:::

実行中にデバッグ表示などを切り替えられるコンソール変数が用意されています。

![Console Debug](/img/features/console-debug.png)

*コンソール変数によるデバッグ表示の例です。*

- `a.AnimNode.KawaiiPhysics.Enable` - 有効/無効の切り替え
- `a.AnimNode.KawaiiPhysics.Debug` - デバッグ表示
- `a.AnimNode.KawaiiPhysics.DebugDrawThickness` - デバッグ描画の線の太さ

CVar の全一覧は [コンソールコマンド / 変数](/docs/advanced/console-variables) を参照してください。

### ボトルネックの特定

- ボーン数が多い → ボーンを削減します。
- コリジョン計算が重い → コリジョンを簡略化します。
- 多数のキャラクター → LODを活用します。

:::note
処理時間はCPU、ビルド構成、キャラクター数、ボーン数、コリジョン数、LOD、サブステップ設定などによって大きく変わります。前提条件の異なる数値を目安にせず、必ず対象ビルドを実際の実行環境でプロファイリングしてください。
:::
