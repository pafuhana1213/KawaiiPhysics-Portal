---
sidebar_position: 5
title: "Fixed Substepping（フレームレート非依存化）"
description: "シミュレーション全体を固定タイムステップで反復実行し、30fpsや60fpsなどフレームレート差による揺れ方の変化を解消する機能。"
---

# Fixed Substepping（フレームレート非依存化）

<FeatureLead since="v1.21+（デフォルトON）" audience="全ユーザー・プログラマー向け">
シミュレーション全体を固定タイムステップ（`FixedDt = 1 / TargetFramerate`）で必要回数だけ反復実行し、フレームレートに依存しない一貫した揺れ方を実現します。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '60fps のエディタで調整した髪や服が、30fps 環境や重いシーンではたわみ方や収束が変わってしまう',
      solution: '重力・コリジョン・拘束を含むソルバー全体を固定タイムステップで進めるため、fps が変わっても同じ見た目になります',
    },
    {
      problem: '低 fps や一時的なヒッチ（フレーム落ち）が発生したとき、サブステップ数が増えすぎて処理が暴走しないか心配',
      solution: 'Max Substeps（デフォルト 4）で 1 フレームあたりの上限を設け、超過分の時間を破棄して暴走（spiral of death）を防ぎます',
    },
  ]}
/>

![Fixed Substeppingの概念図](/img/generated/fixed-substepping-concept.svg)

*実フレーム時間を固定タイムステップ（`FixedDt`）に分割して実行します。60fps と 30fps で同じ総シミュレーション時間に到達するため揺れ方が一致します。*

## Project Settings での設定

プロジェクト全体の設定として、**Project Settings > Plugins > Kawaii Physics** の **Simulation** セクションで変更できます（[プロジェクト設定](/docs/advanced/project-settings)も参照）。

![Project Settingsのプラグイン - Kawaii Physicsのページ。シミュレーションセクションに、有効になったUse Fixed Substeppingと、4のMax Substepsが並んでいる](/img/editor/project-settings-simulation-ja.webp)

*Project Settings > Plugins > Kawaii Physics の Simulation セクション（デフォルト値）。*

### Use Fixed Substepping

<ParamMeta type="bool" defaultValue="true" category="Simulation" since="v1.21+" />

シミュレーション全体を固定タイムステップでサブステップ実行し、フレームレート依存の挙動を解消します。

### Max Substeps

<ParamMeta type="int32" defaultValue="4" range="1〜16" category="Simulation" since="v1.21+" />

1 フレームあたりの最大サブステップ数です。低 fps やヒッチ時の暴走を防ぐ上限で、これを超える分の時間は破棄されます。

---

## 仕組みと注意点

実フレーム時間 `DeltaTime` をアキュムレータに蓄積し、`FixedDt`（各ノードの **`Target Framerate`**（デフォルト `60`）から `1 / TargetFramerate` で算出）ごとにソルバーを必要回数だけ反復実行します。

- **低 fps 時**：1 フレームあたりのサブステップ数が増えるため **CPU 負荷が上がります**（最大で `Max Substeps` 倍）。`Target Framerate` を必要以上に高くするとサブステップ数が増えるため、通常は `60` のままで問題ありません。
- **高 fps 時（`DeltaTime < FixedDt`）**：サブステップ数が 0 になるフレームがあり、そのフレームは前回の状態を維持します。余った時間は次フレームへ繰り越されます。

<details>
<summary>内部動作の詳細（ポーズ補間・風キャッシュのスレッド安全性）</summary>

```text
1フレームの実時間（DeltaTime）を蓄積
    ↓
FixedDt（= 1 / TargetFramerate）ごとに分割
    ↓
分割した回数だけソルバーを実行（コリジョン・拘束・外力を含む）
    ↓
余った時間は次フレームへ繰り越し
```

- サブステップ中は入力アニメーションの目標ポーズを `Lerp` / `Slerp` で補間し、風・重力・外力は毎サブステップ適用されます。
- シーンからの風情報の取得は毎フレーム 1 回だけ行ってキャッシュされるため、ワーカースレッドの安全性も保たれています。
- 重力による積分誤差はフレームレートの影響を強く受け、従来の Damping 正規化だけでは解消できなかったため、ソルバー全体の固定ステップ化によって根本解決しています。

</details>

## 後方互換性について

:::warning v1.21.0 でのデフォルト有効化による挙動変化
Fixed Substepping は **v1.21.0 からデフォルト有効（ON）** になりました。それ以前のバージョンと比べると揺れ方がわずかに変わる場合があります（より安定した挙動になります）。

過去バージョンと完全に同じ挙動を維持したい場合は、Project Settings で `Use Fixed Substepping` を **OFF** にすると、従来の単一ステップ積分（legacy モード）に戻せます。
:::

## パフォーマンスの確認

低 fps 時のサブステップ増加による負荷は、実機または対象ビルドで測定してください。

- **`stat Anim`（統計オーバーレイ）**：ゲームまたは PIE のコンソールで `stat Anim` を実行し、`KawaiiPhysics_` で始まる項目を確認します。
- **Unreal Insights（詳細トレース）**：エディタ下部の Trace / Insights ステータスバーから記録し、Session Browser → Timing Insights の CPU トラックでアニメーション処理時間を確認します。

## 関連ページ

- [プロジェクト設定](/docs/advanced/project-settings)
- [パフォーマンス最適化](/docs/advanced/performance)
- [物理パラメータ](/docs/parameters/physics)
- [デバッグ](/docs/advanced/debugging)
