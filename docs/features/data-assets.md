---
sidebar_position: 5
title: "Data Assets"
---

# Data Assets

パラメータを再利用可能なData Assetとして管理する方法を説明します。

## 概要

**KawaiiPhysicsLimitsDataAsset** は、球・カプセル・テーパードカプセル・ボックス・平面のコリジョン設定と、編集に使うSkeletonを保存します。Damping、Stiffness、Gravityなどの一般的なノード設定は含みません。

Bone Constraintには [専用のBoneConstraintsDataAsset](#boneconstraintsdataasset) を使います。ノード設定の再利用には、v1.22.0で追加された [設定プリセット](/docs/features/settings-presets) を使います。風などの外力設定には [外力プリセット](/docs/features/external-force-presets) を参照してください。

## Data Assetの作成

1. Content Browserで右クリックします。
2. **Miscellaneous > Data Asset** を選択します。
3. **KawaiiPhysicsLimitsDataAsset** を選択します。
4. 名前を付けて保存します。

## パラメータの設定

LimitsDataAssetには以下のコリジョン設定を保存できます。

- Spherical Limits
- Capsule Limits
- Tapered Capsule Limits（v1.22.0で追加）
- Box Limits
- Planar Limits

![KawaiiPhysicsLimitsDataAssetを開いた画面。Skeletonの下にSpherical Limits、Capsule Limits、Tapered Capsule Limits、Box Limits、Planar Limitsの配列が並んでいる](/img/editor/limits-data-asset-editor-ja.webp)

*公式サンプル展示3.6の `DA_03_06_SharedLimits` です。Tapered Capsule Limitsはv1.22.0で追加されました。*

## 使用方法

1. KawaiiPhysicsノードの **コリジョンDataAsset**（英語UIでは `Collision Data Asset`、プロパティ名は `LimitsDataAsset`）にData Assetを設定します。
2. Data Assetのパラメータが自動的に読み込まれます。

![Detailsの検索欄にDataAssetと入力した状態。コリジョンカテゴリのコリジョンDataAssetにDA_03_06_SharedLimitsが設定されている](/img/editor/limits-data-asset-details-ja.webp)

*公式サンプル展示3.6のDetailsです。揺れ方の設定が違う2つのAnimation Blueprint（AnimBP）が、同じ `DA_03_06_SharedLimits` を参照しています。*

![Bone Hierarchy Picker](/img/features/bone-hierarchy-picker.png)

*v1.16.0以降では、階層ピッカーからボーンを選択できます。*

![Export Limits DataAsset](/img/features/export-limits-dataasset.png)

*v1.16.0以降では、AnimNodeのLimits設定をData Assetへエクスポートできます。*

```cpp
UPROPERTY()
UKawaiiPhysicsLimitsDataAsset* LimitsDataAsset;
```

## BoneConstraintの設定

Bone Constraintの設定は `LimitsDataAsset` ではなく、専用の `BoneConstraintsDataAsset` に保存します。機能自体の使い方は [Bone Constraint（ボーン間拘束）](/docs/features/bone-constraint) を参照してください。

### BoneConstraintsDataAsset

:::tip バージョン情報
v1.14.0で追加、v1.19.0で正式化
:::

Bone Constraint設定専用のData Assetです。複数のAnimNodeやAnimation Blueprintで同じ拘束設定を共有したい場合に推奨されます。

[ソースを見る](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/KawaiiPhysicsBoneConstraintsDataAsset.h)

![Export BoneConstraint](/img/features/export-boneconstraint.png)

*AnimNodeからBone Constraint設定をエクスポートするメニューです。*

```cpp
UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Limits|Bone Constraint")
TObjectPtr<UKawaiiPhysicsBoneConstraintsDataAsset> BoneConstraintsDataAsset;
```

#### BoneConstraintsDataAssetのパラメータ

| パラメータ | 型 | 説明 |
|-----------|-----|------|
| BoneConstraintsData | TArray\<FModifyBoneConstraintData\> | ボーン拘束データの配列 |
| RegexPatternList | TArray\<FRegexPatternBoneSet\> | 正規表現パターンリスト（エディタのみ） |
| PreviewSkeleton | TSoftObjectPtr\<USkeleton\> | エディタ用プレビュースケルトン |

#### FModifyBoneConstraintData構造体

| パラメータ | 型 | 説明 |
|-----------|-----|------|
| BoneReference1 | FBoneReference | 最初のボーンへの参照 |
| BoneReference2 | FBoneReference | 2番目のボーンへの参照 |
| bOverrideCompliance | bool | Compliance Typeを上書きするかどうか |
| ComplianceType | EXPBDComplianceType | 上書きする場合のCompliance Type（デフォルト: Leather） |
| bExcludeFromSubdivision | bool | この拘束をBoneConstraint Subdivisionの対象から除外するかどうか（構造用や対角線の拘束を細分化対象から外す用途、デフォルト: false、v1.21.0で追加） |

![KawaiiPhysicsBoneConstraintsDataAssetを開いた画面。Kawaii Physics Helperカテゴリに ApplyRegex ボタン、その下にBone Constraints Data（64個の配列要素）、正規表現パターンリスト、プレビュー用Skeletonが並んでいる](/img/editor/bone-constraints-data-asset-ja.webp)

*公式サンプル展示5.2の `DA_05_02_SkirtConstraints` です。スカートの拘束ペア64組を保存しています。このアセットでは正規表現パターンリストは空です。*

#### 正規表現による一括設定

`ApplyRegex` ボタンを使用すると、正規表現パターンに一致するボーンペアから拘束設定を一括生成できます。

![BoneConstraintsDataAssetのApply RegexとBone Constraints Data](/img/features/dataasset-regex.png)

*BoneConstraintsDataAssetで正規表現からボーン拘束ペアを生成する設定です。*

```cpp
// FRegexPatternBoneSet（例: skirt_01_* と skirt_02_* 間の拘束）
RegexPatternBone1 = "skirt_01_.*";  // 最初のボーンパターン
RegexPatternBone2 = "skirt_02_.*";  // 2番目のボーンパターン
```

## メリット

### 再利用性

同じ体型のキャラクターでコリジョン設定を共有できます。

### 一括変更

Data Assetを修正すると、参照しているすべてのキャラクターに反映されます。

### バージョン管理

アセットとして管理できるため、変更履歴を追跡しやすくなります。

## ベストプラクティス

1. **体型ごとに作成**: 「Male_Standard」「Female_Standard」など、ベース体型ごとに分けます。
2. **部位ごとに分割**: 「Hair_Collision」「Tail_Collision」など、部位ごとに管理します。
3. **命名規則を統一**: `DA_KP_[体型]_[部位]` のように命名規則を揃えます。

```text
Content/
└── KawaiiPhysics/
    └── DataAssets/
        ├── DA_KP_Female_Hair
        ├── DA_KP_Female_Skirt
        └── DA_KP_Male_Cape
```
