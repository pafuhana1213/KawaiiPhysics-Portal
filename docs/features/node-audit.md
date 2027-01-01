---
title: "Kawaii Node Audit"
---

import LegacyReference from '@site/src/components/LegacyReference';

import DocFigure from '@site/src/components/DocFigure';

# Kawaii Node Audit

:::tip バージョン情報
v1.22.0で追加
:::

## 概要 {#when-to-use}

基準となる髪設定のプリセットを更新したあと、複数の衣装アセットへ漏れなく反映できているか確認したい場面があります。各Animation Blueprint（AnimBP）を個別に開いて値を見比べる作業では、対象ノードを探す手間がかかるうえ、衣装ごとの意図的な個別調整と単なる更新漏れを見分ける必要があります。

**Kawaii Node Audit**（ノード監査）は、対象ノードと基準プリセットの差分を一覧で確認できるエディタ機能です。アセットを書き換えないDry Runで対象ノードを抽出し、値の差異を比較したうえで、個別に残すべき調整とプリセットに揃えるべき設定を判断できます。

<DocFigure src="/img/generated/artist-runtime-preset-diff-ja.svg" alt="プリセット基準と対象ノードのDamping、Stiffnessを棒で比較し、Dampingだけが異なる例" caption="差分を確認する概念例です。基準とノードのDampingだけが異なり、Stiffnessは一致しています。数値は説明用であり、実プロジェクトの検査結果や実際のUI画面ではありません。" />

## 監査の実行 {#artist-operation}

1. 基準となるプリセットData Assetの詳細パネルを開きます。
2. `Apply to Project (Dry Run)` ボタンを押して監査を実行します。
3. 一覧に表示されたAnimBP名と対象ノードを確認します。
4. 差分を調べたい行の `View Diff` ボタンを押します。
5. プリセットと値が異なっているプロパティを確認します。

![プリセットDataAsset KPP_Hair_Softを開いた画面。ターゲットカテゴリにFind Target NodesとApply to Project (Dry Run)のボタン、Target TagsにKawaiiPhysics.Hair.Softがある](/img/editor/preset-asset-editor-ja.webp)

*公式サンプルの `Presets/KPP_Hair_Soft` です。`TargetTags` に一致するノードが監査の対象になります。*

![Dry Runの結果画面。1 nodes, 1 differと表示され、ABP_05_06_Preset_HairSoftの行のMatchesが1、DiffPropertiesがPhysicsSettingsで、右端にView Diffボタンがある](/img/editor/node-audit-dry-run-ja.webp)

*展示5.6のノードのDampingだけを変更してDry Runを実行した画面です。差分のあるプロパティ名と件数が一覧表示され、右端の `View Diff` から具体的な値の比較画面を開けます。*

Dry Runから開く `Kawaii Node Audit` では、対象ノードと差分を確認できます。対象ノードの場所だけを知りたい場合は `Find Target Nodes` も使えますが、こちらは差分列・差分フィルタ・適用操作を表示しません。

監査対象はプリセットの `TargetTags` で決まり、空の場合は対象なしとなります。タグの一致条件は [プリセット](/docs/features/settings-presets#details-find-targets) を参照してください。

## 表示フィルタと適用・出力範囲 {#audit-ui}

`Refresh` は同じプリセットのDry Runを再実行し、`Export...` は結果をJSON / CSV形式で保存します。`Show Differing Only` は画面上の表示だけを差分ありの行に絞り込みます。

表示フィルタや行選択は、適用や出力の対象を絞り込みません。`Apply to Project...` はプリセットの `TargetTags` に一致するプロジェクト内の全ノードへ適用され、`Export...` は表示フィルタ適用前の全監査エントリを出力します。

実適用では確認ダイアログの表示後にアセットが変更されます。`Check out files` でチェックアウトに失敗したアセットはスキップされます。

### 監査画面の操作 {#details-audit-ui}

`Kawaii Node Audit` タブは常設のWindowメニューには表示されず、プリセットのDry Runまたは対象検索（`Find Target Nodes`）から開きます。Dry Runの結果一覧では、プリセットと一致している行の `Matches` 列に `✓`、不一致の行には差分のあるプロパティ数が表示されます。各アセット行から該当のAnimBPを直接開けるほか、`View Diff` ボタンから対象プリセットとの詳細な値比較へ進めます。なお、差分フィルタ・`Check out files`・実適用はDry Runから開いた画面でのみ利用できます。

## KawaiiPhysicsAudit Commandlet {#technical-reference}

[KawaiiPhysicsAudit Commandlet](/docs/api/node-audit) に、監査データ・JSON / CSVの出力範囲・Commandletの引数と終了コード・Editor APIをまとめています。Commandletは読み取り専用の監査を行い、必要に応じてJSONを書き出します。プリセットの実適用とは分けて運用してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [コマンドライン引数](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/command-line-arguments-in-unreal-engine) — 実行ファイルにフラグや値を渡す構文を確認できます。監査専用の引数は [KawaiiPhysicsAudit Commandlet](/docs/api/node-audit#commandlet) を参照してください（UE 5.8）。

<span id="artist-preparation" hidden />
<span id="artist-results" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-preparation": "/docs/features/node-audit#artist-operation", "artist-results": "/docs/features/node-audit#details-audit-ui"}} to="/docs/features/node-audit#artist-operation" label="関連する仕様・操作へ" />
