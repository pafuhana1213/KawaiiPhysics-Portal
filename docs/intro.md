---
sidebar_position: 1
slug: /
title: "ドキュメントトップ"
description: "KawaiiPhysics ドキュメントの入口。目的別ガイド、悩み別レシピ、公式サンプル、パラメータ・APIリファレンスへ最短でアクセスできます。"
---

# KawaiiPhysics ドキュメント

<FeatureLead since="最新 v1.22.2" audience="UE 5.3〜5.9 対応">
AnimGraph にノードを1つ置くだけで、髪・服・アクセサリーに軽量で破綻しにくいボーン物理を適用できます。目的や立場に合わせて、以下から読み始めてください。
</FeatureLead>

## どこから始めますか？

<DocCardGrid columns={2}>
  <DocCard
    to="/docs/getting-started/quick-start"
    eyebrow="はじめて使う"
    title="5分で試すクイックスタート"
    description="インストールから AnimGraph へのノード配置、最初の揺れ確認までを最短手順で進めます。"
    cta="セットアップを始める →"
  />
  <DocCard
    to="/docs/getting-started/feature-samples"
    eyebrow="動きを見て学ぶ"
    title="公式サンプル（7テーマ展示）"
    description="髪・スカート・風・コリジョンの比較展示をUE上で動かし、設定を見比べながら学べます。"
    cta="展示一覧を見る →"
  />
  <DocCard
    to="/docs/features/physics-setup"
    eyebrow="アーティスト・TA向け"
    title="揺れ方・貫通を調整する"
    description="Damping / Stiffness の目安、カーブ補正、コリジョンや風の設定を実機動画つきで解説します。"
    cta="設定ガイドを見る →"
  />
  <DocCard
    to="/docs/parameters/overview"
    eyebrow="リファレンス・開発者向け"
    title="パラメータ / Blueprint・C++ API"
    description="全プロパティの仕様一覧、ランタイム制御API、コンソール変数、内部設計を調べられます。"
    cta="リファレンスを引く →"
  />
</DocCardGrid>

## よくある悩み・やりたいことから探す

<RecipeGrid
  items={[
    {
      symptom: '揺れが激しすぎる・すぐ止まってしまう',
      hint: 'Damping / Stiffness の目安と部位別レシピを確認',
      to: '/docs/features/physics-setup',
    },
    {
      symptom: '髪やスカートが体・脚を貫通する',
      hint: 'コリジョン配置・PhysicsAsset流用・Bone Subdivision・Sync Bone',
      to: '/docs/features/collision-setup',
    },
    {
      symptom: '壁や家具に近づくと服が突き抜ける',
      hint: '周囲のSimple Collisionを自動収集して押し戻す（v1.22+）',
      to: '/docs/features/simple-world-collision',
    },
    {
      symptom: '風に自然な強弱や揺らぎ・突風を付けたい',
      hint: 'Procedural Wind と Wind Scope の波形で風をデザイン',
      to: '/docs/features/procedural-wind',
    },
    {
      symptom: 'ワープやカメラカットで揺れが暴れる',
      hint: 'Teleport しきい値・Warm Up・ResetDynamics の使い分け',
      to: '/docs/features/physics-setup#teleport',
    },
    {
      symptom: 'モーション中やカットシーンだけ揺れを変えたい',
      hint: 'AnimNotify・Settings Multiplier・Sequencer トラック連携',
      to: '/docs/features/animnotify',
    },
  ]}
/>

## v1.22 の主な注目機能

<DocCardGrid columns={3}>
  <DocCard
    to="/docs/features/simple-world-collision"
    badge="v1.22+"
    title="Simple World Collision"
    description="レベルの壁や家具の当たり判定を自動で拾い、手動配置なしで突き抜けを軽減します。"
    cta="詳しく見る →"
  />
  <DocCard
    to="/docs/features/procedural-wind"
    badge="v1.22+"
    title="Procedural Wind"
    description="一定の風＋周期的な波＋毛先への伝播＋突風を組み合わせて自然な風を作れます。"
    cta="詳しく見る →"
  />
  <DocCard
    to="/docs/features/settings-presets"
    badge="v1.22+"
    title="プリセット & 差分比較"
    description="調整済みの揺れ設定を別キャラへ再利用し、Check Preset Diff で差分だけ反映できます。"
    cta="詳しく見る →"
  />
</DocCardGrid>

すべての新機能は [v1.22の新機能一覧](/docs/preview) および [更新履歴](/docs/changelog) を参照してください。

## 対応バージョン {#supported-versions}

使用する UE のバージョンに合わせて、対応する KawaiiPhysics のバージョンを選んでください。

| UEバージョン | KawaiiPhysics | 備考 |
|---|---|---|
| **5.3〜5.9** | **v1.22.x（最新）** | Fab / GitHub Releases から導入可能 |
| 5.2 | v1.16.x | [v1.16.0 公開リリース](https://github.com/pafuhana1213/KawaiiPhysics/releases/tag/20240719-v1.16.0)にビルド済みバイナリあり |
| 5.0, 5.1 | v1.14.x | GitHub Releases から取得 |
| 4.27 | v1.11.1 | UE4 最終対応版 |

## リンク

- **導入方法**: [インストール手順（Fab / GitHub / Submodule）](/docs/getting-started/installation)
- **採用事例**: [商用・インディータイトルの採用実績](/adoption)
- **コミュニティ・配布元**: [GitHub](https://github.com/pafuhana1213/KawaiiPhysics) / [Fab](https://www.fab.com/ja/listings/f870c07e-0a02-4a78-a888-e52a22794572) / [GitHub Discussions](https://github.com/pafuhana1213/KawaiiPhysics/discussions)
