---
title: "AnimNotify — プロパティ・再生仕様リファレンス"
description: "KawaiiPhysicsのAnimNotify / AnimNotifyState（Settings Multiplier Pulse / State、Trigger Gust）のプロパティ・再生仕様リファレンス。"
readers: [プログラマー, TA]
---

# AnimNotify — プロパティ・再生仕様リファレンス

<FeatureLead since="v1.22.0+" audience="プログラマー / TA">
KawaiiPhysics が提供する AnimNotify / AnimNotifyState のプロパティ仕様と再生時の動作契約です。トラックへの配置方法や演出の使い分けは <Link to="/docs/features/animnotify#settings-multiplier-notifies">アニメーション Notify ガイド</Link> をご覧ください。
</FeatureLead>

## やりたいこと別早見表

| Notify クラス | エディタ表示名 / トラック名 | 用途 | 詳細 |
|---|---|---|---|
| `UAnimNotify_KawaiiPhysicsSettingsMultiplier` | `KawaiiPhysics: Settings Multiplier (Pulse)` / `KP: Settings Multiplier Pulse` | ワンショットの台形エンベロープで設定倍率を適用 | [Pulse のプロパティ](#pulse) |
| `UAnimNotifyState_KawaiiPhysicsSettingsMultiplier` | `KawaiiPhysics: Settings Multiplier` | 区間中（Envelope またはアニメーションカーブ）の重みで設定倍率を適用 | [NotifyState の重みと終了](#state) |
| `UAnimNotify_KawaiiPhysicsTriggerGust` | `KawaiiPhysics: Trigger Gust` / `KP: Trigger Gust` | 瞬間的な突風を Nodes または Shared Publisher へ送信 | [Trigger Gust の送信先と時間設定](#trigger-gust) |

---

## Pulse のプロパティ {#pulse}

クラス：`UAnimNotify_KawaiiPhysicsSettingsMultiplier`（表示名：`KawaiiPhysics: Settings Multiplier (Pulse)`、トラック名：`KP: Settings Multiplier Pulse`）

| プロパティ | デフォルト・仕様 |
|---|---|
| `SettingsScale` | 6 項目すべて `1` |
| `Duration` | `1` 秒（フェード時間を含む合計）。`0` 以下は無効（適用なし） |
| `BlendInTime` / `BlendOutTime` | `0.2` 秒 / `0.5` 秒 |
| `FilterTags` / `bFilterExactMatch` | 空（全ノード対象） / `false`（親タグでの一致を許可） |

内部では Component 版の開始 API を呼び出しますが、戻り値のハンドルは保存しません。API 側で利用できる「負の `Duration` による無期限保持」は Pulse では許可されていません。

---

## NotifyState の重みと終了 {#state}

クラス：`UAnimNotifyState_KawaiiPhysicsSettingsMultiplier`（表示名：`KawaiiPhysics: Settings Multiplier`）。`SettingsScale` とタグフィルタの仕様は Pulse と共通です。

| プロパティ | デフォルト・仕様 |
|---|---|
| `WeightSource` | `Envelope`（台形エンベロープ）または `Curve` |
| `BlendInTime` / `BlendOutTime` | `0.2` 秒 / `0.2` 秒 |
| `CurveName` | `None`（`Curve` モードで参照するアニメーションカーブ名） |
| `DefaultWeightIfNoCurve` | `1`（重みは `0〜1` にクランプ） |

`Envelope` モードでは区間長とフェード時間から台形エンベロープを生成し、`NotifyTick` の `FrameDeltaTime` を累積して進行します。`PlayRate` が `1` 以外の場合や逆再生・スクラブ時にはアニメーション時刻とずれることがあるため、アニメーション時刻へ厳密に追従させたい場合は `Curve` モードを使用してください。区間途中で終了した場合および `Curve` モードでは、`NotifyEnd` 時点の重みから `BlendOutTime` をかけてフェードアウトします。

---

## 再生インスタンスと End 通知の追跡 {#programmer-details}

<details>
<summary>エンジンバージョン別のインスタンス識別とリース（自動フェードアウト）仕様</summary>

- **インスタンス識別**: UE 5.8 以降では Component と `NotifyInstanceID` の組み合わせで再生インスタンスを識別します。UE 5.7 以前では、同一イベントが同じ Component 上で重複した場合に `ActiveCount` へまとめてカウントし、すべての End 通知が完了するまで保持します。
- **リースとクリーンアップ**: NotifyState は C++ の Push API から外部駆動されており、**4 評価分**の更新が届かない場合にノード側で自動フェードアウトするリース（lease）を設定します。Notify 側に残った管理エントリは、次回の `NotifyBegin` / `NotifyEnd` 時にクリーンアップされます。
- **上限と失効**: 最大 8 件の同時適用上限やハンドル失効の仕様は [Settings Multiplier リファレンス](/docs/features/settings-multipliers#details-lifecycle) と共通です。

</details>

---

## Trigger Gust の送信先と時間設定 {#trigger-gust}

クラス：`UAnimNotify_KawaiiPhysicsTriggerGust`（表示名：`KawaiiPhysics: Trigger Gust`、トラック名：`KP: Trigger Gust`）

| プロパティ | デフォルト・仕様 |
|---|---|
| `Strength` | `0` |
| `RiseTime` / `HoldTime` / `DecayTime` | すべて `0` 秒（合計時間は `Rise + Max(Hold, 0) + Decay`） |
| `GustDirection` | ゼロベクトル（`Nodes` 宛てでは既存 Procedural Wind の方向などを継承、非ゼロの場合はワールド空間の方向を使用） |
| `FilterTags` / `bFilterExactMatch` | 空 / `false`（`Nodes` 宛ての絞り込みフィルタ） |
| `GustTarget` | `Nodes`（デフォルト、表示名：`Kawaii Physics Nodes`）または `SharedPublisher` <VersionBadge variant="experimental">実験的機能</VersionBadge> |
| `SharedPublisherTag` | `KawaiiPhysics.Shared.Default`（Publisher の `Shared Group Tag` と完全一致で照合、親タグでは不一致） <VersionBadge variant="experimental">実験的機能</VersionBadge> |

<details>
<summary>送信先別の呼び出し API と時間進行の仕様</summary>

- **実験的機能表示**: Shared Publisher 宛ての送信は v1.22 時点では実験的機能（Experimental）であり、エディタ上では `Gust Target` と `Shared Publisher Tag` の表示名に「(Experimental)」が付きます。
- **内部 API と無効フィールド**: 送信先が `Nodes` の場合は `StartProceduralWindGustOnComponent`、`SharedPublisher` の場合は Owner Actor を対象として `StartProceduralWindGustOnSharedPublisher` を呼び出します。`SharedPublisher` 宛ての場合、`FilterTags` と `GustDirection` は使用されません。
- **時間基準と停止**: いずれも `bRealTimeEnvelope = false` で動作し、風の時間で進行します。Notify は停止用ハンドルを保持しないため、API からの途中停止や汎用的な一時外力の追加には [突風・一時外力](/docs/features/procedural-wind#transient-forces) を使用してください。

</details>

## 関連ページ

- [Settings Multiplier](/docs/features/settings-multipliers)
- [Kawaii Physics Settings Multiplier（Sequencer）](/docs/features/sequencer)

## 関連するUE公式ドキュメント {#ue-docs}

- [アニメーション通知](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-notifies-in-unreal-engine) — Notify トラックへの追加、NotifyState の区間、発火条件を確認できます（UE 5.8）。
