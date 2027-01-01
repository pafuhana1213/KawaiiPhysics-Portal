---
sidebar_position: 1
title: "ボーンチェーン設定"
---

# ボーンチェーン設定

<FeatureLead audience="アーティスト・TA向け" sample="01_BoneChain（展示 1.1〜1.5）">
物理シミュレーションを適用するボーンの起点・除外・末端ダミー・複数ルートを設定し、キャラクターの狙った部位だけを効率よく揺らします。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'どのボーンを指定すればよいか分からず、揺らしたくない親ボーンまで動いてしまう',
      solution: 'Root Bone にチェーンの「親ボーン」を指定するだけで、その子ボーン以下が自動で揺れ対象になります',
    },
    {
      problem: '毛先や鎖の先端など、末端ボーンだけ揺れが不自然になったり真下を向いたままになる',
      solution: 'DummyBoneLength で末端に見えないダミーボーンを1本足すと、末端ボーンの回転と揺れが安定します',
    },
    {
      problem: '前髪だけ除外したい、左右のツインテールを1ノードでまとめて管理したい',
      solution: 'Exclude Bones で不要な枝を外し、Additional Root Bones で同じ揺れ設定の部位を1ノードに統合できます',
    },
  ]}
/>

## Root Bone を選ぶ（自動検出）

**Root Bone** には、物理を適用したいボーンチェーンの**親ボーン**を指定します。指定したボーンから自動的に子ボーンが検出され、チェーンが構築されます。

:::warning
**Root Bone 自体には物理が適用されません。** その子ボーン以下に物理が適用されます。
:::

<DocVideo
  src="/video/sample/bone-chain-root.mp4"
  poster="/video/sample/bone-chain-root.jpg"
  alt="KawaiiPhysicsなしの鎖と、RootBoneにTorus001を設定して揺れる鎖を並べた録画"
  caption="公式サンプル展示 1.1：左は KawaiiPhysics なし、右は Root Bone に Torus001 を設定した鎖。指定ボーンより下が揺れます。"
/>

```text
spine_03 (Root Bone - 物理なし)
├── hair_front_01  ← 物理適用
│   └── hair_front_02  ← 物理適用
└── hair_back_01   ← 物理適用
    └── hair_back_02   ← 物理適用
```

## 末端ボーンの揺れを改善する（DummyBoneLength）

チェーンの**末端ボーン**は子ボーンを持たないため回転の基準が定まらず、揺れが弱くなったり不安定になったりします。`DummyBoneLength` に `0` より大きい値を設定すると、末端に**見えないダミーボーン**を1本追加して回転・揺れを安定させます。

<ParamMeta type="float" defaultValue="0.0（無効）" range="0 以上" category="Bones" />

<DocVideo
  src="/video/sample/dummy-bone-length.mp4"
  poster="/video/sample/dummy-bone-length.jpg"
  alt="同じ動きで左右に振られる3本の鎖のうち、DummyBoneLength 0の鎖は一番下のリンクが真下を向いたまま、5の鎖は一番下のリンクが大きく振れ、50の鎖はゆったり付いていく録画"
  caption="公式サンプル展示 1.2：一番下のリンクに注目。左（0）は真下を向いたまま、中央（5）は大きく振れ、右（50）はゆったり付いていきます。"
/>

**調整のポイント**

- 末端ボーンの揺れが弱い・カクつく・動かないときに有効にします。
- 値は末端ボーンからのダミーの長さです。まずは**末端ボーン自身の長さと同程度**から試すと調整しやすくなります。
- ランタイムでは `UKawaiiPhysicsLibrary::SetDummyBoneLength` で変更できます（変更時にボーン構成が再構築されます）。

:::note Bone Subdivision との違い
`DummyBoneLength` はチェーン**末端**に1本だけ追加するダミーです。隣接ボーン**間**にダミーを挿入してコリジョン解像度を上げる `BoneSubdivisionCount` とは別機能です（[ボーン細分化](/docs/features/bone-subdivision) を参照）。
:::

## 動かしたくないボーンを外す（Exclude Bones）

`Exclude Bones` にボーンを追加すると、特定の部位を物理計算から除外できます。リボンの結び目など動かしたくない部分や、別の KawaiiPhysics ノードで制御したい部位を外すときに使います。

:::warning
`Exclude Bones` に指定したボーンは、**そのボーン自身とその子孫ボーンすべて**が制御対象から外れます。途中のボーンを指定すると、それより先端もすべて揺れなくなります。
:::

<DocVideo
  src="/video/sample/exclude-bones.mp4"
  poster="/video/sample/exclude-bones.jpg"
  alt="Root BoneをHeadにした2体のうち、顔のボーンだけを除外した左は前髪まで揺れて顔にかかり、前髪と横髪も除外した右はツインテールだけが揺れる録画"
  caption="公式サンプル展示 1.3：両方とも Root Bone は Head。左は顔ボーンのみ除外、右は前髪・横髪も除外してツインテールだけを揺らしています。"
/>

:::tip
`Additional Root Bones` ごとに専用の除外リストを持ちたい場合は、各要素の `OverrideExcludeBones`（`bUseOverrideExcludeBones` を ON）を使用します。
:::

## 同じ設定の複数ルートをまとめる（Additional Root Bones） {#additional-root-bones}

同じ物理パラメータで複数のボーンチェーン（例: 左右のツインテール、前後左右の髪）を揺らしたい場合は、1つのノードの **Additional Root Bones**（日本語 UI: **追加Root Bone**）にルートを追加できます。

1. KawaiiPhysics ノードを選択します。
2. **Additional Root Bones** 配列に要素を追加します。
3. 各要素に `Root Bone` を設定します（必要に応じて **除外Boneを上書き** を有効にします）。

![Detailsの検索欄にRoot Boneと入力した状態。Root BoneがTwintailA_L、追加Root Boneのインデックス0のRoot BoneがTwintailA_Rになっている](/img/editor/additional-root-bones-details-ja.webp)

*公式サンプル展示 1.4 の Details。左右のツインテールを1ノードで管理しています。*

```text
// 1ノードで前後左右の髪をまとめて制御する例
RootBone: hair_front_root
AdditionalRootBones:
  - RootBone: hair_back_root
  - RootBone: hair_side_l_root
  - RootBone: hair_side_r_root
```

| 方式 | メリット | 向いている場面 |
|---|---|---|
| **Additional Root Bones** | ノード数を減らせ、パラメータを一括変更できる（わずかに軽量） | 髪のように同じ揺れ設定でまとめられる部位 |
| **複数ノードに分割** | 部位ごとに異なるパラメータやタグを設定できる | 髪・スカート・胸・アクセサリーなど質感が異なる部位 |

<details>
<summary>C++ プロパティ詳細（ExcludeBones / FKawaiiPhysicsRootBoneSetting）</summary>

```cpp
UPROPERTY(EditAnywhere, Category = "Bones")
TArray<FBoneReference> ExcludeBones;
```

**`FKawaiiPhysicsRootBoneSetting`**

| プロパティ | 型 | 説明 |
|---|---|---|
| `RootBone` | `FBoneReference` | 追加の制御ルートボーン |
| `OverrideExcludeBones` | `TArray<FBoneReference>` | このルートボーン専用の除外ボーンリスト |
| `bUseOverrideExcludeBones` | `bool` | 除外ボーンオーバーライドの有効化 |

</details>

## 部位ごとにノードを分ける（複数ノードとタグ）

質感やコリジョンが異なる部位は、AnimGraph で KawaiiPhysics ノードを直列につないで管理します。

![AnimGraphでKawaii Physicsノードを4つ直列につないだ画面。各ノードにRootとTagが表示され、TwintailA_LとKawaiiPhysics.Hair、PelvisとKawaiiPhysics.Skirt、A_Breast_LとKawaiiPhysics.Breast、A_Tie_TopとKawaiiPhysics.Accessoryになっている](/img/editor/multiple-nodes-graph-ja.webp)

*公式サンプル展示 1.5 の AnimGraph。髪・スカート・胸・アクセサリーを別ノードに分け、タグを付与しています。*

各ノードの `KawaiiPhysicsTag`（Details の **タグ** カテゴリ）に GameplayTag を設定しておくと、[AnimNotify](/docs/features/animnotify#gameplaytagによるフィルタリング) やランタイム API、プリセット適用時に対象ノードを絞り込めます。

## ボーンの長さと半径

各ボーンの長さは自動で計算されます。コリジョン用の半径は基準値（`Radius`）を設定し、根元から先端にかけて太さを変えたい場合は [カーブエディタ](/docs/features/curve-editor) で倍率を調整します。

## 関連ページ

- [揺れ方の調整](/docs/features/physics-setup) — Damping / Stiffness / Radius の調整
- [カーブエディタ](/docs/features/curve-editor) — 根元〜先端の倍率補正
- [ボーン細分化](/docs/features/bone-subdivision) — ボーン間ダミーによるコリジョン精度向上
- [物理パラメータ（リファレンス）](/docs/parameters/physics) — `RootBone` / `ExcludeBones` / `DummyBoneLength` などの全仕様
