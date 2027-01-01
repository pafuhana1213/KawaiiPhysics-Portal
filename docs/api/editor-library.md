---
title: "UKawaiiPhysicsEditorLibrary"
description: "Animation BlueprintのKawaiiPhysicsノードをBlueprint / Pythonから収集・配置・編集・プリセット一括適用するエディタ向けライブラリのリファレンス。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# UKawaiiPhysicsEditorLibrary

<FeatureLead since="v1.22.0+" audience="エディタ / 自動化リファレンス">
Animation Blueprint（AnimBP）のグラフノードを Blueprint や Python から収集・配置・編集・一括プリセット適用するためのエディタ向けライブラリです。実行中のノード操作は <Link to="/docs/api/runtime-properties">UKawaiiPhysicsLibrary</Link>、エディタ UI からの適用・監査は <Link to="/docs/features/settings-presets">UKawaiiPhysicsPresetDataAsset</Link> と <Link to="/docs/features/node-audit">Kawaii Node Audit</Link> をご覧ください。
</FeatureLead>

## やりたいこと別早見表 {#when-to-use}

衣装ごとにノードを配置し、対象ボーンやプリセットを設定する作業を Blueprint や Python から繰り返し実行できます。

| やりたいこと | 主な API | 詳細 |
|---|---|---|
| AnimBP アセットや既存ノードハンドルを収集する | `FindAnimBlueprintAssets*` / `CollectKawaiiPhysicsGraphNodes` | [収集とノードハンドル](#details-handles) |
| 新規ノード・Shared Publisher を検証して配置・コンパイルする | `ValidatePlacementRequests` / `AddKawaiiPhysicsNodes` / `CompileAnimBlueprintWithMessages` | [ノード配置と接続](#details-authoring) |
| 入力ポーズ設定・整列・AnimNode Function バインドを行う | `SetAnimGraphInput*` / `LayoutKawaiiPhysicsAnimGraph` / `BindGraphNodeAnimNodeFunction` | [入力ポーズ・レイアウト・関数バインド](#details-graph-tools) |
| プロパティ文字列・JSON 外力・プリセット差分/一括適用を操作する | `SetGraphNodePropertyFromString` / `*ExternalForces*Json` / `ApplyPresetToProject` | [属性・外力・プリセット](#details-properties-and-presets) |

---

## 収集とノードハンドル {#details-handles}

| API | 概要 |
|---|---|
| `CollectKawaiiPhysicsGraphNodes(AnimBlueprint, FilterTags, bFilterExactMatch = false)` | `FKawaiiPhysicsGraphNodeHandle` の配列を返す（`FilterTags` が空なら全ノード対象）。使用前に `IsGraphNodeHandleValid` で有効性を確認 |
| `CollectKawaiiPhysicsSharedPublisherGraphNodes` | Shared Publisher ノード専用の収集関数（通常ノードとは別ハンドル型） |
| `FindAnimBlueprintAssets(ContentPaths)` | 対象のアセットパス一覧を返す（`ContentPaths` が空の場合は `/Game` 配下を検索） |
| `FindAnimBlueprintAssetsReferencingTags` | タグで候補 AnimBP アセットを事前に絞り込む |

:::note C++ 専用ヘルパーとの区別
`FindGraphNodeByGuid` や `FAssetData` を返す関数は C++ 専用です。Blueprint / Python からは上記の公開関数を使用してください。
:::

---

## ノード配置と接続 {#details-authoring}

### 基本ワークフロー

1. `FKawaiiPhysicsNodePlacementRequest` に `RootBone`、除外ボーン、追加 `RootBone`、タグ、必要に応じてプリセットを指定します（プリセット未指定時はデフォルト値、タグ未指定時はプリセット側のタグを使用）。
2. `ValidatePlacementRequests` でエラーや警告を確認します（`Warning:` 開始は警告、空配列で問題なし）。
3. `AddKawaiiPhysicsNodes` でノードを追加します（`MatchKey` デフォルトは `None`、既存照合は `Tag` / `RootBone` / `TagAndRootBone`）。
4. 入力ポーズと配置を確認し、`CompileAnimBlueprintWithMessages` でコンパイルします。

<details>
<summary>デフォルト接続挙動・Shared Publisher の違い・コンパイル戻り値</summary>

- **通常ノードのデフォルト**: `bAutoPosition = true`、**`bAutoConnect = false`**。自動接続を有効にすると Result ノード直前へ直列接続し、両方が有効なリクエストがあれば Result 上流のチェーンを横一列に整列します（既存グラフ構造によっては意図どおりに接続できない場合があります）。
- **Shared Publisher のデフォルト**: `AddKawaiiPhysicsSharedPublisherNode` はデフォルトで `bReuseExisting = true`、`bAutoConnect = true` となっており、同一タグの既存 Publisher を再利用できます。通常ノードとデフォルト値が異なる点に注意してください。
- **`CompileAnimBlueprintWithMessages` の戻り値**: `0` = エラーなし、正の整数 = エラー件数、`-1` = AnimBP が `null`。`OutMessages` には `Error` / `Warning` / `Note` 種別付きメッセージが返ります。

</details>

---

## 入力ポーズ・レイアウト・関数バインド {#details-graph-tools}

| API | 操作と戻り値の要点 |
|---|---|
| `SetAnimGraphInputAnimation` | Result から上流をたどり、既存 SequencePlayer の差し替え、または未接続入力への追加・接続（必要に応じて空間変換ノードを挿入） |
| `SetAnimGraphInputPose` | `InPose` 入力の追加（既存 SequencePlayer を置換、接続済み Input Pose は維持）。戻り値は新規作成数（`0` / `1`）、失敗時は `-1` と `OutError` |
| `IsAnimGraphInputPoseConnected` | Input Pose の接続状態の読み取り確認（グラフ変更なし） |
| `LayoutKawaiiPhysicsAnimGraph` | Result 上流の先頭にある接続済みポーズチェーンの整列（チェーン外ノードは移動なし） |
| `BindGraphNodeAnimNodeFunction` | AnimNode Function の作成・バインド（`None` 指定時はバインド解除のみで関数グラフを保持）。戻り値は新規作成数（`0` / `1`）、失敗時は `-1` |

これらの API は自動コンパイルを行いません。また、`GetAnimGraphComments` でグラフ上のコメント取得、`FindBonesByPattern` で参照ボーン名の正規表現検索が可能です。

---

## 属性・外力・プリセット {#details-properties-and-presets}

| 用途 | 主な API と契約 |
|---|---|
| 汎用プロパティ読み書き | `SetGraphNodePropertyFromString` / `GetGraphNodePropertyAsString`（UE プロパティ文字列形式、内部プロパティ名を使用）。Blueprint の Wildcard 版ペアは `EKawaiiPhysicsEditorAccessResult` を使用 |
| 専用 Setter | `SetGraphNodeRootBoneName` / `SetGraphNodeTag`（Shared Publisher・プリセット向けにも文字列ベースの Setter / Getter を提供） |
| 外力配列の JSON 入出力 | `GetGraphNodeExternalForcesAsJson`（`_structType` と編集可能フィールドを出力、空スロットは `null`） / `SetGraphNodeExternalForcesFromJson`（**配列全体を置換**。省略フィールドはデフォルト値、失敗時は `-1` と `OutError` を返しノード未変更） |
| 単体ノードのプリセット操作 | `ApplyPresetToGraphNode`、`GetGraphNodePresetDiffProperties` / `GetGraphNodePresetDiffValues`、`ExportGraphNodeToPreset`（既存プリセットへの書き出し専用、新規アセット作成は行わない） |
| プリセットのタグ設定 | `SetPresetTargetTags`（未登録タグは警告してスキップ。非空入力がすべて無効なら変更せず `false`。対象タグが空のプリセットを一括適用しても対象なし） |
| プロジェクト一括適用 | `ApplyPresetToProject(Preset, bDryRun, bCheckOutFiles, OutReport)`（`bDryRun = true` では変更せず監査レポートのみ収集し戻り値 `0`。**自動保存は行わない**） |

対象条件の詳細は [UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets) と [Kawaii Node Audit](/docs/features/node-audit) を参照してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [Pythonを使用したエディタのスクリプティング](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/scripting-the-unreal-editor-using-python) — Python のエディタでの実行方法と、ゲーム実行時には使えない範囲を確認できます（UE 5.8）。

<span id="artist-preparation" hidden />
<span id="details-artist-preparation-notes" hidden />
<span id="artist-operation" hidden />
<span id="details-artist-operation-notes" hidden />
<span id="artist-results" hidden />
<span id="details-artist-results-notes" hidden />
<span id="technical-reference" hidden />
<span id="details-technical-reference" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-preparation": "/docs/api/editor-library#details-handles", "details-artist-preparation-notes": "/docs/api/editor-library#details-handles", "artist-operation": "/docs/api/editor-library#details-authoring", "details-artist-operation-notes": "/docs/api/editor-library#details-authoring", "artist-results": "/docs/api/editor-library#details-properties-and-presets", "details-artist-results-notes": "/docs/api/editor-library#details-properties-and-presets", "technical-reference": "/docs/api/editor-library#details-handles", "details-technical-reference": "/docs/api/editor-library#details-handles"}} to="/docs/api/editor-library#details-handles" label="関連する仕様・操作へ" />
