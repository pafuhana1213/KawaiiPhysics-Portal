---
title: "Settings Multiplier"
description: "ベース設定を変更せず、KawaiiPhysicsの物理設定に一時的な倍率を適用する方法。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# Settings Multiplier

:::tip バージョン情報
v1.22.0で追加
:::

## 概要 {#artist-entry}

たとえば、歩行中の髪の揺れはすでに決まっていて、着地の瞬間だけ元の形へ戻る力を弱めたいとします。基準の物理設定を直接書き換える方法では、通常時の値を保持しておき、演出が終わったときに戻す処理まで用意する必要があります。

Settings Multiplier（設定倍率）を使うと、元の物理設定を書き換えずに、必要なタイミングだけ一時的に倍率を掛けられます。髪や服の基準となる動きを作ったあと、着地やアクション、Sequencerでの演出を重ねたい場面に適しています。

## 設定項目と境界条件 {#details-fields}

`FKawaiiPhysicsSettingsMultiplier` の各項目はすべてデフォルトが1で、0以上の値を指定します。ベース設定自体は書き換えられず、各ボーンの計算時の実効値に倍率が掛けられます。

| 項目 | 意味・境界条件 |
|---|---|
| WorldDampingLocation / Rotation | 実際の反映率は `1 - 値` で計算されます。倍率が1未満になると、移動や回転の影響がより強く反映されます。 |
| Radius | 倍率が0になると、ワールドコリジョンのSweepや押し出しが実質無効になります。ダミーボーンの密度はベース半径で決まるため、1未満では被覆に隙間ができることがあります。 |
| LimitAngle | ベース値が0のときは無制限のままです。ベース値が0より大きい場合は倍率0でも極小の正値にクランプされ、無制限にはなりません。`LimitAngleMode` が `Per Axis` のときは `PerAxisLimitAngle` の各軸の `Min` と `Max` に掛かり、倍率0で全軸がロックされます。 |

## Settings Multiplier (Pulse)の使用方法 {#artist-setup}

以下はStiffnessを一時変更する設定例です。

1. Animation Sequenceを開き、着地などの効果を始めたい時刻を選びます。
2. Notifyトラックへ `KawaiiPhysics: Settings Multiplier (Pulse)` を追加します。
3. `SettingsScale` の `Stiffness` を0.5にします。ほかの倍率は1のままにします。
4. `Duration` を1秒にします。`Duration` は効果の入り・抜けを含む合計時間です。0以下では効果が開始されません。
5. 再生し、発火前・効果中・終了後を比べます。

動作の区間で調整するなら[NotifyState](/docs/features/animnotify#new-notifies-state)、Sequencer上で調整したい場合は[Kawaii Physics Settings Multiplier](/docs/features/sequencer)を使います。

## 寿命・上限・失効 {#details-lifecycle}

- 時間指定型と外部駆動型を合わせて、1ノードあたり最大8件まで保持できます。上限を超えた場合は、最も古いエントリから破棄されます。
- ノードの再初期化やBlueprintの再コンパイルが行われると、適用中の設定倍率は失われます。失効したハンドルに対してStopを呼んでも何も処理は行われません。
- `IsTransientHandleSet` はハンドルにIDが設定されているかどうかのみを返します。現在も有効に生存しているかの確認には使えません。
- 時間指定型はノードの物理時間（アニメーションのDeltaTime × ノードの [TimeScale](/docs/parameters/physics#timescale)）で進行します。UROやLODで評価が停止している間や、`TimeScale` が1未満のときは、実時間ベースでの効果継続時間が長くなります。

## Blueprint・C++からの制御 {#programmer-details}

Blueprintから開始・停止する場合は、対象Componentの選択と停止ハンドルの管理が必要です。[一時効果のAPI](/docs/api/transient-effects#settings-blueprint)に、関数、最大8件の上限、再初期化、C++継続更新とスレッド条件をまとめています。

## 関連するUE公式ドキュメント {#ue-docs}

- [アニメーション通知](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-notifies-in-unreal-engine) — Notifyトラックへの追加と発火条件を確認できます。 (UE 5.8)

<LegacyReference redirect targets={{"result": "/docs/features/settings-multipliers#artist-setup", "tuning": "/docs/features/settings-multipliers#artist-setup", "common-pitfalls": "/docs/features/settings-multipliers#artist-setup", "details-result-details": "/docs/features/settings-multipliers#artist-setup", "prerequisites": "/docs/features/settings-multipliers#artist-setup"}} to="/docs/features/settings-multipliers#artist-setup" label="使用手順" />
