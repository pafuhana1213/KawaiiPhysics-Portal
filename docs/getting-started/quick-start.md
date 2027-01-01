---
sidebar_position: 3
title: "クイックスタート"
description: "KawaiiPhysicsを5分で始める。AnimGraphノードの追加からプレビューまでの基本セットアップ。"
---

# クイックスタート

<FeatureLead audience="はじめて使う方向け" sample="01_BoneChain（展示 1.1）">
AnimGraph にノードを1つ置き、Root Bone と基本パラメータを設定して、キャラクターの髪や服を揺らすまでの最短5ステップです。
</FeatureLead>

## 準備するもの

- KawaiiPhysics プラグインが有効化されたプロジェクト（未導入の場合は [インストール](/docs/getting-started/installation) へ）
- Skeletal Mesh を持つキャラクター
- キャラクターの Animation Blueprint

## 5ステップで揺らす

### Step 1: Animation Blueprint を開く

物理を適用したいキャラクターの Animation Blueprint を開き、**AnimGraph** タブを表示します。

### Step 2: Kawaii Physics ノードを追加する

AnimGraph の空きスペースで右クリックし、**Kawaii Physics** ノードを追加してポーズのフローへ接続します。

![AnimGraphでのKawaiiPhysicsノード](/img/animgraph-example.jpg)

### Step 3: Root Bone を設定する

1. 配置した Kawaii Physics ノードを選択します。
2. Details パネルの検索欄に `Root Bone` と入力します。
3. **Root Bone** に、揺らしたいボーンチェーンの**親ボーン**を設定します。

![Detailsの検索欄にRoot Boneと入力した状態。ボーンカテゴリのRoot BoneにTorus001が設定され、その下に追加Root Boneがある](/img/editor/root-bone-details-ja.webp)

*公式サンプル展示 1.1 の Details 例。鎖の親となる `Torus001` を Root Bone に指定しています。*

:::tip
Root Bone 自身には物理が適用されず、**その子ボーン以下**が揺れます。髪を揺らしたい場合は、髪の親となる `head` などを指定します。
:::

### Step 4: 基本パラメータを調整する

Details パネルの検索欄に `Physics Settings` と入力し、まず次の3項目から揺れ具合を調整します。

| パラメータ | 役割 | 最初に試す目安 |
|---|---|---|
| **Damping** | 減衰（大きいほど早く止まる） | `0.1` 〜 `0.3` |
| **Stiffness** | 剛性（大きいほど元の形を保つ） | `0.05` 〜 `0.2` |
| **World Damping Location** | キャラ移動時の揺れ抑え（大きいほど揺れにくい） | `0.5` 〜 `0.8` |

![Detailsの検索欄にPhysics Settingsと入力した状態。物理設定カテゴリのPhysics Settingsの中に、Damping 0.1、Stiffness 0.05、World Damping Location 0.8、World Damping Rotation 0.8、Collision Radius 3.0 cm、角度制限モード Cone、Limit Angle 0.0度が並んでいる](/img/editor/physics-settings-details-ja.webp)

*デフォルト値の状態です。各パラメータの効果は [揺れ方の調整](/docs/features/physics-setup) の動画で見比べられます。*

### Step 5: プレビューで動きを確認する

Animation Blueprint のプレビューウィンドウでアニメーションを再生したりキャラクターを動かしたりして、物理の動作を確認します。

![KawaiiPhysicsのプレビュー](/img/intro-demo.webp)

## 次のステップ

<DocCardGrid columns={3}>
  <DocCard
    to="/docs/getting-started/basic-concepts"
    eyebrow="仕組みを知る"
    title="基本概念"
    description="ボーンチェーン・物理・コリジョン・カーブ・外力の全体像をつかみます。"
    cta="詳しく見る →"
  />
  <DocCard
    to="/docs/features/physics-setup"
    eyebrow="揺れを追い込む"
    title="揺れ方の調整"
    description="Damping / Stiffness の動画比較や部位別レシピで理想の質感に仕上げます。"
    cta="詳しく見る →"
  />
  <DocCard
    to="/docs/features/collision-setup"
    eyebrow="貫通を防ぐ"
    title="コリジョン設定"
    description="体や脚へのめり込みを各種コリジョン形状や PhysicsAsset で防ぎます。"
    cta="詳しく見る →"
  />
</DocCardGrid>

全プロパティの仕様一覧は [パラメータ概要](/docs/parameters/overview) を参照してください。
