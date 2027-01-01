---
title: "Kawaii Physics Settings Multiplier"
description: "SequencerでKawaiiPhysicsの設定倍率と適用率をキーフレーム制御する方法。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# Kawaii Physics Settings Multiplier

:::tip バージョン情報
v1.22.0で追加
:::

## 概要 {#when-to-use}

Sequencerで、会話中は髪の揺れを落ち着かせ、アクション中は動きを残す、といった区間ごとの調整ができます。基準の物理設定を直接変更する方法では、区間ごとの値と終了時の復元を管理する必要があります。

設定倍率トラックを使うと、ベース設定を残したまま、Sequencer上で倍率と適用率をキーフレームで制御できます。キャラクターの基準となる揺れを作成したあと、カットやショットの時間に合わせて動きを調整したい場合に便利です。

## チャンネルと制約 {#details-channels}

Damping、Stiffness、WorldDampingLocation、WorldDampingRotation、Radius、LimitAngle、およびWeightをキーフレームで制御できます。なお、ノード全体のAlphaを直接変更するトラックではありません。RadiusやLimitAngleなどの境界条件については、[Settings Multiplier](/docs/features/settings-multipliers#details-fields)を参照してください。

## トラックと対象 {#details-targets}

KawaiiPhysicsSequencerモジュールの `UMovieSceneKawaiiPhysicsSettingsMultiplierTrack` と `UMovieSceneKawaiiPhysicsSettingsMultiplierSection` を使用します。

| トラック | 対象・条件 |
|---|---|
| Kawaii Physics Settings Multiplier | バインドされたSkeletalMeshComponent、またはActorに含まれるSkeletalMeshComponent |
| Kawaii Physics Settings Multiplier (All) | Game / PIE / Editorの再生World内にある対象を走査（Filter Tagsの指定が必須、空の場合は無効） |

Actorバインドは、子Actorを含むActorファミリー全体までは対象にしません。また、(All) トラックの探索キャッシュは0.5秒間再利用されるため、生成・破棄の直後は変化が即時反映されるとは限りません。

## セクションの作成 {#setup}

以下はStiffnessを変更する設定例です。

1. 対象をバインドしたLevel Sequenceを開きます。
2. 対象バインドへ `Kawaii Physics Settings Multiplier` トラックを追加します。
3. `Stiffness` の倍率を0.5にします。他の倍率は1にします。
4. `Weight` を1にします。
5. 再生し、セクションの前・中・後を比べます。

新規セクションの長さは1秒です。Level Sequence内で効果を入れる区間に合わせて範囲を変更します。

![SequencerでSkeletalMeshComponent0の下にKawaii Physics 設定倍率トラックがあり、ScaleのDamping、Stiffness、WorldDampingLocation、WorldDampingRotation、Radius、LimitAngleとWeightのチャンネルが並んでいる。DampingとStiffnessにキーが打たれている](/img/editor/sequencer-settings-multiplier-track-ja.webp)

*公式サンプル展示6.6の `LS_06_06_SettingsMultiplier` です。日本語UIではトラック名が **Kawaii Physics 設定倍率** と表示されます。DampingとStiffnessの倍率にキーを打ち、6秒ループで変化させています。*

## 終了と復帰 {#details-lifecycle}

セクション区間外へのスクラブ、シーケンスの停止、またはセクションの削除を行うと効果は解除されます。終了時の戻り方には `BlendOutTimeOnEnd` が使われます。

セクションの完了時状態は Restore State 固定で、Keep State には変更できません。また、倍率の時刻評価は物理シミュレーションの巻き戻しや完全な再現性を保証するものではありません。

## Stiff・Loose・Freeze {#presets}

セクションメニューの `Apply Preset` には、Stiff・Loose・Freezeの3種類が用意されています。効き方を比較する出発点として使えます。なお、FreezeはDampingとStiffnessを非常に高くするプリセットであり、物理シミュレーション自体を停止する機能ではありません。

### プリセットの値と変更範囲 {#details-presets}

| プリセット | Damping | Stiffness | 残り4項目 |
|---|---:|---:|---:|
| Stiff | 1.5 | 2.0 | 1 |
| Loose | 0.7 | 0.5 | 1 |
| Freeze | 10 | 10 | 1 |

`Reset Scale to 1.0` および `Apply Preset` を実行すると、6つのScaleチャンネルにあるすべてのキーが削除されます。Weight、Filter Tags、終了フェード（`BlendOutTimeOnEnd`）は変更されません。

## セクション表示 {#details-programmer-details}

タイムライン上のセクションには、設定倍率の要約とタグが表示されます。実行中に登録情報がある場合は `(N nodes)` または `(no match)` が併記され、(All) トラックでフィルタが空の場合は `[Filter Tags required]` と表示されます。なお、Nはリクエストをキューへ積んだノード数を表しており、そのフレームの物理評価が完了したことを示すものではありません。

## 関連ページ

- [Settings Multiplier](/docs/features/settings-multipliers)
- [アニメーションNotify](/docs/features/animnotify#settings-multiplier-notifies)


## 関連するUE公式ドキュメント {#ue-docs}

- [Sequencerエディタ](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/sequencer-cinematic-editor-unreal-engine) — Level Sequenceとタイムラインの基本操作を確認できます。独自倍率トラックの仕様はこのサイトを参照してください。 (UE 5.8)

<LegacyReference redirect targets={{"artist-entry": "/docs/features/sequencer#setup", "tuning": "/docs/features/sequencer#setup", "common-pitfalls": "/docs/features/sequencer#setup"}} to="/docs/features/sequencer#setup" label="使用手順" />

<span id="prerequisites" hidden />
<span id="result" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"prerequisites": "/docs/features/sequencer#details-targets", "result": "/docs/features/sequencer#details-lifecycle"}} to="/docs/features/sequencer#details-targets" label="関連する仕様・操作へ" />
