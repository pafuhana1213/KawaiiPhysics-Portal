---
sidebar_position: 1
title: "ボーンチェーン設定"
---

import DocVideo from '@site/src/components/DocVideo';

# ボーンチェーン設定

KawaiiPhysicsでボーンチェーンを設定する方法を説明します。

:::note
このページは設定の**ガイド**です。`RootBone` / `ExcludeBones` / `AdditionalRootBones` / `DummyBoneLength` の全プロパティ詳細は [物理パラメータ](/docs/parameters/physics) を参照してください。
:::

## Root Boneの選択

**Root Bone** は物理を適用するボーンチェーンの **親ボーン** を指定します。

:::warning
Root Bone自体には物理が適用されません。その子ボーン以下に物理が適用されます。
:::

<DocVideo src="/video/sample/bone-chain-root.mp4" poster="/video/sample/bone-chain-root.jpg" alt="KawaiiPhysicsなしの鎖と、RootBoneにTorus001を設定して揺れる鎖を並べた録画" caption="公式サンプル展示1.1の実機録画です。左はKawaiiPhysicsなし、右はRoot BoneにTorus001を設定した鎖です。指定したボーンより下のボーンが揺れます。" />

## 自動検出

KawaiiPhysicsはRoot Boneから自動的に子ボーンを検出し、チェーンを構築します。

```
spine_03 (Root Bone - 物理なし)
├── hair_front_01  ← 物理適用
│   └── hair_front_02  ← 物理適用
└── hair_back_01   ← 物理適用
    └── hair_back_02   ← 物理適用
```

## DummyBoneLength（末端ボーンの揺れ改善）

チェーンの**末端ボーン**は、子ボーンを持たないため回転の基準が定まらず、物理制御が不安定になりがちです。`DummyBoneLength` に 0 より大きい値を設定すると、末端に**見えないダミーボーン**を1本追加し、末端ボーンに「子」を与えて回転・揺れを安定させます。揺れ方に直結する重要なパラメータです。

<DocVideo src="/video/sample/dummy-bone-length.mp4" poster="/video/sample/dummy-bone-length.jpg" alt="同じ動きで左右に振られる3本の鎖のうち、DummyBoneLength 0の鎖は一番下のリンクが真下を向いたまま、5の鎖は一番下のリンクが大きく振れ、50の鎖はゆったり付いていく録画" caption="公式サンプル展示1.2の実機録画です。3本の鎖を同じ動きで左右に往復させ、DummyBoneLengthだけを変えています。一番下のリンクを見てください。左の0では真下を向いたまま、中央の5では大きく振れ、右の50ではゆったり付いていきます。鎖本体の動きは3本とも同じです。" />

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 0.0（無効） |
| 範囲 | 0 以上 |
| カテゴリ | Bones |

**使い方のポイント:**

- 末端ボーンの揺れが弱い・カクつく・不自然なときに有効です。
- 値はダミーボーンの長さ（末端ボーンからの距離）です。まずは末端ボーンの長さと同程度から試すと調整しやすくなります。
- ランタイムでは `UKawaiiPhysicsLibrary::SetDummyBoneLength` で変更できます（変更時はボーン構成が再構築されます）。

:::note
これはチェーン**末端**に1本だけ追加するダミーです。隣接ボーン**間**にダミーを挿入してコリジョン解像度を上げる `BoneSubdivisionCount` とは別物です（[ボーン細分化](/docs/features/bone-subdivision) を参照）。
:::

## Exclude Bones

特定のボーンを物理計算から除外できます。

```cpp
UPROPERTY(EditAnywhere, Category = "Bones")
TArray<FBoneReference> ExcludeBones;
```

:::warning
`ExcludeBones` に指定したボーンは、**そのボーン自身とその子孫ボーンすべて** が制御対象から外れます。チェーンの途中のボーンを指定すると、それ以降の末端まで物理が適用されなくなる点に注意してください。
:::

<DocVideo src="/video/sample/exclude-bones.mp4" poster="/video/sample/exclude-bones.jpg" alt="Root BoneをHeadにした2体のうち、顔のボーンだけを除外した左は前髪まで揺れて顔にかかり、前髪と横髪も除外した右はツインテールだけが揺れる録画" caption="公式サンプル展示1.3の実機録画を、頭が見える距離まで寄せて撮影したものです。左右ともRoot BoneをHeadにしています。左は顔のボーン（目・眉・歯など）だけを除外しており、前髪や横髪も揺れて顔にかかります。右は前髪と横髪も除外し、ツインテールだけを揺らしています。Exclude Boneに指定したボーン自身と、その子孫はすべて物理計算から除外されます。" />

### 使用例

- リボンの結び目など、動かしたくない部分
- 別のKawaiiPhysicsノードで制御したいボーン

:::tip
`Additional Root Bones` ごとに専用の除外リストを設定したい場合は、各 `FKawaiiPhysicsRootBoneSetting` の `OverrideExcludeBones`（`bUseOverrideExcludeBones` 有効時）を使用します。
:::

## 複数のボーンチェーン

1つのキャラクターに複数のKawaiiPhysicsノードを使用できます。AnimGraphでノードを直列につなぎ、部位ごとにRoot Boneを分けます。

![AnimGraphでKawaii Physicsノードを4つ直列につないだ画面。各ノードにRootとTagが表示され、TwintailA_LとKawaiiPhysics.Hair、PelvisとKawaiiPhysics.Skirt、A_Breast_LとKawaiiPhysics.Breast、A_Tie_TopとKawaiiPhysics.Accessoryになっている](/img/editor/multiple-nodes-graph-ja.webp)

*公式サンプル展示1.5のAnimGraphです。髪、スカート、胸、アクセサリーを別々のノードにしています。*

ノードには `KawaiiPhysicsTag`（Detailsの **タグ** カテゴリ）でGameplayTagを付けられます。タグを付けておくと、[AnimNotify](/docs/features/animnotify#gameplaytagによるフィルタリング) やランタイム制御、プリセットの適用で対象のノードを絞り込めます。

:::tip
パラメータが異なる部位は、別々のノードで管理すると調整しやすくなります。
:::

## Additional Root Bones（追加ルートボーン） {#additional-root-bones}

:::tip バージョン情報
v1.17.0で追加
:::

1つのKawaiiPhysicsノードで複数のRoot Boneを設定できます。同じパラメータで複数のボーンチェーンを制御したい場合に便利です。

### 設定方法

1. KawaiiPhysicsノードを選択します。
2. **Additional Root Bones** 配列に要素を追加します（日本語UIでは **追加Root Bone**）。
3. 各要素に追加のRoot Boneを設定します。

![Detailsの検索欄にRoot Boneと入力した状態。Root BoneがTwintailA_L、追加Root Boneのインデックス0のRoot BoneがTwintailA_Rになっている](/img/editor/additional-root-bones-details-ja.webp)

*公式サンプル展示1.4のDetailsです。左右のツインテールを1つのノードで揺らしています。各要素の **除外Boneを上書き** のチェックボックスが `bUseOverrideExcludeBones`、配列が `OverrideExcludeBones` です。*

### FKawaiiPhysicsRootBoneSetting

| プロパティ | 型 | 説明 |
|-----------|-----|------|
| RootBone | FBoneReference | 追加の制御ルートボーン |
| OverrideExcludeBones | TArray\<FBoneReference\> | このルートボーン専用の除外ボーンリスト |
| bUseOverrideExcludeBones | bool | 除外ボーンオーバーライドの有効化 |

### 使用例

```
// 1つのノードで髪の前後を制御
RootBone: hair_front_root
AdditionalRootBones:
  - RootBone: hair_back_root
  - RootBone: hair_side_l_root
  - RootBone: hair_side_r_root
```

### メリット

- **ノード数の削減**: 同じパラメータであれば1つのノードにまとめられます。
- **パフォーマンス**: 複数ノードに分けるよりわずかに効率的です。
- **管理のしやすさ**: パラメータ変更が一括で反映されます。

### 従来の方法との比較

| 方式 | メリット | デメリット |
|-----|---------|----------|
| 複数ノード | 部位ごとに異なるパラメータを設定可能 | ノード数の増加 |
| Additional Root Bones | 同じパラメータで一括管理可能 | 部位ごとの微調整が困難 |

:::tip
髪の毛のように同じパラメータで揺らしたい部位はAdditional Root Bonesを使用し、スカートと尻尾のように異なるパラメータが必要な部位は別ノードにすることを推奨します。
:::

## ボーンの長さと半径

各ボーンの長さは自動計算されます。半径は基準値（`Radius`）を設定し、必要に応じてカーブで根元〜先端の倍率を調整します。

詳しくは [カーブエディタ](/docs/features/curve-editor) を参照してください。
