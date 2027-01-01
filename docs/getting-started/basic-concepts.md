---
sidebar_position: 4
title: "基本概念"
description: "KawaiiPhysicsの仕組みと主要な構成要素の全体像。ボーンチェーン、Damping/Stiffness/Radius、コリジョン、カーブ。"
---

# 基本概念

<FeatureLead audience="はじめて使う方・アーティスト向け">
KawaiiPhysics がどのように軽量な揺れを計算しているのか、設定を構成する5つの要素と合わせて全体像をつかみます。
</FeatureLead>

## 仕組みとデータフロー

KawaiiPhysics は PhysX / Chaos などの汎用物理エンジンを使用せず、独自の軽量アルゴリズムでボーン物理を計算します。AnimGraph 内の1ノードとして動作し、入力ポーズを受け取って物理シミュレーション後のポーズを出力します。

![アーキテクチャとデータフロー](/img/generated/architecture-dataflow.svg)

*AnimGraph 内での KawaiiPhysics ノードの位置と内部処理フローです。*

## 設定を構成する5つの要素

KawaiiPhysics のセットアップは、大きく次の5つのステップ・要素に分かれています。

<DocCardGrid columns={2}>
  <DocCard
    to="/docs/features/bone-chain"
    eyebrow="1. 揺らす範囲を決める"
    title="ボーンチェーン"
    description="Root Bone から子ボーンを自動検出し、揺らす範囲を決めます。Exclude Bones で不要な枝を除外できます。"
    cta="ボーンチェーン設定へ →"
  />
  <DocCard
    to="/docs/features/physics-setup"
    eyebrow="2. 揺れ方・硬さを決める"
    title="物理パラメータ"
    description="Damping（収まりやすさ）・Stiffness（戻りやすさ）・Radius（太さ）や角度制限で質感を調整します。"
    cta="揺れ方の調整へ →"
  />
  <DocCard
    to="/docs/features/collision-setup"
    eyebrow="3. 体の貫通を防ぐ"
    title="コリジョン"
    description="球・カプセル・テーパードカプセル・ボックス・平面や PhysicsAsset、周囲の壁との当たりを設定します。"
    cta="コリジョン設定へ →"
  />
  <DocCard
    to="/docs/features/curve-editor"
    eyebrow="4. 根元〜先端に変化をつける"
    title="カーブ"
    description="根元から先端までのボーン長比に応じて、硬さやコリジョン半径などの倍率を滑らかに変化させます。"
    cta="カーブエディタへ →"
  />
  <DocCard
    to="/docs/features/wind-and-forces"
    eyebrow="5. 環境の動きを加える"
    title="外力・風"
    description="重力・風（Wind / Procedural Wind）・AnimNotify による突風など、外からの力を適用します。"
    cta="風と外力へ →"
  />
</DocCardGrid>

全プロパティの仕様一覧を確認したい場合は、[パラメータ概要](/docs/parameters/overview) を参照してください。
