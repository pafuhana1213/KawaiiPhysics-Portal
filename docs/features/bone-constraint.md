---
sidebar_position: 8
title: "Bone Constraint（ボーン間拘束）"
---

# Bone Constraint（ボーン間拘束）

<FeatureLead audience="アーティスト・TA向け" sample="05_Advanced（展示 5.1）">
指定した2ボーン間の距離を XPBD で一定に保ち、スカートやマントなど隣接するボーンチェーン同士を横方向につないで布のような一体感を実現します。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'スカートの縦チェーンがバラバラに揺れて、列の間に隙間ができたり脚がすり抜けたりする',
      solution: '同じ段の隣接ボーン同士に横方向の距離拘束を入れ、広がりすぎや交差を抑えて布として持ち上がるようにします',
    },
    {
      problem: '硬い布地から柔らかい布地まで、衣装の素材感に合わせた張り具合にしたい',
      solution: 'Compliance Type（Concrete〜Fat の7段階）で全体の硬さを選び、拘束ごとの個別上書きもできます',
    },
    {
      problem: '全周ぶんの拘束ペアを手作業で登録したり、別キャラへコピーしたりするのが大変',
      solution: 'BoneConstraintsDataAsset の正規表現（ApplyRegex）で一括生成でき、ノードからのエクスポートにも対応します',
    },
  ]}
/>

<DocVideo
  src="/video/sample/bone-constraint.mp4"
  poster="/video/sample/bone-constraint.jpg"
  alt="拘束なしのスカートは脚が突き抜け、BoneConstraintsとSubdivisionを併用したスカートは裾が持ち上がって脚を通す録画"
  caption="公式サンプル展示 5.1：左（拘束なし）は脚が突き抜けますが、右（BoneConstraints + Subdivision 併用）は裾が持ち上がって脚を通します。"
/>

## 基本の設定手順

1. AnimNode の `Limits > Bone Constraint` カテゴリを開きます。
2. `BoneConstraints` 配列に要素を追加し、距離を保ちたい2つのボーンを `Bone1` と `Bone2` に指定します。
3. スカートの場合は、隣接する縦チェーンの**同じ段**を横方向につなぎます（例: `skirt_01_01` と `skirt_02_01`、`skirt_01_02` と `skirt_02_02`）。最後の列を最初の列へ戻してつなぐと輪が閉じ、全周で距離が保たれます。

:::tip 末端ダミーボーンの自動拘束
`bAutoAddChildDummyBoneConstraint`（デフォルト `true`）が有効な場合、末端ボーンを拘束対象にすると末端ダミーボーンにも自動で横方向の拘束が追加されます。通常は有効のままで問題ありません。
:::

## 剛性（Compliance Type）と反復回数

### 剛性の選択（`BoneConstraintGlobalComplianceType`）

値が硬いほど2ボーン間の距離を強く保ち、柔らかいほど伸び縮みに余裕が出ます。

<ParamMeta type="EXPBDComplianceType" defaultValue="Leather" category="Limits|Bone Constraint" />

| 値 | 硬さのイメージ |
|---|---|
| `Concrete` | コンクリート（最も硬い） |
| `Wood` | 木材 |
| `Leather` | 革（デフォルト） |
| `Tendon` | 腱 |
| `Rubber` | ゴム |
| `Muscle` | 筋肉 |
| `Fat` | 脂肪（最も柔らかい） |

![剛性タイプの比較](/img/generated/compliance-type-comparison.svg)

特定のペアだけ硬さを変えたい場合は、個々の `FModifyBoneConstraint` で `bOverrideCompliance` を ON にして `ComplianceType` を上書きします（XPBD の剛性理論については [XPBD Stiffness について](http://blog.mmacklin.com/2016/10/12/xpbd-slides-and-stiffness/) を参照）。

### 反復回数（Iteration Count）

Bone Constraint はコリジョン処理の前後で反復適用されます。

- `BoneConstraintIterationCountBeforeCollision`（デフォルト `1`）：コリジョン前の反復回数
- `BoneConstraintIterationCountAfterCollision`（デフォルト `1`）：コリジョン後の反復回数

![反復処理の効果](/img/generated/bone-constraint-iteration.svg)

回数を増やすほど距離がしっかり保たれますが、そのぶん処理コストも増えるため必要な範囲で調整してください。

## Data Asset で一括生成・再利用する

`BoneConstraintsDataAsset` を使うと、拘束設定を Data Asset として複数キャラや AnimBP 間で共有できます。`ApplyRegex` に正規表現（例: `skirt_01_.*` と `skirt_02_.*`）を指定すると、隣接する2列の同じ段をまとめて生成できます。

また、AnimNode 上で作った拘束設定を詳細パネルから `BoneConstraintsDataAsset` へエクスポートすることも可能です。

![Export BoneConstraint](/img/features/export-boneconstraint.png)

*AnimNode の詳細パネルから Bone Constraint 設定を Data Asset へエクスポートするメニューです。*

詳しくは [Data Assets](/docs/features/data-assets) を参照してください。

## Bone Constraint Subdivision との連携

Bone Constraint で列同士をつないだうえで [ボーン細分化（BoneConstraint Subdivision）](/docs/features/bone-subdivision) を併用すると、拘束線上にコリジョン点を並べて列と列の隙間からの貫通をさらに防げます。

<details>
<summary>C++ プロパティ・構造体リファレンス（FModifyBoneConstraint / FRegexPatternBoneSet）</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Limits|Bone Constraint")
TArray<FModifyBoneConstraint> BoneConstraints;
```

| プロパティ | 型 / デフォルト | 説明 |
|---|---|---|
| `BoneConstraints` | `TArray<FModifyBoneConstraint>` | `Bone1` / `Bone2` の拘束ペア配列（個別上書き `bOverrideCompliance` / `ComplianceType` を含む） |
| `BoneConstraintGlobalComplianceType` | `EXPBDComplianceType` / `Leather` | 全体の剛性タイプ |
| `BoneConstraintIterationCountBeforeCollision` | `int32` / `1` | コリジョン前の反復回数 |
| `BoneConstraintIterationCountAfterCollision` | `int32` / `1` | コリジョン後の反復回数 |
| `bAutoAddChildDummyBoneConstraint` | `bool` / `true` | 末端ボーン拘束時に末端ダミーボーンも自動追加 |

```cpp
// FRegexPatternBoneSet の設定例
RegexPatternBone1 = "skirt_01_.*";
RegexPatternBone2 = "skirt_02_.*";
```

参照ソース：[AnimNode_KawaiiPhysics.h](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

</details>

## 関連ページ

- [ボーン細分化（Bone Subdivision）](/docs/features/bone-subdivision) — 拘束線上のコリジョン細分化
- [Sync Bone](/docs/features/sync-bone) — 脚などの動きをスカートへ直接反映
- [Data Assets](/docs/features/data-assets) — BoneConstraintsDataAsset の管理・共有
- [リミットパラメータ（リファレンス）](/docs/parameters/limits) — 全プロパティ仕様
