---
title: "KawaiiPhysicsAudit Commandlet"
---

import DocFigure from '@site/src/components/DocFigure';

# KawaiiPhysicsAudit Commandlet

:::tip バージョン情報
v1.22.0で追加
:::

UIを介さない自動監査（CI・バッチ処理など）をCommandletまたはEditor APIから実行します。エディタ画面での確認手順は[Kawaii Node Audit](/docs/features/node-audit)を参照してください。取得・出力するデータの項目は以下で説明します。

## 監査エントリ {#details-audit-fields}

`FKawaiiPhysicsNodeAuditEntry` はAnimation Blueprint（AnimBP）パス、グラフ名、`NodeGuid`、`RootBone`、タグ、`MatchedPresetPath`、`bMatchesPreset`、`DiffProperties` を持ちます。さらにボーン細分化数、World / Shared / Simple World Collision設定、Wind、外力数、`WarmUpFrames` を記録します。これらはアセットの**設定値**であり、FPS・処理負荷や実行時に正しく衝突判定が機能するかを計測した結果ではありません。

複数のプリセットが一致した場合、`MatchedPresetPath` には先頭1件が、`MatchedPresetCount` には全一致件数が記録されます。一致件数が2以上の場合は、プリセット間の `TargetTags` の重複を確認してください。差分値のペアを格納する `DiffValues` はデフォルトでは空であり、APIの `bIncludeDiffValues = true` またはCommandletの `-IncludeDiffValues` を指定した場合のみ出力されます。

UIから出力するJSONには `Summary` と `Entries` が含まれます。なお、`TotalAnimBlueprints` はUI版では現在の一覧に含まれるユニークなAnimBP数、Commandlet版では指定したContentパス配下で走査した全AnimBP数を表すため、両者の数値は意味が異なります。CSV出力は `AnimBlueprint,Graph,Tag,RootBone,Matches,DiffCount,DiffProperties` の項目からなる簡易一覧です。

## KawaiiPhysicsAudit Commandlet {#commandlet}

UE Editorのコマンドライン実行例です。実際のUE実行ファイル・プロジェクト・出力先パスへ置き換えて実行してください。監査はプリセットの適用を行わず、読み取り専用で実行されます。`-Output` を指定した場合は結果をJSONファイルへ書き出し、省略した場合は個別結果をログへ出力します。

```text
UnrealEditor-Cmd.exe "C:\Projects\Example\Example.uproject" -run=KawaiiPhysicsAudit -ContentPaths=/Game/Characters -Output="C:\Reports\KawaiiPhysicsAudit.json" -IncludeDiffValues -unattended
```

| 引数 | 挙動 |
|---|---|
| `-ContentPaths=/Game/Characters,/Game/Accessories` | カンマ区切りのContentパス配下を対象（省略・空時は `/Game`） |
| `-FilterTags=Tag.One,Tag.Two` | ノードタグによる絞り込み（省略・空時は全件対象） |
| `-Exact` または `-FilterExactMatch` | タグの完全一致照合（省略時は子タグを含む一致） |
| `-IncludeDiffValues` | 不一致エントリへの差分値の出力追加 |
| `-Output=...` | JSONファイルの出力先（省略時は個別結果をログ出力。CSV切替引数はなし） |

未登録の `FilterTags` は警告を出力してスキップされます。指定したタグがすべて未登録の場合は空フィルタ扱いとなり全件監査が実行されるため、ログと実際の監査対象件数を確認してください。

| 終了コード | 意味 |
|---|---|
| `0` | 監査成功（一致するプリセットとの差分なし） |
| `1` | 一致するプリセットがあるノードに差分あり |
| `2` | 監査失敗またはJSON書き込み失敗 |

プリセットに一致しないノードは「差分あり」の件数には含まれません。終了コード `0` だけで全ノードにプリセットが適用済みとは限らないため、`Entries` と一致件数もあわせて確認してください。出力JSONは、集計情報（`TotalAnimBlueprints`・`TotalNodes`・`PresetDriftCount`）をまとめた `Summary` と、監査エントリの配列である `Entries` で構成されます。

## AuditKawaiiPhysicsNodes {#editor-api}

`AuditKawaiiPhysicsNodes(ContentPaths, FilterTags, bFilterExactMatch, OutEntries, bIncludeDiffValues = false)` は読み取り専用の監査処理を実行し、その成否を返します。特定プリセットの適用対象を確認したい場合は `ApplyPresetToProject` のDry Runを使用してください。詳細は[UKawaiiPhysicsEditorLibrary](/docs/api/editor-library)を参照してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [コマンドライン引数](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/command-line-arguments-in-unreal-engine) — 実行ファイルにフラグや値を渡す構文を確認できます。監査専用の引数については本ページの表を参照してください。 (UE 5.8)
