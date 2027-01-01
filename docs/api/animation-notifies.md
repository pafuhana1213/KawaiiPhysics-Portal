---
title: "AnimNotify — プロパティ・再生仕様リファレンス"
readers: [プログラマー, TA]
---

import DocFigure from '@site/src/components/DocFigure';

# AnimNotify — プロパティ・再生仕様リファレンス

:::tip バージョン情報
v1.22.0で追加
:::

Notifyのプロパティと再生時の動作仕様を説明します。配置方法と使い分けは[アニメーションNotify](/docs/features/animnotify#settings-multiplier-notifies)を参照してください。

## Pulseのプロパティ {#pulse}

クラスは `UAnimNotify_KawaiiPhysicsSettingsMultiplier` です。表示名は `KawaiiPhysics: Settings Multiplier (Pulse)`、トラック名は `KP: Settings Multiplier Pulse` です。

| プロパティ | デフォルト・仕様 |
|---|---|
| `SettingsScale` | 6項目すべて `1` |
| `Duration` | `1` 秒（フェード時間を含む合計）。`0` 以下は無効（適用なし） |
| `BlendInTime` / `BlendOutTime` | `0.2` 秒 / `0.5` 秒 |
| `FilterTags` / `bFilterExactMatch` | 空（全ノード対象） / `false`（親タグでの一致を許可） |

内部ではComponent版の開始APIを呼び出しますが、戻り値のハンドルは保存しません。API側で利用できる「負の `Duration` による無期限保持」は、Pulseでは許可されていません。

## NotifyStateの重みと終了 {#state}

クラスは `UAnimNotifyState_KawaiiPhysicsSettingsMultiplier`、表示名は `KawaiiPhysics: Settings Multiplier` です。`SettingsScale` とタグフィルタの仕様はPulseと共通です。

| プロパティ | デフォルト・仕様 |
|---|---|
| `WeightSource` | `Envelope` |
| `BlendInTime` / `BlendOutTime` | `0.2` 秒 / `0.2` 秒 |
| `CurveName` | `None`（`Curve` モードで参照するアニメーションカーブ名） |
| `DefaultWeightIfNoCurve` | `1`（重みは `0〜1` にクランプ） |

`Envelope` モードでは、NotifyStateの区間長とフェード時間から台形エンベロープを生成し、`NotifyTick` の `FrameDeltaTime` を累積して進行します。`PlayRate` が `1` 以外の場合や逆再生・スクラブ時にはアニメーション時刻とずれることがあるため、アニメーション時刻へ厳密に追従させたい場合は `Curve` モードを使用してください。区間途中で終了した場合および `Curve` モードでは、`NotifyEnd` 時点の重みから `BlendOutTime` をかけてフェードアウトします。

## 再生インスタンスとEnd通知の追跡 {#programmer-details}

UE 5.8以降では、Componentと `NotifyInstanceID` の組み合わせで再生インスタンスを識別します。UE 5.7以前では、同一イベントが同じComponent上で重複した場合に `ActiveCount` へまとめてカウントし、すべてのEnd通知が完了するまで保持します。

NotifyStateはC++のPush APIから外部駆動されており、4評価分の更新が届かない場合にノード側で自動フェードアウトするリース（lease）を設定します。Notify側に残った管理エントリは、次回のNotifyBegin / NotifyEnd時にクリーンアップされます。最大8件の同時適用上限やハンドル失効の仕様は[Settings Multiplier リファレンス](/docs/features/settings-multipliers#details-lifecycle)と共通です。

## Trigger Gustの送信先と時間設定 {#trigger-gust}

クラスは `UAnimNotify_KawaiiPhysicsTriggerGust`、表示名は `KawaiiPhysics: Trigger Gust`、トラック名は `KP: Trigger Gust` です。

| プロパティ | デフォルト・仕様 |
|---|---|
| `Strength` | `0` |
| `RiseTime` / `HoldTime` / `DecayTime` | すべて `0` 秒（合計時間は `Rise + Max(Hold, 0) + Decay`） |
| `GustDirection` | ゼロベクトル（`Nodes` 宛てでは既存Procedural Windの方向などを継承、非ゼロの場合はワールド空間の方向を使用） |
| `FilterTags` / `bFilterExactMatch` | 空 / `false`（`Nodes` 宛ての絞り込みフィルタ） |
| `GustTarget` | `Nodes`（デフォルト、表示名は `Kawaii Physics Nodes`）または `SharedPublisher` |
| `SharedPublisherTag` | `KawaiiPhysics.Shared.Default`（Publisherの `Shared Group Tag` と完全一致で照合、親タグでは不一致） |

Shared Publisher宛ての送信は、v1.22時点では実験的機能（Experimental）です。エディタ上では `Gust Target` と `Shared Publisher Tag` の表示名に「(Experimental)」が付きます。

送信先が `Nodes` の場合は `StartProceduralWindGustOnComponent`、`SharedPublisher` の場合はOwner Actorを対象として `StartProceduralWindGustOnSharedPublisher` を呼び出します。`SharedPublisher` 宛ての場合、`FilterTags` と `GustDirection` は使用されません。いずれも `bRealTimeEnvelope = false` で動作し、風の時間で進行します。Notifyは停止用ハンドルを保持しないため、APIからの途中停止や汎用的な一時外力の追加については[突風・一時外力](/docs/features/procedural-wind#transient-forces)を参照してください。

## 関連ページ

- [Settings Multiplier](/docs/features/settings-multipliers)
- [Kawaii Physics Settings Multiplier](/docs/features/sequencer)

## 関連するUE公式ドキュメント {#ue-docs}

- [アニメーション通知](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-notifies-in-unreal-engine) — Notifyトラックへの追加、NotifyStateの区間、発火条件を確認できます。 (UE 5.8)
