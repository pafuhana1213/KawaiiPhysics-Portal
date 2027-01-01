---
title: "UKawaiiPhysicsLibrary — ノード属性とプリセット"
---

import LegacyReference from '@site/src/components/LegacyReference';

import DocFigure from '@site/src/components/DocFigure';

# UKawaiiPhysicsLibrary — ノード属性とプリセット

:::tip バージョン情報
v1.22.0で追加
:::

## 概要 {#when-to-use}

ゲームイベントで髪の重力方向を変え、イベント終了時に戻すなど、実行中のノード設定をBlueprintから読み書きできます。ノードタグで部位を選び、型に合うSet / Get関数で値を扱います。アセットに保存する設定の編集は[UKawaiiPhysicsEditorLibrary](/docs/api/editor-library)を使用してください。

## Gravityの変更例 {#artist-operation}

1. `CollectKawaiiPhysicsNodesFromComponent` へ対象メッシュと `FilterTags` を渡し、ノード参照を取得します。
2. 各参照の `GetNodeVectorProperty` へ `PropertyName = Gravity` を渡し、元の値を保持します。
3. `SetNodeVectorProperty` へ新しい `FVector` を渡し、`ExecResult` で成否を確認します。
4. イベント終了時に、保持した元の値を同じSetterへ渡して戻します。

通常の属性変更は自動では復元されません。一定期間だけ適用して終了時に自動で元へ戻したい場合は、[Settings Multiplier](/docs/features/settings-multipliers)などの一時効果APIを使用してください。

## v1.21との違い {#details-changes}

Alphaの変更・取得、外力の追加・削除、外力属性の型別 / Wildcardアクセス、C++のノード収集はv1.21にも用意されています。v1.22.0での主な追加は、**ノード本体の属性アクセス**や新機能向けのAPIです（ボーン細分化や固定サブステップ自体も既存機能です）。

| 旧名（非推奨・引き続き動作） | v1.22.0以降で推奨する名前 |
|---|---|
| `SetAlphaToComponent` | `SetAlphaOnComponent` |
| `GetAlphaFromComponent` | `GetAlphaOnComponent` |
| `AddExternalForcesToComponent` | `AddExternalForcesOnComponent` |
| `RemoveExternalForcesFromComponent` | `RemoveExternalForcesOnComponent` |

単一ノードへの `AddExternalForce` も非推奨となりました。代わりに `AddExternalForceWithExecResult` を使用すると、`EKawaiiPhysicsAccessExternalForceResult` の `Valid` / `NotValid` 分岐で成否を扱えます。なお、これらのリネームはAPI名称の統一によるものであり、物理挙動自体は従来と同じです。

## 対象ノードの取得 {#details-target-selection}

`ConvertToKawaiiPhysics` は `FAnimNodeReference` を `FKawaiiPhysicsReference` へ変換します。Blueprintに公開された `CollectKawaiiPhysicsNodesFromAnimInstance` / `CollectKawaiiPhysicsNodesFromComponent` は、参照配列 `Nodes` と収集成否を返します。Component版は本体のAnimInstanceに加え、Linked AnimInstanceとPostProcessも対象にします。

`FilterTags` は各ノードの `KawaiiPhysicsTag` で絞り込む条件です。空の場合は全件が対象となり、`bFilterExactMatch` のデフォルトは `false` です。複数対象への `SetAlphaOnComponent` は一致ノード全件に適用され、`GetAlphaOnComponent` は最初に一致したノード1件の値を返します。

<DocFigure src="/img/features/animnode-functions.png" alt="Warm Up関数で左右のノード参照をConvert to Kawaii Physicsへ渡し、Set Need Warm UpにつなぐBlueprint例" caption="Warm Up関数でのノード参照の接続例です。対象ノードの参照を Convert to Kawaii Physics 経由でSetterへ渡す構成を示しています。" />

## 型別・Wildcardの属性アクセス {#details-property-access}

Blueprintの `Kawaii Physics` カテゴリに、以下のSet / Getペアが用意されています。`PropertyName` には表示名ではなくソースコード上の `FName` を渡し、`ExecResult` を必ず確認してください。

| 値の型 | API名の共通部分 |
|---|---|
| `bool` / `int32` / `float` | `NodeBoolProperty` / `NodeIntProperty` / `NodeFloatProperty` |
| `FVector` / `FRotator` / `FTransform` | `NodeVectorProperty` / `NodeRotatorProperty` / `NodeTransformProperty` |
| `FName` / `FGameplayTag` | `NodeNameProperty` / `NodeGameplayTagProperty` |
| ピンに接続した型 | `NodeWildcardProperty` |

アクセス対象は、`FAnimNode_KawaiiPhysics` が持つプロパティのうち、プリセットの属性分類で許可された項目に限られます。`Transient` / `EditorOnly` プロパティや対象外項目は除外され、型別APIでは対応する型、Wildcard版ではプロパティとピンが同一の型であることが必要です。また、変更した属性に応じてボーン・共有コリジョン・Simple World Collisionの再初期化が自動的に予約されます。

Wildcard版はBlueprint専用の `CustomThunk` 実装です。C++ヘッダー上の `int32` 仮引数はBlueprint向けのダミー定義であるため、C++コードから任意の型を渡す目的で直接呼び出すことはできません。C++向けの文字列・低レベルヘルパーは `UFUNCTION` を持たず、Blueprint公開APIとは分離されています。

## プリセットと機能別制御 {#details-feature-control}

### プリセットのランタイム適用 {#preset-runtime-preset}

Blueprint公開の `UKawaiiPhysicsLibrary::ApplyPresetDataAsset(ExecResult, KawaiiPhysics, Preset, Options)` は、ノード参照・[UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets)・適用オプションを受け取り、`ExecResult` でアクセス結果を返します。安全のため `ExternalForces` と `CustomExternalForces` はコピー対象から除外されます（外力まで一括置換するEditor操作とは適用範囲が異なります）。

適用後は `ModifyBones` とShared Collisionの再初期化が予約されます。期間終了で自動的に元へ戻る一時効果ではなく、ノード設定の上書き適用です。一時的な変更には[Settings Multiplier](/docs/features/settings-multipliers)を使用し、スレッド・評価文脈の条件は後述の[呼び出しタイミング](#details-thread-contract)を確認してください。

### 機能別の代表API

| 用途 | 代表API / 参照先 |
|---|---|
| Simple World Collisionの切替 | `SetUseSimpleWorldCollision`、`SetSimpleWorldCollisionSource`、`SetSimpleWorldCollisionSharedTag`、`SetSimpleWorldCollisionGatherInterval` → [Simple World Collision](/docs/features/simple-world-collision) |
| コリジョンの左右生成 | `SetMirrorDataTableForLimits`（設定 `Mirror Data Table for Collision` に対応）、`SetSkipMirroredBoneWithExistingCollision` |
| Procedural Wind | `SetProceduralWindParameters` / `OnComponent`、`ApplyProceduralWindPreset` / `OnComponent` → [Procedural Wind](/docs/features/procedural-wind) |
| 一時効果 | `StartPhysicsSettingsMultiplier` / `OnComponent`、`AddTransientExternalForce` / `OnComponent`、対応するStop API → [一時効果・風](/docs/api/transient-effects) |
| Shared Publisher | `SetSharedPublisherEnabled`、`SetSimpleWorldCollisionSettingsOnSharedPublisher`、風の `OnSharedPublisher` API → [ランタイム制御](/docs/api/transient-effects#publisher-runtime-control) |

`GenerateTransientHandle` と `PushPhysicsSettingsMultiplier` 系はC++専用で、Blueprintノードとしては公開されていません。一時効果の寿命・ブレンド・ハンドル管理の詳細は[一時効果・風](/docs/api/transient-effects)を参照してください。

## 呼び出しタイミング {#details-thread-contract}

`BlueprintThreadSafe` は別スレッドとの同期を自動で行う印ではありません。ノード属性アクセスは参照先へ即時実行されるため、AnimGraphの適切なThreadSafe文脈、または対象が評価中でないGameThreadから呼び出してください。ノード収集をAnimGraphから行う場合は呼び出し元自身のAnimInstance / Componentに限定し、他のオブジェクトを対象とする場合は、そのオブジェクトがアニメーション評価中でないタイミングでGameThreadから扱ってください。

また、個々のAPIには固有の制約があります。診断APIはGameThread専用で、風パラメータの更新は `PendingRequest` 経由で適用されます。Shared Publisherの共有風タイムラインや外力の内部状態を属性APIで直接書き換えるのではなく、対応する専用APIを使用してください。

## 関連ページ

- [v1.22の新機能一覧](/docs/preview)
- [物理設定ガイド](/docs/features/physics-setup)

## 関連するUE公式ドキュメント {#ue-docs}

- [Animation Blueprintのノード](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-blueprint-nodes-in-unreal-engine) — AnimGraphのノード追加・接続・Details編集を確認できます。 (UE 5.7)
  [UE 5.8版（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-nodes-in-unreal-engine)も参照できます。日本語ページの表示版は5.7です。

<span id="artist-preparation" hidden />
<span id="details-artist-preparation-notes" hidden />
<span id="details-artist-operation-notes" hidden />
<span id="artist-results" hidden />
<span id="details-artist-results-notes" hidden />
<span id="technical-reference" hidden />
<span id="details-technical-reference" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-preparation": "/docs/api/runtime-properties#details-target-selection", "details-artist-preparation-notes": "/docs/api/runtime-properties#details-target-selection", "details-artist-operation-notes": "/docs/api/runtime-properties#artist-operation", "artist-results": "/docs/api/runtime-properties#details-property-access", "details-artist-results-notes": "/docs/api/runtime-properties#details-property-access", "technical-reference": "/docs/api/runtime-properties#details-thread-contract", "details-technical-reference": "/docs/api/runtime-properties#details-thread-contract"}} to="/docs/api/runtime-properties#details-target-selection" label="関連する仕様・操作へ" />
