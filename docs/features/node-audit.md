---
title: "Kawaii Node Audit"
description: "プロジェクト内のAnimBPを横断して基準プリセットとの差分を一覧監査し、更新漏れを防ぐエディタ機能とCommandletのガイド。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# Kawaii Node Audit

<FeatureLead id="when-to-use" since="v1.22+" audience="アーティスト・TA・CI担当者向け" sample="05_Presets（展示 5.6）">
基準プリセットとプロジェクト内の全対象ノードを一括比較（Dry Run）し、どの衣装・AnimBPに差分があるかを一覧で確認できます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '基準の髪プリセットを更新したあと、多数の衣装 AnimBP を1つずつ開いて反映漏れを調べるのが大変',
      solution: 'Apply to Project (Dry Run) でアセットを書き換えずに全対象ノードの差分を一覧抽出できます',
    },
    {
      problem: '衣装ごとの意図的な個別調整なのか、単なる更新漏れなのかを一括適用前に判断したい',
      solution: '一覧から View Diff で個別の差分を確認し、残す調整と揃える設定を見極めてから適用できます',
    },
    {
      problem: '定期的な設定チェックや CI での監査を自動化したい',
      solution: '読み取り専用の KawaiiPhysicsAudit Commandlet で JSON レポートを自動出力できます',
    },
  ]}
/>

<DocFigure
  src="/img/generated/artist-runtime-preset-diff-ja.svg"
  alt="プリセット基準と対象ノードのDamping、Stiffnessを棒で比較し、Dampingだけが異なる例"
  caption="概念例：基準プリセットとノードの値を横断比較し、Damping のみズレているノードを洗い出します。"
  maxWidth={420}
/>

## 5ステップで監査を実行する（Dry Run） {#artist-operation}

1. 基準となるプリセット Data Asset の Details パネルを開きます。
2. `Target Tags` に対象タグが設定されていることを確認し、**`Apply to Project (Dry Run)`** を押します。
3. 開いた `Kawaii Node Audit` タブで、一覧表示された AnimBP 名と差分件数を確認します。
4. 差分を調べたい行の **`View Diff`** ボタンを押します。
5. プリセットと異なるプロパティの値を確認し、揃えるか個別維持するかを判断します。

![プリセットDataAsset KPP_Hair_Softを開いた画面。ターゲットカテゴリにFind Target NodesとApply to Project (Dry Run)のボタン、Target TagsにKawaiiPhysics.Hair.Softがある](/img/editor/preset-asset-editor-ja.webp)

*公式サンプル `Presets/KPP_Hair_Soft`。`Target Tags` に一致するノードが監査対象になります（空の場合は対象なし）。*

![Dry Runの結果画面。1 nodes, 1 differと表示され、ABP_05_06_Preset_HairSoftの行のMatchesが1、DiffPropertiesがPhysicsSettingsで、右端にView Diffボタンがある](/img/editor/node-audit-dry-run-ja.webp)

*展示 5.6 のノードで Damping だけを変更して Dry Run を実行した画面。右端の `View Diff` から詳細な値比較を開けます。*

- **場所だけ探したい場合**：`Find Target Nodes` でも一覧を開けますが、差分列・差分フィルタ・一括適用操作は表示されません。
- **タグの一致条件**：[プリセットのタグ検索と Dry Run](/docs/features/settings-presets#details-find-targets) を参照してください。

---

## 表示フィルタ・適用・エクスポートの範囲 {#audit-ui}

:::warning 表示フィルタや行選択は適用・出力範囲を絞り込みません
- **`Show Differing Only`** は画面上の表示だけを差分ありの行に絞り込むフィルタです。
- **`Apply to Project...`** は、表示フィルタや行選択に関係なく、プリセットの `Target Tags` に一致するプロジェクト内の**全対象ノード**へ適用されます（確認ダイアログ後にアセットを変更）。`Check out files` でチェックアウトに失敗したアセットはスキップされます。
- **`Export...`** も表示フィルタ適用前の**全監査エントリ**を JSON / CSV 形式で出力します。
:::

`Refresh` を押すと、同じプリセットで Dry Run を再実行します。

### 監査画面の見方と操作 {#details-audit-ui}

<details>
<summary>タブの開き方・列の意味（Matches 列など）の詳細</summary>

- `Kawaii Node Audit` タブは常設の Window メニューにはなく、プリセットの **`Apply to Project (Dry Run)`** または **`Find Target Nodes`** から開きます。
- Dry Run 結果の **`Matches`** 列には、プリセットと完全一致する行は **`✓`**、不一致の行には**差分のあるプロパティ数**が表示されます。
- 各アセット行から該当の AnimBP を直接開けるほか、`View Diff` から [Check Preset Diff](/docs/features/settings-presets#preset-diff) 画面へ進めます。
- 差分フィルタ・`Check out files`・実適用は **Dry Run から開いた画面でのみ**利用できます。

</details>

---

## CI・バッチ監査：KawaiiPhysicsAudit Commandlet {#technical-reference}

コマンドラインからプロジェクト全体を読み取り専用で監査し、必要に応じて JSON を書き出せる Commandlet を提供しています（プリセットの実適用とは分けて運用してください）。

監査データ構造・JSON / CSV の出力範囲・Commandlet の引数と終了コード・Editor API の詳細は [KawaiiPhysicsAudit Commandlet リファレンス](/docs/api/node-audit) を参照してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [コマンドライン引数](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/command-line-arguments-in-unreal-engine) — 実行ファイルへフラグや値を渡す構文を確認できます。監査専用の引数は [KawaiiPhysicsAudit Commandlet](/docs/api/node-audit#commandlet) を参照してください（UE 5.8）。

<span id="artist-preparation" hidden />
<span id="artist-results" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-preparation": "/docs/features/node-audit#artist-operation", "artist-results": "/docs/features/node-audit#details-audit-ui"}} to="/docs/features/node-audit#artist-operation" label="関連する仕様・操作へ" />
