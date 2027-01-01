---
sidebar_position: 5
title: "Data Assets"
description: "コリジョン（Limits）やボーン拘束（Bone Constraint）をData Assetとして切り出し、複数キャラクターやAnimBPで再利用・一括管理するガイド。"
---

# Data Assets

<FeatureLead since="v1.14+（v1.22でTapered Capsule対応）" audience="アーティスト・TA向け" sample="03_Collision（展示 3.6）/ 05_Presets（展示 5.2）">
コリジョン設定やボーン拘束ペアを Data Asset として切り出し、同じ体型の別衣装・別キャラクター間でそのまま共有・一括管理できます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '同じ体型の別衣装や別キャラクターを作るたび、体のコリジョン設定を毎回組み直している',
      solution: 'KawaiiPhysicsLimitsDataAsset に保存して参照するだけで、複数の AnimBP で同じコリジョンを共有できます',
    },
    {
      problem: '体型の調整が入ったとき、全キャラクターの AnimBP を1つずつ開いてコリジョンを直すのが大変',
      solution: '共有 Data Asset を1か所修正するだけで、参照しているすべてのキャラクターへ一括反映されます',
    },
    {
      problem: 'スカートなどのボーン拘束ペアをノードごとに手入力すると管理が煩雑になる',
      solution: 'BoneConstraintsDataAsset と正規表現の一括生成（ApplyRegex）で、拘束ペアをアセット単位で再利用できます',
    },
  ]}
/>

## どれを使うか（アセットの役割分担）

KawaiiPhysics では、保存したい内容によって使う Data Asset が分かれています。

| 保存したい設定 | 使うアセット / ガイド |
|---|---|
| 体のコリジョン（球・カプセル・テーパードカプセル・箱・平面） | **`KawaiiPhysicsLimitsDataAsset`**（このページ） |
| 布・スカートなどのボーン間拘束ペア | **`KawaiiPhysicsBoneConstraintsDataAsset`**（[下のセクション](#boneconstraintsdataasset)） |
| Damping / Stiffness / 重力などノード全体の揺れ設定 | [UKawaiiPhysicsPresetDataAsset（設定プリセット）](/docs/features/settings-presets)（v1.22+） |
| Procedural Wind などの風・外力設定 | [外力プリセット](/docs/features/external-force-presets) / [Wind Preset](/docs/features/procedural-wind#wind-presets) |

---

## KawaiiPhysicsLimitsDataAsset（コリジョン共有）

球・カプセル・テーパードカプセル（v1.22+）・ボックス・平面のコリジョン設定と、編集用の Skeleton を保存します。Damping や Stiffness などの物理パラメータは含みません。

### 作成と適用手順

1. **作成する**（2通りの方法があります）：
   - **新規作成**：Content Browser で右クリック → **Miscellaneous > Data Asset** → **`KawaiiPhysicsLimitsDataAsset`** を作成します。
   - **既存ノードから書き出す（v1.16+）**：AnimGraph で設定済みの KawaiiPhysics ノードを選び、Details の **Export Limits DataAsset**（日本語 UI：**コリジョンをエクスポート**）を押します。
2. Data Asset を開き、`Skeleton` と各 Limits（Spherical / Capsule / Tapered Capsule / Box / Planar）を編集します（v1.16+ では階層ピッカーからボーンを選択できます）。
3. 適用したい KawaiiPhysics ノードの **コリジョン DataAsset**（英語 UI：`Collision Data Asset` / プロパティ名：`LimitsDataAsset`）にアセットを割り当てます。

![KawaiiPhysicsLimitsDataAssetを開いた画面。Skeletonの下にSpherical Limits、Capsule Limits、Tapered Capsule Limits、Box Limits、Planar Limitsの配列が並んでいる](/img/editor/limits-data-asset-editor-ja.webp)

*公式サンプル展示 3.6（`DA_03_06_SharedLimits`）。Tapered Capsule Limits は v1.22.0 で追加されました。*

![Detailsの検索欄にDataAssetと入力した状態。コリジョンカテゴリのコリジョンDataAssetにDA_03_06_SharedLimitsが設定されている](/img/editor/limits-data-asset-details-ja.webp)

*公式サンプル展示 3.6 の Details。揺れ方が異なる複数の AnimBP から同じ `DA_03_06_SharedLimits` を参照できます。*

<details>
<summary>階層ピッカー・ノードからのエクスポート画面と C++ プロパティ</summary>

![Bone Hierarchy Picker](/img/features/bone-hierarchy-picker.png)

*v1.16.0 以降では、ボーン階層ピッカーから対象ボーンを選べます。*

![Export Limits DataAsset](/img/features/export-limits-dataasset.png)

*AnimNode 上で調整した Limits 設定をそのまま Data Asset へエクスポートできます。*

```cpp
UPROPERTY()
UKawaiiPhysicsLimitsDataAsset* LimitsDataAsset;
```

</details>

---

## BoneConstraintsDataAsset（ボーン拘束の共有） {#boneconstraintsdataasset}

<VersionBadge>v1.14+（v1.19で正式化）</VersionBadge>

[Bone Constraint（ボーン間拘束）](/docs/features/bone-constraint) の設定専用の Data Asset です。スカートやマントなどの拘束ペアを複数の AnimNode・AnimBP で共有したい場合に推奨されます（[C++ ヘッダを見る](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/KawaiiPhysicsBoneConstraintsDataAsset.h)）。

![KawaiiPhysicsBoneConstraintsDataAssetを開いた画面。Kawaii Physics Helperカテゴリに ApplyRegex ボタン、その下にBone Constraints Data（64個の配列要素）、正規表現パターンリスト、プレビュー用Skeletonが並んでいる](/img/editor/bone-constraints-data-asset-ja.webp)

*公式サンプル展示 5.2（`DA_05_02_SkirtConstraints`）。スカートの拘束ペア 64 組を 1 つのアセットで管理しています。*

### 正規表現による一括生成（ApplyRegex）

`RegexPatternList` にボーン名のパターンを指定し、**`ApplyRegex`** ボタンを押すと、一致するボーンペアの拘束設定をまとめて生成できます。

```text
// 例: skirt_01_* と skirt_02_* 間の拘束を一括生成
RegexPatternBone1 = "skirt_01_.*"
RegexPatternBone2 = "skirt_02_.*"
```

![BoneConstraintsDataAssetのApply RegexとBone Constraints Data](/img/features/dataasset-regex.png)

*正規表現パターンからボーン拘束ペアを一括生成する設定例です。*

![Export BoneConstraint](/img/features/export-boneconstraint.png)

*AnimNode で組んだ Bone Constraint 設定を Data Asset へエクスポートすることもできます。*

<details>
<summary>プロパティ・構造体リファレンス（BoneConstraintsDataAsset / FModifyBoneConstraintData）</summary>

```cpp
UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Limits|Bone Constraint")
TObjectPtr<UKawaiiPhysicsBoneConstraintsDataAsset> BoneConstraintsDataAsset;
```

**BoneConstraintsDataAsset のパラメータ**

| パラメータ | 型 | 説明 |
|---|---|---|
| `BoneConstraintsData` | `TArray<FModifyBoneConstraintData>` | ボーン拘束データの配列 |
| `RegexPatternList` | `TArray<FRegexPatternBoneSet>` | 正規表現パターンリスト（エディタのみ） |
| `PreviewSkeleton` | `TSoftObjectPtr<USkeleton>` | エディタ用プレビュースケルトン |

**FModifyBoneConstraintData 構造体**

| パラメータ | 型 | 説明 |
|---|---|---|
| `BoneReference1` | `FBoneReference` | 最初のボーンへの参照 |
| `BoneReference2` | `FBoneReference` | 2 番目のボーンへの参照 |
| `bOverrideCompliance` | `bool` | Compliance Type を上書きするか |
| `ComplianceType` | `EXPBDComplianceType` | 上書きする Compliance Type（デフォルト：`Leather`） |
| `bExcludeFromSubdivision` | `bool` | BoneConstraint Subdivision の対象から除外するか（構造用・対角線拘束の除外用途。デフォルト：`false`、v1.21+） |

</details>

---

## 運用・フォルダ構成のベストプラクティス

Data Asset 化することで **再利用性・一括修正・バージョン管理（差分追跡）** のメリットが得られます。運用時は以下のルールで分けると管理しやすくなります。

1. **ベース体型ごとに分ける**：`Male_Standard`、`Female_Standard` など。
2. **部位ごとに分割する**：`Hair`、`Skirt`、`Cape` など用途単位に分ける。
3. **命名規則を揃える**：`DA_KP_[体型]_[部位]` のように統一する。

```text
Content/
└── KawaiiPhysics/
    └── DataAssets/
        ├── DA_KP_Female_Hair
        ├── DA_KP_Female_Skirt
        └── DA_KP_Male_Cape
```
