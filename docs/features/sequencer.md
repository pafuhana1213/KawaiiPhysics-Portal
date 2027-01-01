---
title: "Kawaii Physics Settings Multiplier"
description: "SequencerでKawaiiPhysicsの設定倍率と適用率をキーフレーム制御する方法。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# Kawaii Physics Settings Multiplier

<FeatureLead id="when-to-use" since="v1.22+" audience="カットシーン・アニメーター向け" sample="06_Runtime（展示 6.6）">
キャラクターのベース物理設定を保ったまま、Sequencer のタイムライン上で Damping・Stiffness などの設定倍率と適用率（Weight）をキーフレーム制御できます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '会話カットでは髪を落ち着かせ、直後のアクションカットでは大きく揺らしたいが、手動でベース設定を書き換えるのは戻し忘れが起きやすい',
      solution: 'Sequencer の専用トラックに倍率キーを打つだけで、区間終了時に元の設定へ自動復帰できます',
    },
    {
      problem: 'カットシーン全体の全キャラクターや特定部位だけ一括で硬さを変えたい',
      solution: '個別バインド用トラックに加え、Filter Tags でワールド内を一括制御する (All) トラックも用意されています',
    },
  ]}
/>

![SequencerでSkeletalMeshComponent0の下にKawaii Physics 設定倍率トラックがあり、ScaleのDamping、Stiffness、WorldDampingLocation、WorldDampingRotation、Radius、LimitAngleとWeightのチャンネルが並んでいる。DampingとStiffnessにキーが打たれている](/img/editor/sequencer-settings-multiplier-track-ja.webp)

*公式サンプル展示 6.6（`LS_06_06_SettingsMultiplier`）。日本語 UI では **Kawaii Physics 設定倍率** と表示され、6項目の倍率と Weight をキーフレーム制御できます。*

## 5ステップでトラックを追加する {#setup}

以下は、特定のカット区間だけ `Stiffness` を `0.5` にする例です。

1. 対象キャラクターをバインドした Level Sequence を開きます。
2. 対象バインドへ `Kawaii Physics Settings Multiplier`（日本語 UI：`Kawaii Physics 設定倍率`）トラックを追加します。
3. 新規セクション（初期長 1 秒）を効果を入れたい区間へ伸縮します。
4. `Stiffness` を `0.5`（他の倍率は `1`）、`Weight` を `1` に設定します。
5. 再生して、セクションの前・中・後で揺れ方を比較します。

## プリセットですぐ試す（Stiff・Loose・Freeze） {#presets}

セクション右クリックメニューの **`Apply Preset`** から、3つのプリセットを出発点として選べます。

### プリセットの値と変更範囲 {#details-presets}

| プリセット | Damping | Stiffness | 残り 4 項目 | 用途イメージ |
|---|---:|---:|---:|---|
| **Stiff** | `1.5` | `2.0` | `1.0` | 控えめに揺らす・落ち着かせる |
| **Loose** | `0.7` | `0.5` | `1.0` | 柔らかく大きく揺らす |
| **Freeze** | `10.0` | `10.0` | `1.0` | ほぼ動かさない（※シミュレーション停止ではない） |

:::note プリセット適用・リセット時の挙動
`Apply Preset` および `Reset Scale to 1.0` を実行すると、**6つの Scale チャンネルにあるすべてのキーが削除**されます。`Weight`、`Filter Tags`、終了フェード（`BlendOutTimeOnEnd`）は維持されます。
:::

## トラックの種類と対象 {#details-targets}

`KawaiiPhysicsSequencer` モジュールの `UMovieSceneKawaiiPhysicsSettingsMultiplierTrack` / `Section` として、2種類のトラックを提供します。

| トラック名 | 適用対象と条件 |
|---|---|
| `Kawaii Physics Settings Multiplier` | バインドされた `SkeletalMeshComponent`、または Actor に含まれる `SkeletalMeshComponent`（子 Actor は対象外） |
| `Kawaii Physics Settings Multiplier (All)` | Game / PIE / Editor の再生 World 内の対象を走査（**`Filter Tags` の指定が必須**。空の場合は無効） |

:::note (All) トラックのキャッシュ
`(All)` トラックの対象探索キャッシュは **0.5 秒間**再利用されるため、実行中に Actor が生成・破棄された直後は即時反映されない場合があります。
:::

## チャンネルと制約 {#details-channels}

キーフレーム制御できるのは、`Damping`、`Stiffness`、`WorldDampingLocation`、`WorldDampingRotation`、`Radius`、`LimitAngle` の 6 項目と `Weight` です。

- ノード全体の Alpha や `TimeScale` を直接変更するトラックではありません。
- `Radius` や `LimitAngle` などの境界条件は [Settings Multiplier の設定項目と境界条件](/docs/features/settings-multipliers#details-fields) に従います。

## 終了と復帰 {#details-lifecycle}

- セクション区間外へのスクラブ、シーケンス停止、またはセクション削除を行うと効果は解除されます。
- 終了時の戻り方には `BlendOutTimeOnEnd` が使われます。
- セクションの完了時状態は **Restore State 固定**（Keep State には変更不可）です。
- 倍率の時刻評価は、物理シミュレーションの巻き戻しや完全な再現性を保証するものではありません。

## セクション表示の読み方 {#details-programmer-details}

<details>
<summary>タイムライン上のバッジ表示（(N nodes) / (no match) / [Filter Tags required]）</summary>

タイムライン上のセクションバーには、設定倍率の要約とタグが表示されます。実行中に登録情報がある場合は、対象状況が併記されます。

- **`(N nodes)`**：リクエストをキューへ積んだノード数（そのフレームの物理評価完了を示すものではありません）
- **`(no match)`**：条件に一致するノードが見つからなかった状態
- **`[Filter Tags required]`**：`(All)` トラックで `Filter Tags` が未指定の状態

</details>

## 関連ページ

- [Settings Multiplier](/docs/features/settings-multipliers)
- [アニメーション Notify](/docs/features/animnotify#settings-multiplier-notifies)

## 関連するUE公式ドキュメント {#ue-docs}

- [Sequencerエディタ](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/sequencer-cinematic-editor-unreal-engine) — Level Sequence とタイムラインの基本操作を確認できます。独自倍率トラックの仕様はこのサイトを参照してください（UE 5.8）。

<LegacyReference redirect targets={{"artist-entry": "/docs/features/sequencer#setup", "tuning": "/docs/features/sequencer#setup", "common-pitfalls": "/docs/features/sequencer#setup"}} to="/docs/features/sequencer#setup" label="使用手順" />

<span id="prerequisites" hidden />
<span id="result" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"prerequisites": "/docs/features/sequencer#details-targets", "result": "/docs/features/sequencer#details-lifecycle"}} to="/docs/features/sequencer#details-targets" label="関連する仕様・操作へ" />
