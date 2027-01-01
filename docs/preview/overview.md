---
sidebar_position: 1
slug: /preview
title: "v1.22の新機能"
description: "KawaiiPhysics v1.22で追加された主な機能の一覧。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# v1.22の新機能

<FeatureLead since="v1.22+" audience="UE 5.3〜5.9 対応">
v1.22 で追加された主な機能を、アーティスト向けの注目機能と目的別ディレクトリにまとめています。既存機能の挙動変更や不具合修正は [更新履歴](/docs/changelog) を参照してください。
</FeatureLead>

## まずはここから（注目機能） {#artist-start}

<DocCardGrid columns={3}>
  <DocCard
    to="/docs/features/simple-world-collision"
    eyebrow="コリジョン"
    badge="v1.22+"
    title="Simple World Collision"
    description="壁・家具・床の既存コリジョンを自動収集し、手動配置なしで突き抜けを軽減します。"
    cta="ガイドを見る →"
  />
  <DocCard
    to="/docs/features/procedural-wind"
    eyebrow="風・演出"
    badge="v1.22+"
    title="Procedural Wind"
    description="一定の風・周期波・毛先伝播・突風を組み合わせて自然な風をデザインできます。"
    cta="ガイドを見る →"
  />
  <DocCard
    to="/docs/features/shared-publisher"
    eyebrow="複数メッシュ共有"
    badge="実験的"
    title="Shared Publisher"
    description="髪・服・装備の間で同じ風と周囲コリジョン情報を 1 か所から共有します。"
    cta="ガイドを見る →"
  />
  <DocCard
    to="/docs/features/animnotify#settings-multiplier-notifies"
    eyebrow="アニメーション制御"
    badge="v1.22+"
    title="AnimNotify / NotifyState"
    description="モーションのタイミングや区間に合わせて設定倍率や突風（Trigger Gust）を制御します。"
    cta="ガイドを見る →"
  />
  <DocCard
    to="/docs/features/sequencer"
    eyebrow="カットシーン"
    badge="v1.22+"
    title="Sequencer 倍率トラック"
    description="Level Sequence 上で Damping / Stiffness などの倍率と Weight をキーフレーム制御します。"
    cta="ガイドを見る →"
  />
  <DocCard
    to="/docs/features/settings-presets#preset-diff"
    eyebrow="再利用・比較"
    badge="v1.22+"
    title="プリセット & Check Preset Diff"
    description="調整済みの揺れ設定をアセット化して再利用し、差分だけ選んで反映できます。"
    cta="ガイドを見る →"
  />
</DocCardGrid>

## v1.22 全機能ディレクトリ（17トピック） {#topics}

### コリジョン・形状・共有

| # | トピック | やりたいこと |
|---|---|---|
| 1 | [Kawaii Physics Shared Publisher](/docs/features/shared-publisher)（実験的機能） | 髪・衣服・装備の間で同じ風と周囲のコリジョン情報を共有する |
| 5 | [Mirror Data Table for Collision](/docs/features/collision-mirroring) | 片側のコリジョン設定から反対側へ左右対称に自動生成する |
| 10 | [Tapered Capsule Collision](/docs/features/collision-setup#tapered-capsule) | 両端で太さが異なる部位にコリジョン形状を合わせる |
| 11 | [IKawaiiPhysicsGroundProvider](/docs/features/simple-world-collision#ground-provider) | 自作の移動処理で取得した接地（床）情報をコリジョンに使う |

### 風・一時効果・演出制御

| # | トピック | やりたいこと |
|---|---|---|
| 2 | [Settings Multiplier](/docs/features/settings-multipliers) | アクション中だけ揺れの硬さなどを一時的に変える |
| 3 | [Settings Multiplier / Trigger Gust](/docs/features/animnotify#settings-multiplier-notifies) | アニメーションのタイミングや区間に合わせて揺れを変えたり突風を発生させたりする |
| 4 | [Kawaii Physics Settings Multiplier](/docs/features/sequencer) | Sequencer のキーフレームで揺れの設定を制御する |
| 12 | [Procedural Wind Gust / Transient External Force](/docs/features/procedural-wind#transient-forces) | イベント時だけ短い突風や一時的な外力を加える |
| 13 | [Wind Preset Data Asset](/docs/features/procedural-wind#wind-presets) | 調整した風の設定を保存して再利用する |
| 14 | [Wind Scope](/docs/features/wind-scope) | 風の波形を見ながら設定を比較・調整する |

### プリセット・監査・サンプル

| # | トピック | やりたいこと |
|---|---|---|
| 9 | [Feature Samples](/docs/getting-started/feature-samples) | 目的に合う公式サンプルの展示を見つける |
| 15 | [Check Preset Diff](/docs/features/settings-presets#preset-diff) | 保存したプリセットと現在値の差分を確認する |
| 17 | [Kawaii Node Audit](/docs/features/node-audit) | AnimBP 全体の設定を監査・点検する |

### API・診断・ツール連携

| # | トピック | やりたいこと |
|---|---|---|
| 6 | [UKawaiiPhysicsLibrary](/docs/api/runtime-properties) | ゲームイベントから設定や外力を変更する |
| 7 | [GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics) | 設定値と実行時の評価結果を比較して問題を調査する |
| 8 | [KawaiiPhysicsToolset](/docs/api/mcp) | AI アシスタントに AnimBP 作成・設定調整・診断を依頼する |
| 16 | [UKawaiiPhysicsEditorLibrary](/docs/api/editor-library) | エディタツールやスクリプトからノードを編集・比較する |

この一覧は主な新機能の索引です。すべての変更内容は [更新履歴](/docs/changelog) を参照してください。

<LegacyReference targets={{"implementation-snapshot": "/docs/preview#related-docs"}} to="/docs/preview#related-docs" label="関連ドキュメントを読む" />

<span id="正式版のドキュメント" hidden />

## 関連ドキュメント {#related-docs}

- [はじめに・対応バージョン](/docs)
- [インストール](/docs/getting-started/installation)
- [更新履歴](/docs/changelog)

<span id="対象となる開発版" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"対象となる開発版": "/docs/preview#topics"}} to="/docs/preview#topics" label="関連する仕様・操作へ" />
