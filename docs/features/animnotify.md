---
sidebar_position: 8
title: "AnimNotify"
---

import DocFigure from '@site/src/components/DocFigure';
import LegacyReference from '@site/src/components/LegacyReference';
import DocVideo from '@site/src/components/DocVideo';

# AnimNotify

:::tip バージョン情報
v1.17.0で追加
:::

AnimNotifyを使用して、アニメーション中にKawaiiPhysicsの外力やAlphaを制御できます。

## 概要

外力の適用やAlphaの制御を行う基本のAnimNotifyとして、次の3種類を提供しています。

| クラス | 種類 | 用途 |
|--------|------|------|
| UAnimNotify_KawaiiPhysicsAddExternalForce | Notify | 瞬間的に外力を追加 |
| UAnimNotifyState_KawaiiPhysicsAddExternalForce | NotifyState | 区間中に外力を適用 |
| UAnimNotifyState_KawaiiPhysicsSetAlpha | NotifyState | 区間中にAlphaを上書き |

v1.22.0で追加された設定倍率や突風を制御するNotifyについては、[Settings Multiplier / Trigger Gust（v1.22.0）](#settings-multiplier-notifies)を参照してください。

[ソースを見る](https://github.com/pafuhana1213/KawaiiPhysics/tree/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNotifies)

## AnimNotify vs AnimNotifyState

- **AnimNotify**: 単一フレームでトリガーされます。瞬間的な衝撃などに使用します。
- **AnimNotifyState**: 開始〜終了の区間で動作します。継続的な効果に使用します。

<DocVideo src="/video/sample/animnotify-external-force.mp4" poster="/video/sample/animnotify-external-force.jpg" alt="待機モーションのキャラクター2体のツインテールが外力で横へ流され、AnimNotifyの方は一瞬はね上がってすぐ戻り、AnimNotifyStateの方は区間のあいだ流れたままになる録画" caption="公式サンプル展示4.5の実機録画です。2体とも待機モーションで、力の向きはどちらも+Y（World）です。左はAnimNotify_KawaiiPhysicsAddExternalForceで、0.5秒の時点で一度だけ×300の力を加えるため、ツインテールが一瞬はね上がってすぐ戻ります。右はAnimNotifyState_KawaiiPhysicsAddExternalForceで、0.5〜1.7秒の区間に×30の力を加え続けるため、そのあいだツインテールが流れたままになります。" />

![AnimNotifyState External Force](/img/features/animnotify-externalforce.webp)

*AnimNotifyStateによる外力の適用例です。*

---

## AnimNotify_KawaiiPhysicsAddExternalForce

瞬間的に外力を追加するAnimNotifyです。

### パラメータ

| パラメータ | 型 | カテゴリ | 説明 |
|-----------|-----|----------|------|
| AdditionalExternalForces | TArray\<FInstancedStruct\> | ExternalForce | 追加する外力の配列 |
| FilterTags | FGameplayTagContainer | ExternalForce | 適用対象をフィルタリングするTag |
| bFilterExactMatch | bool | ExternalForce | Tagの完全一致によるフィルタリングの有効化 |

### 使用シーン

- ジャンプ着地時の衝撃
- 攻撃ヒット時の反動
- 瞬間的な風や爆発

### 設定手順

1. Animation Sequenceを開きます。
2. Notifyトラックで右クリックし、**Add Notify** → **KawaiiPhysics Add External Force** を選択します。
3. **AdditionalExternalForces** に外力プリセットを追加します。
4. 必要に応じて **FilterTags** を設定します。

---

## AnimNotifyState_KawaiiPhysicsAddExternalForce

区間中に外力を適用するAnimNotifyStateです。Notifyの開始時に外力を追加し、終了時に自動的に削除します。

### パラメータ

| パラメータ | 型 | カテゴリ | 説明 |
|-----------|-----|----------|------|
| AdditionalExternalForces | TArray\<FInstancedStruct\> | ExternalForce | 追加する外力の配列 |
| FilterTags | FGameplayTagContainer | ExternalForce | 適用対象をフィルタリングするTag |
| bFilterExactMatch | bool | ExternalForce | Tagの完全一致によるフィルタリングの有効化 |

### 使用シーン

- ダッシュ中の髪の流れ
- スキル発動中の特殊エフェクト
- 環境による継続的な力

### 設定手順

1. Animation Sequenceを開きます。
2. Notifyトラックで右クリックし、**Add Notify State** → **KawaiiPhysics Add External Force** を選択します。
3. ドラッグして適用区間を設定します。
4. **AdditionalExternalForces** に外力プリセットを追加します。

---

## AnimNotifyState_KawaiiPhysicsSetAlpha

区間中にKawaiiPhysicsノードのAlphaを上書きするAnimNotifyStateです。アニメーションカーブの値でKawaiiPhysicsのかかり具合を調整できます。

### パラメータ

#### Alpha設定

| パラメータ | 型 | カテゴリ | デフォルト | 説明 |
|-----------|-----|----------|-----------|------|
| Source | EKawaiiPhysicsSetAlphaSource | Alpha | Curve | Alphaの取得元 |
| CurveName | FName | Alpha | - | Source=Curveのときに参照するカーブ名 |
| DefaultAlphaIfNoCurve | float | Alpha | 1.0 | カーブが取得できないときのフォールバック値（0.0〜1.0） |
| ConstantAlpha | float | Alpha | 1.0 | Source=Constantのときに使う固定値（0.0〜1.0） |

#### フィルタ設定

| パラメータ | 型 | カテゴリ | デフォルト | 説明 |
|-----------|-----|----------|-----------|------|
| FilterTags | FGameplayTagContainer | Filter | - | 適用対象をフィルタリングするTag |
| bFilterExactMatch | bool | Filter | false | Tagの完全一致によるフィルタリングの有効化 |

### Alpha Source (EKawaiiPhysicsSetAlphaSource)

| 値 | 説明 |
|---|---|
| Curve | アニメーションのフロートカーブを使用 |
| Constant | 固定値を使用 |

### 使用シーン

- 特定モーション中に物理を弱める
- アニメーションに合わせて物理の影響度を変化
- カットシーン中の物理制御

### カーブを使用する場合

1. Animation Sequenceにフロートカーブを追加します。
2. カーブ名を設定します（例: `KawaiiPhysicsAlpha`）。
3. AnimNotifyStateの **CurveName** に同じ名前を設定します。
4. カーブでAlpha値（0.0〜1.0）を制御します。

```
// カーブの例
Time 0.0: Alpha = 1.0 (物理フル)
Time 0.5: Alpha = 0.0 (物理オフ)
Time 1.0: Alpha = 1.0 (物理フル)
```

:::warning CurveName未設定時の警告
**Source = Curve** のまま **CurveName** が未設定（None）の場合、エディタでのアセット検証時（Animation Sequenceの保存・読み込み時など）にMessage Log（Asset Check）へ警告が表示されます。

```
AnimNotifyState(KawaiiPhysics_SetAlpha) CurveName is empty in <アセットパス>
```

カーブ制御を使う場合は必ず **CurveName** を設定してください。なお、`CurveName` を設定していてもカーブの値が取得できない場合（アニメーションに該当カーブが存在しないなど）は、警告は出ずに **DefaultAlphaIfNoCurve** の値が使用されます。
:::

### 固定値を使用する場合

```cpp
// 区間中は物理を50%に
Source = EKawaiiPhysicsSetAlphaSource::Constant;
ConstantAlpha = 0.5f;
```

---

## GameplayTagによるフィルタリング

上記の外力・Alpha NotifyはGameplayTagによるノードのフィルタリングに対応しています。v1.22.0で追加されたTrigger Gustは、Nodes宛てとShared Publisher宛てで使うタグが異なります。

### 設定方法

1. KawaiiPhysicsノードの **KawaiiPhysicsTag** を設定します。

```cpp
// Animation Blueprint内のKawaiiPhysicsノード
KawaiiPhysicsTag = FGameplayTag::RequestGameplayTag("KawaiiPhysics.Hair");
```

2. AnimNotifyの **FilterTags** に対象Tagを設定します。
3. **bFilterExactMatch** で一致条件を指定します。

### フィルタ動作

| bFilterExactMatch | 動作 |
|-------------------|------|
| false | 指定したTagおよびその配下の子Tagにマッチ |
| true | 指定したTagに完全一致するノードのみにマッチ |

### 例: 複数のKawaiiPhysicsノードを区別

```
// GameplayTag階層
KawaiiPhysics
├── Hair
│   ├── Front
│   └── Back
├── Skirt
└── Cape
```

```cpp
// Hairのみに外力を適用
FilterTags.AddTag("KawaiiPhysics.Hair");
bFilterExactMatch = false; // Hair.Front, Hair.Backも対象

// Hair.Frontのみに外力を適用
FilterTags.AddTag("KawaiiPhysics.Hair.Front");
bFilterExactMatch = true; // 完全一致のみ
```

---

## ベストプラクティス

### 1. NotifyStateの区間設定

- 開始・終了をアニメーションの自然な区切りに合わせます。
- 急激な変化を避けるため、開始/終了付近でAlphaカーブを使用します。

### 2. パフォーマンス考慮

- 多数のAnimNotifyを同時にトリガーしないようにします。
- 複雑な外力計算は控えめにします。

### 3. デバッグ

- 外力プリセットの `bDrawDebug = true` でベクトルを可視化します。
- Animation Editorのプレビューで動作を確認します。

---

## Settings Multiplier / Trigger Gust（v1.22.0） {#settings-multiplier-notifies}

:::tip バージョン情報
v1.22.0で追加
:::

### 概要 {#new-notifies-when-to-use}

`Settings Multiplier` と `Trigger Gust` を使うと、着地の瞬間だけ髪の硬さを変えたり、攻撃動作の間だけ服を柔らかくしたり、モーションに合わせて突風を発生させたりできます。開始時刻や適用区間をアニメーションアセット上に直接配置できるため、モーションを修正した際にもゲーム側イベントの呼び出しタイミングを合わせ直す手間を省けます。前述の外力追加・Alpha制御Notifyと、目的に合わせて使い分けてください。

### Notifyの種類 {#new-notifies-choose}

| やりたいこと | 選ぶ種類 |
|---|---|
| 発火から指定秒数だけ揺れ方を変える | `KawaiiPhysics: Settings Multiplier (Pulse)` |
| 動作の区間中に倍率を効かせる | NotifyStateの `KawaiiPhysics: Settings Multiplier` |
| アニメーションに合わせて突風を起こす | `KawaiiPhysics: Trigger Gust` |

### Settings Multiplier (Pulse)の追加 {#new-notifies-artist-setup}

1. Animation Sequenceを開きます。
2. 効果を開始したい時刻にタイムラインを合わせます。
3. Notifyトラックへ `KawaiiPhysics: Settings Multiplier (Pulse)` を追加します（以下はStiffnessを変更する例です）。
4. `SettingsScale` のStiffnessを `0.5` に設定し、その他の倍率は `1` のままにします。
5. アニメーションを再生し、Notifyの前後で揺れ方を比較します。

### Settings Multiplier (Pulse) {#new-notifies-pulse}

`Duration` はフェード時間を含む合計の適用時間です（`0` 以下の場合は動作しません）。Pulseは停止用のハンドルを保持しないため、途中で解除したい場合はNotifyStateまたはランタイムAPIを使用してください。

### Settings Multiplier NotifyState {#new-notifies-state}

NotifyStateは、配置した区間中に `SettingsScale` の倍率を適用します。`Curve` モードを選択すると、`CurveName` で指定したアニメーションカーブの値が重みとして使われます。

`Envelope` モードはNotifyTickの `FrameDeltaTime` を累積して経過時間を計算するため、PlayRateの変更・逆再生・タイムラインのスクラブ時には区間の時刻とずれる場合があります。これらの状況でもアニメーションの時刻に正確に同期させたい場合は `Curve` モードを使用してください。カーブが取得できないときのデフォルトの重みは `1` となるため、カーブ名の指定ミスにも注意してください。

Montageが中断された場合やCurveモードが終了した場合は、その時点の重みから `BlendOutTime` 秒かけて元の設定へ戻ります。

### Trigger Gust {#new-notifies-trigger-gust}

対象ノードの `External Forces` に有効なProcedural Windをあらかじめ追加しておきます。`Gust Direction` をゼロのままにすると、ノード側に設定された風の方向などをそのまま引き継ぎます。

Notifyトラックへ `KawaiiPhysics: Trigger Gust` を追加し、`Strength`、`RiseTime`、`HoldTime`、`DecayTime` を設定して再生します。`Strength` のデフォルトは `0` のため、未変更のままでは突風が発生しない点に注意してください。

同じメッシュ内のノードへ突風を送る場合は `Gust Target` に `Kawaii Physics Nodes` を指定します。髪と服など複数のメッシュへ同時に送りたい場合は [Kawaii Physics Shared Publisher](/docs/features/shared-publisher) を用意し、`Gust Target` を `Shared Publisher` に設定したうえで、`Shared Publisher Tag` をPublisher側の `Shared Group Tag` と同じタグに合わせます（完全一致で照合されるため、親タグでは一致しません）。`Shared Publisher` モードでは `Filter Tags` と `Gust Direction` は使用されません。

:::warning 実験的機能
Shared Publisherはv1.22時点では実験的機能であり、今後のバージョンで設定や挙動が変更される可能性があります。エディタ上では、Trigger Gustの `Gust Target` と `Shared Publisher Tag` の表示名に「(Experimental)」が付きます。
:::

[プロパティ・再生仕様リファレンス](/docs/api/animation-notifies)

<span id="new-notifies-check" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"new-notifies-check": "/docs/features/animnotify#new-notifies-trigger-gust"}} to="/docs/features/animnotify#new-notifies-trigger-gust" label="関連する仕様・操作へ" />

## 関連ページ

- [外力プリセット](/docs/features/external-force-presets) - 外力プリセットの詳細
- [External Forces パラメータ](/docs/parameters/external-forces) - AnimNodeの外力パラメータ
- [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library) - Blueprint API

<LegacyReference targets={{"programmer-details": "/docs/api/animation-notifies#programmer-details"}} to="/docs/api/animation-notifies" label="Notifyの詳細リファレンスへ" />

<LegacyReference targets={{"new-notifies-references": "/docs/features/animnotify#ue-docs"}} to="/docs/features/animnotify#ue-docs" label="関連ドキュメントを読む" />

## 関連するUE公式ドキュメント {#ue-docs}

- [アニメーション通知](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-notifies-in-unreal-engine) — Notifyトラックへの追加、NotifyStateの区間、発火条件を確認できます（UE 5.8）。

<LegacyReference redirect targets={{"new-notifies-result": "/docs/features/animnotify#new-notifies-artist-setup", "new-notifies-tuning": "/docs/features/animnotify#new-notifies-artist-setup", "new-notifies-common-pitfalls": "/docs/features/animnotify#new-notifies-artist-setup", "new-notifies-prerequisites": "/docs/features/animnotify#new-notifies-artist-setup"}} to="/docs/features/animnotify#new-notifies-artist-setup" label="使用手順" />
