---
title: "UKawaiiPhysicsPresetDataAsset"
description: "調整済みの揺れ設定を別ノードへ移し、差分を確認するアーティスト向けガイド。"
---

import LegacyReference from '@site/src/components/LegacyReference';

import DocFigure from '@site/src/components/DocFigure';

# UKawaiiPhysicsPresetDataAsset

:::tip バージョン情報
v1.22.0で追加
:::

## 概要 {#同じ揺れ設定を転記し確認する手間を減らす}

ある髪パーツで調整したDampingやStiffnessを、別の部位やほかのキャラクターにも流用したいことがあります。値を手作業で一つずつ転記すると、変更した項目をそろえ忘れたり、部位ごとの個別調整まで上書きしてしまったりしがちです。

`UKawaiiPhysicsPresetDataAsset` にノード設定を保存しておくと、別ノードへまとめて適用できます。さらに Preset Diff を使えば、保存値と現在値を比較して、そろえたい項目だけを選んで反映できます。基準となる揺れ設定をベースにしながら、部位ごとに微調整したい場合に便利です。

## 保存対象と個別設定 {#適用前共通にする値と個別の値}

Detailsパネルからの通常適用（`Apply Preset`）では、揺れ設定を反映しても、適用先ノードの `Root Bone`、`Exclude Bones`、`Additional Root Bones` は保持されます。たとえば左右の髪に同じDampingを適用しても、動かすボーンの設定はそれぞれのまま維持できます。

<DocFigure src="/img/generated/artist-presets-sharing-ja.svg" alt="Damping 0.10とStiffness 0.20を共通適用し、左右のRoot Bone hair_Lとhair_Rを保持する模式図" caption="機能の模式図: 揺れ設定を共通化しても、DetailsのApply Presetでは適用先のRoot Boneを保持します。数値やボーン名は説明用であり、実UIとは異なります。" maxWidth={420} />

### ボーン割り当てとタグ {#details-ボーン割り当てとタグ}

Detailsパネルの `Apply Preset` では、上記のようにボーン割り当てが保持されるほか、適用先ノードにすでに有効な `KawaiiPhysicsTag` が設定されている場合はそれも保持されます。一方、タグが未設定のノードでは、プリセット側の有効なタグを引き継ぐ場合があります。

API経由で明示的に上書きしたい場合は、`FKawaiiPhysicsPresetApplyOptions` の `bApplyBoneAssignment` や `bApplyTag` を使用します（いずれもデフォルトは `false` です）。Preset Diff の比較はデフォルトオプションを前提に行われるため、APIで上書きオプションを有効にした場合とは挙動が異なります。スクリプトからの適用や属性編集については、[UKawaiiPhysicsEditorLibrary](/docs/api/editor-library)を参照してください。

### 実行時に切り替える値（RuntimeOnly） {#runtime-only}

演出やゲームプレイで切り替える実行時の状態は、揺れの調整値ではないため、プリセットに含めません。この分類を `RuntimeOnly` と呼び、現在は [TimeScale](/docs/parameters/physics#timescale) が該当します。

- Export Preset でコピーされず、Apply Preset でも適用されません。適用オプションを変えても同じです。
- Check Preset Diff の比較対象にもなりません。
- プリセットアセットの Details には表示されません。

ノードプロパティ API（`SetNodeFloatProperty` など）からは読み書きできます。[KawaiiPhysicsToolset](/docs/api/mcp) のグラフノード設定（`describe_graph_node_settings`、`diff_graph_node_settings`、`apply_graph_node_settings`）にも含まれます。

## Export Preset / Apply Preset {#保存適用比較}

![KawaiiPhysicsノードのDetails上部。カテゴリフィルタの下のKawaii Physicsツールに、コリジョンをエクスポート、Export BoneConstraints、Export Preset、Apply Preset、Check Preset Diffのボタンが並んでいる](/img/editor/details-tools-ja.webp)

*KawaiiPhysicsノードのDetails上部です。プリセットの操作は **Kawaii Physics ツール** のボタンから行います。*

1. 元のKawaii Physicsノードを選びます。
2. Detailsの `Export Preset` で設定を保存します。
3. 適用先のノードを選びます。
4. `Apply Preset` で保存したアセットを選びます。
5. Animation Blueprintをコンパイルします。

適用元と適用先でSkeletonが異なる場合は警告が表示されますが、適用処理自体はそのまま継続されます。

## Check Preset Diff {#preset-diff}

プリセットと違う値があっても、その差が間違いとは限りません。ある部位だけ硬くした値は意図した差かもしれず、プリセットを更新したあとに残った古い値は更新漏れかもしれません。Preset Diffは値の違いを一覧で示し、どちらにそろえるかを判断する材料になります。意図的な調整か更新漏れかを自動判定する機能ではありません。

`Node Value` と `Preset Value` を見比べて、必要な行だけを選びます。差分はプロパティ単位の行で表示されます。`Damping` や `Stiffness` は `Physics Settings` の1行にまとまっているので、この行を適用すると構造体のメンバーがすべてプリセットの値になります。

![Kawaii Preset Diffウィンドウ。ABP_05_06_Preset_HairSoftのノードをKPP_Hair_Softと比べて1 properties differと表示され、Physics Settingsの行のNode ValueがDamping=0.35、Preset ValueがDamping=0.10になっている。下にApply Selected、Apply Preset to Node、Update Preset from Nodeのボタンがある](/img/editor/preset-diff-ja.webp)

*公式サンプル展示5.6のノードで、Dampingだけを0.35に変えて `KPP_Hair_Soft`（Damping 0.10）と比べた画面です。差分は `Physics Settings` の1行として表示されます。*

1. 比較したいKawaii Physicsノードを選びます。
2. Detailsの `Check Preset Diff` を開きます。
3. 選択欄で比較するプリセットを選びます。
4. `Physics Settings` の行をチェックします。
5. `Apply Selected` を押します。

適用するとノードの `Physics Settings` がプリセットの値（Dampingは0.10）になり、選ばなかった行は保持されます。`Physics Settings` の中でDampingだけを残したい、またはDampingだけを変えたい場合は、適用後にDetailsで値を直します。

### 差分比較の詳細と操作 {#details-preset-diff}

Check Preset Diff を開くと、そのノードのタグを対象とするプリセットが自動で検索されます。該当するプリセットが見つからない場合は `No preset targets this node's tag.` と通知されます。比較対象のプリセットは、ウィンドウ内の選択欄から切り替えられます。

| プロパティ例 | Node Value | Preset Value | 判定 |
|--------------|------------|--------------|------|
| Damping | 0.35 | 0.10 | 異なる |
| Stiffness | 0.05 | 0.20 | 異なる |
| Radius | 3.0 | 3.0 | 一致 |

上記の表は説明用の例です。

| 操作 | 方向・範囲 |
|------|------------|
| Apply Selected | チェックしたプロパティのみをプリセットからノードへ適用 |
| Apply Preset to Node | 選択中のプリセット全体をプリセットからノードへ適用 |
| Update Preset from Node | ノードの値をプリセットへ反映（選択項目があればその項目のみ、未選択なら全差分） |

`Update Preset from Node` を実行すると、上書き件数の確認ダイアログが表示されたあと、プリセットアセットが変更されて未保存状態になります。ほかのノードへ変更を行き渡らせるには、各ノードでの再適用や再確認が必要です。

また、プリセットからノードへ反映する2つの操作（`Apply Selected` / `Apply Preset to Node`）では、一覧を表示した時点から関連する値が変更されていた場合、意図しない上書きを防ぐため差分一覧を更新して適用を中断します。更新後の差分を確認したうえで、再度実行してください。

検索欄ではカテゴリ・表示名・内部プロパティ名で一覧を絞り込めます。一覧には Category、Property、Node Value、Preset Value の各列が表示され、Property列のツールチップで内部プロパティ名を確認できます。`Show All Properties` を有効にすると値が一致している項目も表示されます。`Copy` は差分一覧をタブ区切りテキストとしてクリップボードへコピーし、`Refresh` は対象ノードの最新状態を取得し直して差分を再計算します。

## タグ検索とDry Run {#details-find-targets}

`Target Tags` には、検索・監査・プロジェクト一括適用の対象とするタグを指定します（空の場合は対象なしとして扱われます）。タグの完全一致を求める `Target Tags Exact Match` は、デフォルトで `false` です。`Find Target Nodes` で対象ノードを確認し、`Apply to Project (Dry Run)` で実際の変更前に差分をプレビューできます（Dry Run ではアセットは変更されません）。あわせて [Kawaii Node Audit](/docs/features/node-audit) も参照してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [Data Assets（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — データをアセットとして保存する仕組みと、既存クラスのData Assetインスタンスの作成を確認できます。 (UE 5.8; English)

<span id="details-再利用する設定の範囲" hidden />
<span id="details-見るところ" hidden />
<span id="つまずいたとき" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"details-再利用する設定の範囲": "/docs/features/settings-presets#details-ボーン割り当てとタグ", "details-見るところ": "/docs/features/settings-presets#保存適用比較", "つまずいたとき": "/docs/features/settings-presets#details-find-targets"}} to="/docs/features/settings-presets#details-ボーン割り当てとタグ" label="関連する仕様・操作へ" />
