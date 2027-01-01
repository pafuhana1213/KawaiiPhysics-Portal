---
title: "Settings Multiplier"
description: "ベース設定を変更せず、KawaiiPhysicsの物理設定に一時的な倍率を適用する方法。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# Settings Multiplier

<FeatureLead id="artist-entry" since="v1.22+" audience="アーティスト・TA・プログラマー向け">
キャラクターの基準となる物理設定を書き換えずに、着地・アクション・カットシーンのあいだだけ Damping や Stiffness などに一時的な倍率を掛けられます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '着地やアクションの瞬間だけ揺れ方を変えたいが、ベース設定を直接書き換えると元の値を保持・復元する処理が煩雑になる',
      solution: 'ベース設定は触らずに「倍率」だけを重ねられるため、効果終了時に元の揺れ方へ自動で安全に戻ります',
    },
    {
      problem: 'モーションやカットシーンごとに揺れの硬さを変えたいが、複数の AnimNode や分岐を増やしたくない',
      solution: 'AnimNotify・Sequencer・Blueprint のどこからでも同じ仕組みで一時的な倍率を適用できます',
    },
  ]}
/>

## どこから使うか（3つの入口）

| やりたいこと | 使う手段 |
|---|---|
| 着地や攻撃など、モーションのタイミング・区間で変える | [AnimNotify / NotifyState](/docs/features/animnotify#settings-multiplier-notifies) |
| カットシーンのタイムライン上でキーフレーム制御する | [Sequencer トラック](/docs/features/sequencer) |
| ゲーム状態（水中・強風エリアなど）に応じて開始・停止する | [一時効果の Blueprint / C++ API](/docs/api/transient-effects#settings-blueprint) |

## 5ステップで試す（AnimNotify Pulse） {#artist-setup}

以下は、アニメーションの着地タイミングだけ `Stiffness` を半分（`0.5`）にして髪を柔らかく揺らす手順です。

1. Animation Sequence を開き、効果を始めたい時刻を選びます。
2. Notify トラックへ `KawaiiPhysics: Settings Multiplier (Pulse)` を追加します。
3. `SettingsScale` の `Stiffness` を `0.5` にします（ほかの倍率は `1` のまま）。
4. `Duration` を `1.0` 秒にします（入り・抜けのフェードを含む合計時間。`0` 以下では開始されません）。
5. 再生し、発火前・効果中・終了後の揺れ方を比べます。

区間中で効かせたい場合は [NotifyState](/docs/features/animnotify#new-notifies-state)、Sequencer 上でキーを打ちたい場合は [Kawaii Physics Settings Multiplier](/docs/features/sequencer) を使います。

## 倍率を掛けられる項目と境界条件 {#details-fields}

`FKawaiiPhysicsSettingsMultiplier` の各項目はすべてデフォルト **`1.0`** で、**`0` 以上**を指定します。ベース設定自体は書き換えられず、各ボーン計算時の実効値に倍率が掛けられます。

- 対象項目：`Damping` / `Stiffness` / `WorldDampingLocation` / `WorldDampingRotation` / `Radius` / `LimitAngle`

特に `0` や `1` 未満を指定するときは、次の境界条件に注意してください。

| 項目 | 境界条件・挙動の注意点 |
|---|---|
| `WorldDampingLocation` / `WorldDampingRotation` | 実際の反映率は `1 - 値` で計算されます。倍率が `1` 未満になると、移動や回転の影響が**より強く**反映されます。 |
| `Radius` | 倍率が `0` になると、ワールドコリジョンの Sweep や押し出しが実質無効になります。ダミーボーンの密度はベース半径で決まるため、`1` 未満では被覆に隙間ができることがあります。 |
| `LimitAngle` | ベース値が `0` のときは無制限のままです。ベース値が `0` より大きい場合は倍率 `0` でも極小の正値にクランプされ、無制限にはなりません。`LimitAngleMode` が `Per Axis` のときは `PerAxisLimitAngle` の各軸の `Min` と `Max` に掛かり、倍率 `0` で全軸がロックされます。 |

## 寿命・上限・失効のルール {#details-lifecycle}

- **同時保持の上限（最大 8 件）**：時間指定型と外部駆動型を合わせて、1ノードあたり最大 **8 件**まで保持できます。上限を超えると最も古いエントリから破棄されます。
- **再初期化・再コンパイルでクリア**：ノードの再初期化や Blueprint の再コンパイルが行われると、適用中の設定倍率はすべて失われます。失効したハンドルに対して Stop を呼んでも安全に無視されます。
- **ハンドルの生存確認**：`IsTransientHandleSet` は「ハンドルに ID が入っているか」だけを返すため、現在も有効に生存しているかの確認には使えません。
- **進行する時間軸**：時間指定型はノードの物理時間（アニメーションの `DeltaTime` × ノードの [TimeScale](/docs/parameters/physics#timescale)）で進行します。URO や LOD で評価が止まっている間や、`TimeScale` が `1` 未満のときは、実時間ベースでの効果継続時間が長くなります。

## Blueprint・C++ からの制御 {#programmer-details}

Blueprint や C++ から開始・継続更新・停止を行う場合は、対象 Component の選択と停止ハンドルの管理が必要です。関数一覧・スレッド条件・最大 8 件の挙動などの詳細は [一時効果の API](/docs/api/transient-effects#settings-blueprint) を参照してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [アニメーション通知](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-notifies-in-unreal-engine) — Notify トラックへの追加と発火条件を確認できます（UE 5.8）。

<LegacyReference redirect targets={{"result": "/docs/features/settings-multipliers#artist-setup", "tuning": "/docs/features/settings-multipliers#artist-setup", "common-pitfalls": "/docs/features/settings-multipliers#artist-setup", "details-result-details": "/docs/features/settings-multipliers#artist-setup", "prerequisites": "/docs/features/settings-multipliers#artist-setup"}} to="/docs/features/settings-multipliers#artist-setup" label="使用手順" />
