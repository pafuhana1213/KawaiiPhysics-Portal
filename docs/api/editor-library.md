---
title: "UKawaiiPhysicsEditorLibrary"
---

import LegacyReference from '@site/src/components/LegacyReference';

import DocFigure from '@site/src/components/DocFigure';

# UKawaiiPhysicsEditorLibrary

:::tip バージョン情報
v1.22.0で追加
:::

## 概要 {#when-to-use}

衣装ごとにノードを配置し、対象ボーンやプリセットを設定する作業をBlueprintやPythonから繰り返し実行できます。`UKawaiiPhysicsEditorLibrary` は、Animation Blueprint（AnimBP）のグラフノードを収集・配置・編集するためのエディタ向けライブラリです。

実行中のノード操作は[UKawaiiPhysicsLibrary](/docs/api/runtime-properties)を、エディタ画面からの設定適用・比較は[UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets)と[Kawaii Node Audit](/docs/features/node-audit)を参照してください。

## 収集とノードハンドル {#details-handles}

`CollectKawaiiPhysicsGraphNodes(AnimBlueprint, FilterTags, bFilterExactMatch = false)` は `FKawaiiPhysicsGraphNodeHandle` の配列を返します。`FilterTags` が空の場合はすべてのノードが対象になります。取得したハンドルを使用する前に `IsGraphNodeHandleValid` で有効性を確認してください。なお、Shared Publisherノードには専用の `CollectKawaiiPhysicsSharedPublisherGraphNodes` と別のハンドル型を使用します。

`FindAnimBlueprintAssets(ContentPaths)` は対象のアセットパス一覧を返します（`ContentPaths` が空の場合は `/Game` 配下を検索）。`FindAnimBlueprintAssetsReferencingTags` を使うと、タグで候補アセットを事前に絞り込めます。取得したアセットパスはアセットのロードやノード確認に利用できます。なお、`FindGraphNodeByGuid` や `FAssetData` を返す関数はC++専用のため、Blueprint公開関数と区別して使用してください。

## ノード配置と接続 {#details-authoring}

1. `FKawaiiPhysicsNodePlacementRequest` に `RootBone`、除外ボーン、追加の `RootBone`、タグ、および必要に応じてプリセットを指定します。プリセット未指定時はノードのデフォルト値が、タグ未指定時はプリセット側のタグが使用されます。
2. `ValidatePlacementRequests` を呼び出してエラーや警告を確認します。`Warning:` で始まる項目は警告を示し、戻り値が空配列であれば問題ありません。
3. `AddKawaiiPhysicsNodes` でノードを追加します。`MatchKey` のデフォルトは `None` で、既存ノードと照合する場合は `Tag` / `RootBone` / `TagAndRootBone` から選択できます。
4. 入力ポーズと配置を確認したうえで、`CompileAnimBlueprintWithMessages` でコンパイルします。戻り値はエラーなしが `0`、エラーがある場合はその件数（正の整数）、AnimBPが `null` の場合は `-1` です。`OutMessages` には `Error` / `Warning` / `Note` の種別付きでメッセージが返されます。

配置リクエストのデフォルト設定は `bAutoPosition = true`、**`bAutoConnect = false`** です。自動接続を有効にすると、Resultノードの直前へ直列に接続します。両方が有効なリクエストが含まれる場合は、Resultノード上流のチェーンを横一列に整列します。ただし、既存のグラフ構造によっては意図どおりに接続できない場合があります。

`AddKawaiiPhysicsSharedPublisherNode` はデフォルトで `bReuseExisting = true`、`bAutoConnect = true` となっており、同じタグの既存Publisherを再利用できます。通常ノード配置のデフォルト値とは異なる点に注意してください。

## 入力ポーズ・レイアウト・関数バインド {#details-graph-tools}

| API | 操作と戻り値の要点 |
|---|---|
| `SetAnimGraphInputAnimation` | Resultから上流をたどり、既存SequencePlayerの差し替え、または未接続入力への追加・接続（必要に応じて空間変換ノードを挿入） |
| `SetAnimGraphInputPose` | `InPose` 入力の追加（既存SequencePlayerを置換、接続済みInput Poseは維持）。戻り値は新規作成数（`0` または `1`）、失敗時は `-1` と `OutError` |
| `IsAnimGraphInputPoseConnected` | 上記Input Poseの接続状態の読み取り確認（グラフ変更なし） |
| `LayoutKawaiiPhysicsAnimGraph` | Result上流の先頭にある接続済みポーズチェーンの整列（チェーン外ノードは移動なし） |
| `BindGraphNodeAnimNodeFunction` | AnimNode Functionの作成・バインド（`None` 指定時はバインド解除のみで関数グラフを保持）。戻り値は新規作成数（`0` または `1`）、失敗時は `-1` |

これらのAPIは自動コンパイルを行いません。また、`GetAnimGraphComments` でグラフ上のコメントを取得でき、`FindBonesByPattern` で参照ボーン名を正規表現で検索できます。

## 属性・外力・プリセット {#details-properties-and-presets}

- `SetGraphNodePropertyFromString` / `GetGraphNodePropertyAsString` はUEのプロパティ文字列形式を扱います。表示名ではなく内部プロパティ名を渡し、成否を確認してください。BlueprintのWildcard版ペアでは `EKawaiiPhysicsEditorAccessResult` を使用します。
- `SetGraphNodeRootBoneName` / `SetGraphNodeTag` は専用のSetterです。Shared Publisherやプリセット向けにも、それぞれ文字列ベースのSetter / Getterが用意されています。
- `GetGraphNodeExternalForcesAsJson` は `_structType` と編集可能フィールドを持つ配列を返し、空スロットは `null` で出力します。`SetGraphNodeExternalForcesFromJson` は**配列全体を置換**します。省略したフィールドにはデフォルト値が適用され、失敗時は `-1` と `OutError` を返してノードを変更しません。
- `ApplyPresetToGraphNode`、`GetGraphNodePresetDiffProperties` / `GetGraphNodePresetDiffValues`、`ExportGraphNodeToPreset` で設定の適用・差分比較・既存プリセットへの書き出しができます。なお、`ExportGraphNodeToPreset` は既存プリセットへの書き出し専用であり、新規アセットを作成する関数ではありません。
- `SetPresetTargetTags` は未登録のタグを警告してスキップします。空でない入力がすべて無効な場合は変更を行わず `false` を返します。また、対象タグが空のプリセットをプロジェクトへ一括適用しても適用対象はありません。

`ApplyPresetToProject(Preset, bDryRun, bCheckOutFiles, OutReport)` はプロジェクト内の一致ノードへプリセットを一括適用します。`bDryRun = true` の場合は変更を行わずに監査レポートのみを収集し、適用数の戻り値は `0` になります。一括適用APIは自動保存を行いません。対象条件の詳細は[UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets)と[Kawaii Node Audit](/docs/features/node-audit)を参照してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [Pythonを使用したエディタのスクリプティング](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/scripting-the-unreal-editor-using-python) — Pythonのエディタでの実行方法と、ゲーム実行時には使えない範囲を確認できます。 (UE 5.8)

<span id="artist-preparation" hidden />
<span id="details-artist-preparation-notes" hidden />
<span id="artist-operation" hidden />
<span id="details-artist-operation-notes" hidden />
<span id="artist-results" hidden />
<span id="details-artist-results-notes" hidden />
<span id="technical-reference" hidden />
<span id="details-technical-reference" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-preparation": "/docs/api/editor-library#details-handles", "details-artist-preparation-notes": "/docs/api/editor-library#details-handles", "artist-operation": "/docs/api/editor-library#details-authoring", "details-artist-operation-notes": "/docs/api/editor-library#details-authoring", "artist-results": "/docs/api/editor-library#details-properties-and-presets", "details-artist-results-notes": "/docs/api/editor-library#details-properties-and-presets", "technical-reference": "/docs/api/editor-library#details-handles", "details-technical-reference": "/docs/api/editor-library#details-handles"}} to="/docs/api/editor-library#details-handles" label="関連する仕様・操作へ" />
