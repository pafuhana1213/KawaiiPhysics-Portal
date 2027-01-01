---
title: "UKawaiiPhysicsPresetDataAsset"
description: "調整済みの揺れ設定を別ノードへ移し、差分を確認するアーティスト向けガイド。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# UKawaiiPhysicsPresetDataAsset

<FeatureLead id="同じ揺れ設定を転記し確認する手間を減らす" since="v1.22+" audience="アーティスト・TA向け" sample="05_Presets（展示 5.6）">
調整済みの KawaiiPhysics ノード設定をプリセットアセットとして保存し、別部位・別キャラクターへ再利用したり、Check Preset Diff で差分だけを選んで反映したりできます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'ある髪パーツで仕上げた Damping や Stiffness を別キャラへ手作業で転記すると、設定漏れやミスが起きやすい',
      solution: 'Export Preset でアセット化し、Apply Preset でワンクリック適用できます',
    },
    {
      problem: '設定をコピーすると、適用先の Root Bone や除外ボーンまで上書きされてしまいそう',
      solution: 'Details の Apply Preset は適用先の Root Bone・Exclude Bones・既存タグをそのまま保持します',
    },
    {
      problem: '基準プリセットを更新したあと、部位ごとの意図的な調整を残しつつ更新漏れだけ揃えたい',
      solution: 'Check Preset Diff で Node Value と Preset Value を見比べ、必要な項目だけチェックして反映できます',
    },
  ]}
/>

## 5ステップで保存・適用する（Export / Apply Preset） {#保存適用比較}

プリセットの操作は、KawaiiPhysics ノードの Details 上部にある **Kawaii Physics ツール** から行います。

![KawaiiPhysicsノードのDetails上部。カテゴリフィルタの下のKawaii Physicsツールに、コリジョンをエクスポート、Export BoneConstraints、Export Preset、Apply Preset、Check Preset Diffのボタンが並んでいる](/img/editor/details-tools-ja.webp)

*Details 上部の「Kawaii Physics ツール」。保存・適用・差分比較をここから実行します。*

1. 基準にしたい KawaiiPhysics ノードを選びます。
2. Details の **`Export Preset`** を押してプリセットアセットを保存します。
3. 適用先の KawaiiPhysics ノードを選びます。
4. **`Apply Preset`** を押して保存したアセットを選びます。
5. Animation Blueprint をコンパイルします。

:::note Skeleton が異なる場合
適用元と適用先で Skeleton が異なる場合は警告が表示されますが、適用処理自体はそのまま継続されます。
:::

---

## 適用時に保持される個別設定 {#適用前共通にする値と個別の値}

Details パネルからの通常適用（`Apply Preset`）では、揺れ設定を反映しても、適用先ノードの **`Root Bone`**・**`Exclude Bones`**・**`Additional Root Bones`** はそのまま保持されます。左右の髪に同じプリセットを当てても、動かすボーン設定は壊れません。

<DocFigure
  src="/img/generated/artist-presets-sharing-ja.svg"
  alt="Damping 0.10とStiffness 0.20を共通適用し、左右のRoot Bone hair_Lとhair_Rを保持する模式図"
  caption="模式図：Damping や Stiffness を共通適用しても、Details の Apply Preset では適用先の Root Bone（hair_L / hair_R）が保持されます。"
  maxWidth={420}
/>

### ボーン割り当てとタグの扱い {#details-ボーン割り当てとタグ}

- **既存タグの保持**：適用先ノードにすでに有効な `KawaiiPhysicsTag` がある場合は保持されます。タグが未設定のノードでは、プリセット側の有効なタグを引き継ぐ場合があります。
- **API からの上書き**：スクリプトや C++ から明示的にボーン割り当てやタグも上書きしたい場合は、`FKawaiiPhysicsPresetApplyOptions` の `bApplyBoneAssignment` / `bApplyTag`（いずれもデフォルト `false`）を有効にします。なお、`Check Preset Diff` の比較はデフォルトオプションを前提に行われます。詳しくは [UKawaiiPhysicsEditorLibrary](/docs/api/editor-library) を参照してください。

### 実行時に切り替える値（RuntimeOnly） {#runtime-only}

演出やゲームプレイで動的に変える実行時の状態は、揺れの調整値ではないため **`RuntimeOnly`** としてプリセット対象から除外されます。現在は **[TimeScale](/docs/parameters/physics#timescale)** が該当します。

- `Export Preset` でコピーされず、`Apply Preset` でも適用されません（適用オプションを変えても同じ）。
- `Check Preset Diff` の比較対象にならず、プリセットアセットの Details にも表示されません。
- ノードプロパティ API（`SetNodeFloatProperty` など）や [KawaiiPhysicsToolset](/docs/api/mcp) のグラフノード設定操作（`describe_graph_node_settings` / `diff_graph_node_settings` / `apply_graph_node_settings`）からは読み書きできます。

---

## 差分を比較して選んで反映する（Check Preset Diff） {#preset-diff}

プリセットと違う値があっても、「部位ごとの意図的な調整」なのか「プリセット更新後の反映漏れ」なのかは自動判定できません。**`Check Preset Diff`** は `Node Value` と `Preset Value` を並べて一覧表示し、そろえたい行だけ選んで反映できる画面です。

![Kawaii Preset Diffウィンドウ。ABP_05_06_Preset_HairSoftのノードをKPP_Hair_Softと比べて1 properties differと表示され、Physics Settingsの行のNode ValueがDamping=0.35、Preset ValueがDamping=0.10になっている。下にApply Selected、Apply Preset to Node、Update Preset from Nodeのボタンがある](/img/editor/preset-diff-ja.webp)

*公式サンプル展示 5.6：Damping だけ `0.35` に変えたノードと `KPP_Hair_Soft`（`0.10`）の比較画面。差分は `Physics Settings` の 1 行として表示されます。*

### 差分反映の手順

1. 比較したい KawaiiPhysics ノードを選びます。
2. Details の **`Check Preset Diff`** を開きます。
3. ウィンドウ上部の選択欄で比較対象のプリセットを選びます。
4. プリセットに揃えたい行（例：`Physics Settings`）にチェックを入れます。
5. **`Apply Selected`** を押します（チェックしなかった行はノード側の値が保持されます）。

:::note 構造体プロパティの単位
`Damping` や `Stiffness` などは **`Physics Settings` の 1 行**にまとまっています。この行を適用すると構造体メンバー全体がプリセット値になるため、メンバーの一部だけ残したい場合は適用後に Details で微調整してください。
:::

### 差分比較の詳細と操作 {#details-preset-diff}

`Check Preset Diff` を開くと、そのノードのタグを対象とするプリセットが自動検索されます（見つからない場合は `No preset targets this node's tag.` と通知され、選択欄から任意に選べます）。

| ボタン | 反映の方向と範囲 |
|---|---|
| **`Apply Selected`** | チェックした行だけをプリセット → ノードへ適用 |
| **`Apply Preset to Node`** | 選択中のプリセット全体をプリセット → ノードへ適用 |
| **`Update Preset from Node`** | ノードの値をプリセットへ逆反映（チェック項目があればそれのみ、未選択なら全差分） |

<details>
<summary>ウィンドウの詳しい仕様（上書き保護・検索・クリップボードコピー）</summary>

| プロパティ例 | Node Value | Preset Value | 判定 |
|---|---|---|---|
| Damping | 0.35 | 0.10 | 異なる |
| Stiffness | 0.05 | 0.20 | 異なる |
| Radius | 3.0 | 3.0 | 一致 |

*（上記は比較イメージの説明例です）*

- **プリセット更新時の確認**：`Update Preset from Node` は上書き件数の確認ダイアログ後にプリセットアセットを変更し、未保存状態になります。他ノードへ行き渡らせるには各ノードで再適用・再確認してください。
- **古い差分による意図しない上書き防止**：`Apply Selected` / `Apply Preset to Node` 実行時、一覧表示時点から関連値が変化していた場合は適用を中断して一覧を更新します。更新後を確認して再実行してください。
- **検索・表示ツール**：検索欄でカテゴリ・表示名・内部プロパティ名による絞り込みが可能。Property 列ツールチップで内部名を確認できます。`Show All Properties` で一致項目も表示、`Copy` でタブ区切りコピー、`Refresh` で最新状態を再取得します。

</details>

---

## タグ検索と Dry Run {#details-find-targets}

プリセットアセットの **`Target Tags`** にタグを設定しておくと、プロジェクト全体の対象ノード検索や一括監査に使えます（空の場合は対象なし扱い。`Target Tags Exact Match` のデフォルトは `false`）。

- **`Find Target Nodes`**：タグに一致するノードの一覧を確認します。
- **`Apply to Project (Dry Run)`**：アセットを変更せずに、対象ノードと差分を事前プレビューします。

プロジェクト横断での監査手順は [Kawaii Node Audit](/docs/features/node-audit) を参照してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [Data Assets（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — Data Asset の仕組みとアセットインスタンスの作成方法を確認できます（UE 5.8; English）。

<span id="details-再利用する設定の範囲" hidden />
<span id="details-見るところ" hidden />
<span id="つまずいたとき" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"details-再利用する設定の範囲": "/docs/features/settings-presets#details-ボーン割り当てとタグ", "details-見るところ": "/docs/features/settings-presets#保存適用比較", "つまずいたとき": "/docs/features/settings-presets#details-find-targets"}} to="/docs/features/settings-presets#details-ボーン割り当てとタグ" label="関連する仕様・操作へ" />
