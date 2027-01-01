---
sidebar_position: 8
title: "AnimNotify"
description: "アニメーションのタイミングや区間に合わせて、外力・Alpha・設定倍率・突風を直接制御するAnimNotifyガイド。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# AnimNotify

<FeatureLead since="v1.17+（v1.22で拡張）" audience="アーティスト・アニメーター向け" sample="04_ExternalForces（展示 4.5）">
Animation Sequence のタイムライン上に Notify を置くだけで、モーションのタイミングや区間に合わせて外力・物理の強さ（Alpha）・設定倍率・突風を直接コントロールできます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'ジャンプ着地や攻撃ヒットの瞬間だけ、髪や服に勢いよく衝撃や風を与えたい',
      solution: 'タイムラインの該当フレームに Notify を1つ置くだけで、瞬間的な外力や突風を発生させられます',
    },
    {
      problem: '特定のモーション中だけ物理を弱めたり、衣装を硬くして破綻を防ぎたい',
      solution: 'NotifyState で開始〜終了区間を指定し、Alpha や Damping / Stiffness の倍率を滑らかに変化させられます',
    },
    {
      problem: 'モーション尺を修正するたびに、Blueprint 側のイベント発火タイミングを合わせ直すのが大変',
      solution: 'アニメーションアセット自体に制御を持たせられるため、モーション編集に自動で追従します',
    },
  ]}
/>

<DocVideo
  src="/video/sample/animnotify-external-force.mp4"
  poster="/video/sample/animnotify-external-force.jpg"
  alt="待機モーションのキャラクター2体のツインテールが外力で横へ流され、AnimNotifyの方は一瞬はね上がってすぐ戻り、AnimNotifyStateの方は区間のあいだ流れたままになる録画"
  caption="公式サンプル展示 4.5：左（AnimNotify）は0.5秒で一瞬だけ×300の力を加えてすぐ戻り、右（AnimNotifyState）は0.5〜1.7秒のあいだ×30の力をかけ続けます。"
/>

## どれを選ぶか（早見表）

**AnimNotify** は単一フレームで発火（瞬間・パルス）、**AnimNotifyState** は開始〜終了の区間中ずっと効きます。

| やりたいこと | 使う Notify / NotifyState | 種類 | バージョン |
|---|---|---|---|
| 瞬間的に外力（衝撃・爆風）を加える | `KawaiiPhysics: Add ExternalForce (Pulse)`（`UAnimNotify_KawaiiPhysicsAddExternalForce`） | Notify | v1.17+ |
| 区間中ずっと外力をかけ続ける | `UAnimNotifyState_KawaiiPhysicsAddExternalForce` | NotifyState | v1.17+ |
| 区間中の物理のかかり具合（Alpha）を変える | `UAnimNotifyState_KawaiiPhysicsSetAlpha` | NotifyState | v1.20+ |
| 発火から一定時間だけ硬さ・減衰などを変える | `KawaiiPhysics: Settings Multiplier (Pulse)` | Notify | v1.22+ |
| 区間中に硬さ・減衰などの倍率を効かせる | `KawaiiPhysics: Settings Multiplier` | NotifyState | v1.22+ |
| モーションに合わせて Procedural Wind の突風を起こす | `KawaiiPhysics: Trigger Gust` | Notify | v1.22+ |

[C++ ソースを見る（GitHub）](https://github.com/pafuhana1213/KawaiiPhysics/tree/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNotifies)

---

## 外力を加える（Add External Force）

ジャンプ着地・攻撃の反動には **Notify（瞬間）**、ダッシュ中の髪の流れやスキル発動中のオーラには **NotifyState（区間）** を使います。NotifyState は開始時に外力を追加し、終了時に自動削除します。

### 設定手順

1. Animation Sequence を開きます。
2. Notify トラックで右クリックし、**Add Notify**（または **Add Notify State**）→ **KawaiiPhysics Add External Force** を追加します。
3. NotifyState の場合は、バーをドラッグして適用区間を調整します。
4. `AdditionalExternalForces` に外力プリセットを追加し、必要に応じて `FilterTags` を設定します。

![AnimNotifyState External Force](/img/features/animnotify-externalforce.webp)

*AnimNotifyState による外力の適用例です。*

<details>
<summary>パラメータ一覧（Add External Force：Notify / NotifyState 共通）</summary>

| パラメータ | 型 | カテゴリ | 説明 |
|---|---|---|---|
| `AdditionalExternalForces` | `TArray<FInstancedStruct>` | ExternalForce | 追加する外力プリセットの配列 |
| `FilterTags` | `FGameplayTagContainer` | ExternalForce | 適用対象を絞り込む GameplayTag |
| `bFilterExactMatch` | `bool` | ExternalForce | Tag の完全一致のみを対象にするか |

</details>

---

## 物理の効き具合を変える（Set Alpha）

`UAnimNotifyState_KawaiiPhysicsSetAlpha` は、指定区間中の KawaiiPhysics ノードの **Alpha（0.0 = 物理OFF / 1.0 = 物理ON）** を上書きします。特定モーション中だけ物理を弱めたり、カットシーンでポーズを崩さないようにしたいときに使います。

### 2つの指定方法（Source）

- **`Curve`（デフォルト）**：アニメーションのフロートカーブ（例：`KawaiiPhysicsAlpha`）の値で滑らかにブレンドします。
- **`Constant`**：区間中ずっと `ConstantAlpha`（0.0〜1.0）の固定値にします。

#### カーブで制御する手順

1. Animation Sequence にフロートカーブを追加し、名前を付けます（例：`KawaiiPhysicsAlpha`）。
2. カーブに 0.0〜1.0 のキーを打ちます（例：開始 `1.0` → 中間 `0.0` → 終了 `1.0`）。
3. NotifyState の `Source` を `Curve`、`CurveName` に同じ名前を設定します。

:::warning CurveName 未設定時の警告
`Source = Curve` のまま `CurveName` が空（`None`）の場合、アセット検証時（保存・読み込み時）に Message Log へ `AnimNotifyState(KawaiiPhysics_SetAlpha) CurveName is empty` の警告が出ます。なお、`CurveName` を指定していても該当カーブがアニメーションに存在しない場合は、警告を出さず `DefaultAlphaIfNoCurve`（デフォルト `1.0`）が使われます。
:::

<details>
<summary>パラメータ一覧（AnimNotifyState_KawaiiPhysicsSetAlpha）</summary>

| パラメータ | 型 | カテゴリ | デフォルト | 説明 |
|---|---|---|---|---|
| `Source` | `EKawaiiPhysicsSetAlphaSource` | Alpha | `Curve` | Alpha の取得元（`Curve` / `Constant`） |
| `CurveName` | `FName` | Alpha | - | `Source = Curve` 時に参照するフロートカーブ名 |
| `DefaultAlphaIfNoCurve` | `float` | Alpha | `1.0` | カーブが取得できないときのフォールバック値（0.0〜1.0） |
| `ConstantAlpha` | `float` | Alpha | `1.0` | `Source = Constant` 時に使う固定値（0.0〜1.0） |
| `FilterTags` | `FGameplayTagContainer` | Filter | - | 適用対象を絞り込む GameplayTag |
| `bFilterExactMatch` | `bool` | Filter | `false` | Tag の完全一致のみを対象にするか |

</details>

---

## Settings Multiplier / Trigger Gust（v1.22+） {#settings-multiplier-notifies}

<VersionBadge>v1.22+</VersionBadge>

### どんなときに使うか {#new-notifies-when-to-use}

ベースとなる物理設定を書き換えずに、「着地の瞬間だけ髪を柔らかくする」「攻撃の間だけ服を硬くする」「剣を振るタイミングに合わせて突風を起こす」といった演出をアニメーション上で直接組めます。

### Notify の種類 {#new-notifies-choose}

| やりたいこと | 選ぶ種類 |
|---|---|
| 発火から指定秒数だけ揺れ方を変える | `KawaiiPhysics: Settings Multiplier (Pulse)` |
| 動作の区間中に倍率を効かせる | NotifyState の `KawaiiPhysics: Settings Multiplier` |
| アニメーションに合わせて突風を起こす | `KawaiiPhysics: Trigger Gust` |

### 最短手順：Settings Multiplier (Pulse) {#new-notifies-artist-setup}

以下は、着地などのタイミングで一時的に `Stiffness` を半分にする例です。

1. Animation Sequence を開き、効果を始めたい時刻にタイムラインを合わせます。
2. Notify トラックへ `KawaiiPhysics: Settings Multiplier (Pulse)` を追加します。
3. `SettingsScale` の `Stiffness` を `0.5` に設定します（他の倍率は `1` のまま）。
4. `Duration` に効果時間（フェード含む）を設定します。
5. アニメーションを再生し、Notify の前後で揺れ方を比べます。

### Settings Multiplier (Pulse) の仕様 {#new-notifies-pulse}

- `Duration` はフェード時間を含む合計時間です（`0` 以下では動作しません）。
- Pulse は停止ハンドルを保持しないため、途中で打ち切りたい場合は NotifyState または[ランタイム API](/docs/api/transient-effects#settings-blueprint)を使ってください。

### Settings Multiplier NotifyState の仕様 {#new-notifies-state}

配置した区間中に `SettingsScale` の倍率を適用します。重み付けには `Envelope` と `Curve` の2モードがあります。

- **`Curve` モード**：`CurveName` で指定したアニメーションカーブの値を重みとして使います。**PlayRate 変更・逆再生・タイムラインスクラブにも正確に同期**させたい場合はこちらを選んでください（カーブ取得失敗時のデフォルト重みは `1` なので名前ミスに注意）。
- **`Envelope` モード**：NotifyTick の `FrameDeltaTime` を累積して経過時間を計算するため、PlayRate 変更や逆再生・スクラブ時に区間の時刻とずれる場合があります。
- **中断・終了時の復帰**：Montage が中断された場合や Curve モードが終了した場合は、その時点の重みから `BlendOutTime` 秒かけて元の設定へ戻ります。

### Trigger Gust（突風を発生させる） {#new-notifies-trigger-gust}

対象ノードの `External Forces` に有効な [Procedural Wind](/docs/features/procedural-wind) をあらかじめ追加したうえで使います。

1. Notify トラックへ `KawaiiPhysics: Trigger Gust` を追加します。
2. `Strength`（デフォルト `0` のため必ず 0 より大きく設定）、`RiseTime`、`HoldTime`、`DecayTime` を設定します。
3. `Gust Direction` をゼロのままにすると、ノード側に設定された風の方向をそのまま引き継ぎます。

#### 複数メッシュへ同時に突風を送る（Shared Publisher）

<VersionBadge variant="experimental">実験的機能（v1.22）</VersionBadge>

- 同じメッシュ内のノードへ送る場合は `Gust Target` を **`Kawaii Physics Nodes`** にします。
- 髪と服など別メッシュへ同時に送りたい場合は [Kawaii Physics Shared Publisher](/docs/features/shared-publisher) を用意し、`Gust Target` を **`Shared Publisher`**、`Shared Publisher Tag` を Publisher 側の `Shared Group Tag` と**完全一致**するタグに設定します（親タグでは一致しません。また `Shared Publisher` モードでは `Filter Tags` と `Gust Direction` は使用されません）。

:::warning 実験的機能について
Shared Publisher は v1.22 時点では実験的機能であり、今後のバージョンで設定や挙動が変わる可能性があります。エディタでは `Gust Target` と `Shared Publisher Tag` に「(Experimental)」と表示されます。
:::

詳しいプロパティと再生仕様は [アニメーション Notify リファレンス](/docs/api/animation-notifies) を参照してください。

<span id="new-notifies-check" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"new-notifies-check": "/docs/features/animnotify#new-notifies-trigger-gust"}} to="/docs/features/animnotify#new-notifies-trigger-gust" label="関連する仕様・操作へ" />

---

## GameplayTagによるフィルタリング {#gameplaytagによるフィルタリング}

外力・Alpha・Settings Multiplier の各 Notify は、`GameplayTag` で「どの部位のノードだけに効かせるか」を絞り込めます（Trigger Gust の `Shared Publisher` 宛てのみ `Shared Publisher Tag` を使用）。

### 設定手順

1. AnimGraph 内の KawaiiPhysics ノードに `KawaiiPhysicsTag` を設定します（例：`KawaiiPhysics.Hair.Front`）。
2. Notify の `FilterTags` に対象タグを追加します。
3. `bFilterExactMatch` で一致条件を選びます。

| `bFilterExactMatch` | マッチするノード | 例：`KawaiiPhysics.Hair` を指定した場合 |
|---|---|---|
| `false`（デフォルト） | 指定タグとその配下の子タグすべて | `Hair` / `Hair.Front` / `Hair.Back` にマッチ |
| `true` | 指定タグに完全一致するノードのみ | `Hair` のみ（`Hair.Front` は除外） |

<details>
<summary>運用のコツ（急な変化の防止・デバッグ確認）</summary>

- **急激な切り替えを避ける**：NotifyState の開始・終了をモーションの自然な区切りに合わせ、Alpha や Multiplier ではカーブや `BlendOutTime` を活用すると不自然な跳ねを防げます。
- **同時発火を抑える**：同じフレームに多数の外力 Notify を重ねすぎないようにし、複雑な外力計算は控えめにしてください。
- **プレビューで確認する**：外力プリセットの `bDrawDebug = true` を有効にすると、Animation Editor 上で力のベクトルを視覚的に確認できます。

</details>

## 関連ページ

- [Settings Multiplier](/docs/features/settings-multipliers) — 倍率の境界条件や寿命の仕様
- [外力プリセット](/docs/features/external-force-presets) — 外力プリセットの種類と調整
- [External Forces パラメータ](/docs/parameters/external-forces) — AnimNode の外力パラメータ
- [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library) — Blueprint / C++ からの制御

<LegacyReference targets={{"programmer-details": "/docs/api/animation-notifies#programmer-details"}} to="/docs/api/animation-notifies" label="Notifyの詳細リファレンスへ" />

<LegacyReference targets={{"new-notifies-references": "/docs/features/animnotify#ue-docs"}} to="/docs/features/animnotify#ue-docs" label="関連ドキュメントを読む" />

## 関連するUE公式ドキュメント {#ue-docs}

- [アニメーション通知](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-notifies-in-unreal-engine) — Notify トラックへの追加、NotifyState の区間、発火条件を確認できます（UE 5.8）。

<LegacyReference redirect targets={{"new-notifies-result": "/docs/features/animnotify#new-notifies-artist-setup", "new-notifies-tuning": "/docs/features/animnotify#new-notifies-artist-setup", "new-notifies-common-pitfalls": "/docs/features/animnotify#new-notifies-artist-setup", "new-notifies-prerequisites": "/docs/features/animnotify#new-notifies-artist-setup"}} to="/docs/features/animnotify#new-notifies-artist-setup" label="使用手順" />
