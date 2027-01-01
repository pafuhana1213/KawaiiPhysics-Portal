---
title: "KawaiiPhysicsAudit Commandlet"
description: "CIやバッチ処理からAnimBPのKawaiiPhysicsノード設定を自動監査するCommandletとEditor APIのリファレンス。"
---

# KawaiiPhysicsAudit Commandlet

<FeatureLead since="v1.22.0+" audience="CI / 自動化リファレンス">
UI を介さない自動監査（CI・バッチ処理など）を Commandlet または Editor API から実行するための仕様リファレンスです。エディタ画面での確認手順は <Link to="/docs/features/node-audit">Kawaii Node Audit</Link> をご覧ください。
</FeatureLead>

## やりたいこと別早見表

| やりたいこと | 使う手段 | 詳細 |
|---|---|---|
| CI / バッチからコマンドラインでプリセット差分を検証する | `UnrealEditor-Cmd.exe -run=KawaiiPhysicsAudit` | [Commandlet 引数・終了コード](#commandlet) |
| Blueprint / Python スクリプトから読み取り専用で監査する | `AuditKawaiiPhysicsNodes` | [Editor API](#editor-api) |
| JSON / CSV 出力と `FKawaiiPhysicsNodeAuditEntry` の項目を確認する | `Summary` / `Entries` / `DiffValues` | [監査エントリ](#details-audit-fields) |

---

## 監査エントリ {#details-audit-fields}

`FKawaiiPhysicsNodeAuditEntry` は、アセットに保存された**設定値**を記録します（FPS・処理負荷や実行時の衝突判定結果を計測した値ではありません）。

| カテゴリ | 主な記録項目 |
|---|---|
| 識別情報 | Animation Blueprint パス、グラフ名、`NodeGuid`、`RootBone`、タグ |
| プリセット照合 | `MatchedPresetPath`（複数一致時は先頭 1 件）、`MatchedPresetCount`（全一致件数）、`bMatchesPreset`、`DiffProperties`、`DiffValues` |
| 機能設定スナップショット | ボーン細分化数、World / Shared / Simple World Collision 設定、Wind、外力数、`WarmUpFrames` |

<details>
<summary>複数プリセット一致・DiffValues・UI 版との集計差異・CSV 出力</summary>

- **複数一致時の確認**: `MatchedPresetCount >= 2` の場合は、プリセット間の `TargetTags` の重複を確認してください。
- **`DiffValues`**: 差分値のペアはデフォルトでは空です。API の `bIncludeDiffValues = true` または Commandlet の `-IncludeDiffValues` 指定時のみ出力されます。
- **JSON 出力と `TotalAnimBlueprints` の意味の違い**: UI / Commandlet ともに `Summary` と `Entries` を含みますが、`TotalAnimBlueprints` は **UI 版では現在一覧に含まれるユニークな AnimBP 数**、**Commandlet 版では指定 Content パス配下で走査した全 AnimBP 数**を表します。
- **CSV 出力（UI）**: `AnimBlueprint,Graph,Tag,RootBone,Matches,DiffCount,DiffProperties` の項目からなる簡易一覧です。

</details>

---

## KawaiiPhysicsAudit Commandlet {#commandlet}

監査はプリセットの適用を行わず、読み取り専用で実行されます。`-Output` を指定すると JSON ファイルへ書き出し、省略すると個別結果をログ出力します。

```text
UnrealEditor-Cmd.exe "C:\Projects\Example\Example.uproject" -run=KawaiiPhysicsAudit -ContentPaths=/Game/Characters -Output="C:\Reports\KawaiiPhysicsAudit.json" -IncludeDiffValues -unattended
```

### コマンドライン引数

| 引数 | 挙動 |
|---|---|
| `-ContentPaths=/Game/Characters,/Game/Accessories` | カンマ区切りの Content パス配下を対象（省略・空時は `/Game`） |
| `-FilterTags=Tag.One,Tag.Two` | ノードタグによる絞り込み（省略・空時は全件対象） |
| `-Exact` または `-FilterExactMatch` | タグの完全一致照合（省略時は子タグを含む一致） |
| `-IncludeDiffValues` | 不一致エントリへの差分値（`DiffValues`）の出力追加 |
| `-Output=...` | JSON ファイルの出力先（省略時は個別結果をログ出力。CSV 切替引数なし） |

:::warning 未登録タグの扱いに注意
未登録の `FilterTags` は警告を出力してスキップされます。指定したタグがすべて未登録の場合は空フィルタ扱いとなり**全件監査**が実行されるため、ログと監査対象件数を確認してください。
:::

### 終了コードと JSON 構造

| 終了コード | 意味 |
|---|---|
| `0` | 監査成功（一致するプリセットとの差分なし） |
| `1` | 一致するプリセットがあるノードに差分あり |
| `2` | 監査失敗または JSON 書き込み失敗 |

:::note プリセット未一致ノードの扱い
プリセットに一致しないノードは「差分あり」に含まれません。終了コード `0` だけで全ノードにプリセットが適用済みとは限らないため、`Summary`（`TotalAnimBlueprints`・`TotalNodes`・`PresetDriftCount`）と `Entries` の一致件数もあわせて確認してください。
:::

---

## AuditKawaiiPhysicsNodes {#editor-api}

`AuditKawaiiPhysicsNodes(ContentPaths, FilterTags, bFilterExactMatch, OutEntries, bIncludeDiffValues = false)` は読み取り専用の監査処理を実行し、その成否を返します。特定プリセットの適用対象を確認したい場合は `ApplyPresetToProject` の Dry Run を使用してください（[UKawaiiPhysicsEditorLibrary](/docs/api/editor-library)）。

## 関連するUE公式ドキュメント {#ue-docs}

- [コマンドライン引数](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/command-line-arguments-in-unreal-engine) — 実行ファイルにフラグや値を渡す構文を確認できます（UE 5.8）。監査専用引数は本ページの表を参照してください。
