---
title: "UKawaiiPhysicsLibrary — ノード属性とプリセット"
description: "v1.22.0で追加されたノード本体プロパティのランタイム読み書きAPI、プリセット適用API、およびスレッド呼び出し契約のリファレンス。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# UKawaiiPhysicsLibrary — ノード属性とプリセット

<FeatureLead since="v1.22.0+" audience="Blueprint / C++ リファレンス">
実行中の KawaiiPhysics ノード本体の属性読み書き、プリセットのランタイム適用、および各機能向け制御 API の仕様リファレンスです。アセット保存用の編集は <Link to="/docs/api/editor-library">UKawaiiPhysicsEditorLibrary</Link>、自動復元したい一時演出は <Link to="/docs/api/transient-effects">一時効果・風 API</Link> をご覧ください。
</FeatureLead>

## やりたいこと別早見表 {#when-to-use}

ゲームイベントで髪の重力方向を変えて終了時に戻すなど、ノードタグで部位を選び、型に合う Set / Get 関数で値を扱えます。

| やりたいこと | 使う API | 参照 |
|---|---|---|
| コンポーネント / AnimInstance からノード参照を収集する | `CollectKawaiiPhysicsNodesFromComponent` / `FromAnimInstance` | [対象ノードの取得](#details-target-selection) |
| ノードの任意プロパティを型別・Wildcard で読み書きする | `SetNode*Property` / `GetNode*Property` | [型別・Wildcard の属性アクセス](#details-property-access) |
| プリセット Data Asset をランタイムで上書き適用する | `ApplyPresetDataAsset` | [プリセットのランタイム適用](#preset-runtime-preset) |
| Simple World Collision・左右ミラー・風・一時効果を制御する | 各機能向け専用 API | [機能別の代表 API](#details-feature-control) |
| スレッド安全性・呼び出しタイミングを確認する | `BlueprintThreadSafe` / GameThread 制約 | [呼び出しタイミング](#details-thread-contract) |

---

## Gravity の変更例 {#artist-operation}

1. `CollectKawaiiPhysicsNodesFromComponent` へ対象メッシュと `FilterTags` を渡し、ノード参照を取得します。
2. 各参照の `GetNodeVectorProperty` へ `PropertyName = Gravity` を渡し、元の値を保持します。
3. `SetNodeVectorProperty` へ新しい `FVector` を渡し、`ExecResult` で成否を確認します。
4. イベント終了時に、保持した元の値を同じ Setter へ渡して戻します。

:::tip 自動復元が必要な演出には一時効果 API を使用
通常の属性変更は自動では復元されません。一定期間だけ適用して終了時に自動で元へ戻したい場合は、[Settings Multiplier](/docs/features/settings-multipliers) などの [一時効果 API](/docs/api/transient-effects) を使用してください。
:::

---

## v1.21 との違い {#details-changes}

Alpha の変更・取得、外力の追加・削除、外力属性の型別 / Wildcard アクセス、C++ のノード収集は v1.21 にも用意されています。v1.22.0 での主な追加は、**ノード本体の属性アクセス**や新機能向けの API です（ボーン細分化や固定サブステップ自体も既存機能です）。

| 旧名（非推奨・引き続き動作） | v1.22.0 以降で推奨する名前 |
|---|---|
| `SetAlphaToComponent` | `SetAlphaOnComponent` |
| `GetAlphaFromComponent` | `GetAlphaOnComponent` |
| `AddExternalForcesToComponent` | `AddExternalForcesOnComponent` |
| `RemoveExternalForcesFromComponent` | `RemoveExternalForcesOnComponent` |
| `AddExternalForce` | `AddExternalForceWithExecResult`（`Valid` / `NotValid` 分岐付き） |

これらのリネームは API 名称の統一によるものであり、物理挙動自体は従来と同じです。

---

## 対象ノードの取得 {#details-target-selection}

| API | 概要 |
|---|---|
| `ConvertToKawaiiPhysics` | `FAnimNodeReference` を `FKawaiiPhysicsReference` へ変換 |
| `CollectKawaiiPhysicsNodesFromAnimInstance` | AnimInstance から参照配列 `Nodes` と収集成否を返す（Blueprint 公開） |
| `CollectKawaiiPhysicsNodesFromComponent` | 本体の AnimInstance に加え、Linked AnimInstance と PostProcess も対象に収集（Blueprint 公開） |
| `SetAlphaOnComponent` / `GetAlphaOnComponent` | Set は一致全件へ適用、Get は最初に一致したノード 1 件の値を返す |

`FilterTags` は各ノードの `KawaiiPhysicsTag` で絞り込む条件です。空の場合は全件が対象となり、`bFilterExactMatch` のデフォルトは `false` です。

<DocFigure src="/img/features/animnode-functions.png" alt="Warm Up関数で左右のノード参照をConvert to Kawaii Physicsへ渡し、Set Need Warm UpにつなぐBlueprint例" caption="Warm Up 関数でのノード参照の接続例です。対象ノードの参照を Convert to Kawaii Physics 経由で Setter へ渡す構成を示しています。" />

---

## 型別・Wildcard の属性アクセス {#details-property-access}

Blueprint の `Kawaii Physics` カテゴリに、以下の Set / Get ペアが用意されています。`PropertyName` には表示名ではなくソースコード上の `FName` を渡し、`ExecResult` を必ず確認してください。

| 値の型 | API 名の共通部分（`Set...` / `Get...`） |
|---|---|
| `bool` / `int32` / `float` | `NodeBoolProperty` / `NodeIntProperty` / `NodeFloatProperty` |
| `FVector` / `FRotator` / `FTransform` | `NodeVectorProperty` / `NodeRotatorProperty` / `NodeTransformProperty` |
| `FName` / `FGameplayTag` | `NodeNameProperty` / `NodeGameplayTagProperty` |
| ピンに接続した型 | `NodeWildcardProperty` |

<details>
<summary>対象プロパティの制約・自動再初期化・Wildcard 版の実装契約</summary>

- **アクセス可能な項目**: `FAnimNode_KawaiiPhysics` が持つプロパティのうち、プリセットの属性分類で許可された項目に限られます。`Transient` / `EditorOnly` プロパティや対象外項目は除外され、型別 API では対応する型、Wildcard 版ではプロパティとピンが同一の型であることが必要です。
- **自動再初期化**: 変更した属性に応じてボーン・共有コリジョン・Simple World Collision の再初期化が自動的に予約されます。
- **Wildcard 版の C++ 契約**: Wildcard 版は Blueprint 専用の `CustomThunk` 実装です。C++ ヘッダー上の `int32` 仮引数は Blueprint 向けのダミー定義であるため、C++ コードから任意の型を渡す目的で直接呼び出すことはできません。C++ 向けの文字列・低レベルヘルパーは `UFUNCTION` を持たず、Blueprint 公開 API とは分離されています。

</details>

---

## プリセットと機能別制御 {#details-feature-control}

### プリセットのランタイム適用 {#preset-runtime-preset}

`UKawaiiPhysicsLibrary::ApplyPresetDataAsset(ExecResult, KawaiiPhysics, Preset, Options)` は、ノード参照・[UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets)・適用オプションを受け取り、`ExecResult` でアクセス結果を返します。

- 安全のため `ExternalForces` と `CustomExternalForces` はコピー対象から除外されます（外力まで一括置換する Editor 操作とは適用範囲が異なります）。
- 適用後は `ModifyBones` と Shared Collision の再初期化が予約されます。
- 期間終了で自動的に元へ戻る一時効果ではなく、ノード設定の上書き適用です。一時的な変更には [Settings Multiplier](/docs/features/settings-multipliers) を使用し、スレッド・評価文脈の条件は [呼び出しタイミング](#details-thread-contract) を確認してください。

### 機能別の代表 API

| 用途 | 代表 API / 参照先 |
|---|---|
| Simple World Collision の切替 | `SetUseSimpleWorldCollision`、`SetSimpleWorldCollisionSource`、`SetSimpleWorldCollisionSharedTag`、`SetSimpleWorldCollisionGatherInterval` → [Simple World Collision](/docs/features/simple-world-collision) |
| コリジョンの左右生成 | `SetMirrorDataTableForLimits`（設定 `Mirror Data Table for Collision` に対応）、`SetSkipMirroredBoneWithExistingCollision` |
| Procedural Wind | `SetProceduralWindParameters` / `OnComponent`、`ApplyProceduralWindPreset` / `OnComponent` → [Procedural Wind](/docs/features/procedural-wind) |
| 一時効果 | `StartPhysicsSettingsMultiplier` / `OnComponent`、`AddTransientExternalForce` / `OnComponent`、対応する Stop API → [一時効果・風](/docs/api/transient-effects) |
| Shared Publisher | `SetSharedPublisherEnabled`、`SetSimpleWorldCollisionSettingsOnSharedPublisher`、風の `OnSharedPublisher` API → [ランタイム制御](/docs/api/transient-effects#publisher-runtime-control) |

`GenerateTransientHandle` と `PushPhysicsSettingsMultiplier` 系は C++ 専用で、Blueprint ノードとしては公開されていません。一時効果の寿命・ブレンド・ハンドル管理の詳細は [一時効果・風](/docs/api/transient-effects) を参照してください。

---

## 呼び出しタイミング {#details-thread-contract}

:::warning スレッド契約
`BlueprintThreadSafe` は別スレッドとの同期を自動で行う印ではありません。ノード属性アクセスは参照先へ即時実行されるため、AnimGraph の適切な ThreadSafe 文脈、または対象が評価中でない GameThread から呼び出してください。
:::

- **AnimGraph 内からの収集**: 呼び出し元自身の AnimInstance / Component に限定してください。
- **別オブジェクトの操作**: 対象オブジェクトがアニメーション評価中でないタイミングで GameThread から扱ってください。
- **専用 API の使い分け**: 診断 API は GameThread 専用、風パラメータ更新は `PendingRequest` 経由で適用されます。Shared Publisher の共有風タイムラインや外力の内部状態を属性 API で直接書き換えず、対応する専用 API を使用してください。

## 関連ページ

- [v1.22 の新機能一覧](/docs/preview)
- [物理設定ガイド](/docs/features/physics-setup)

## 関連するUE公式ドキュメント {#ue-docs}

- [Animation Blueprintのノード](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-blueprint-nodes-in-unreal-engine) — AnimGraph のノード追加・接続・Details 編集を確認できます（UE 5.7）。[UE 5.8版（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-nodes-in-unreal-engine)も参照できます。

<span id="artist-preparation" hidden />
<span id="details-artist-preparation-notes" hidden />
<span id="details-artist-operation-notes" hidden />
<span id="artist-results" hidden />
<span id="details-artist-results-notes" hidden />
<span id="technical-reference" hidden />
<span id="details-technical-reference" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-preparation": "/docs/api/runtime-properties#details-target-selection", "details-artist-preparation-notes": "/docs/api/runtime-properties#details-target-selection", "details-artist-operation-notes": "/docs/api/runtime-properties#artist-operation", "artist-results": "/docs/api/runtime-properties#details-property-access", "details-artist-results-notes": "/docs/api/runtime-properties#details-property-access", "technical-reference": "/docs/api/runtime-properties#details-thread-contract", "details-technical-reference": "/docs/api/runtime-properties#details-thread-contract"}} to="/docs/api/runtime-properties#details-target-selection" label="関連する仕様・操作へ" />
