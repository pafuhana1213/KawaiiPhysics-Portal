---
sidebar_position: 1
slug: /preview
title: "v1.22の新機能"
description: "KawaiiPhysics v1.22で追加された主な機能の一覧。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# v1.22の新機能

v1.22.0で追加された主な機能を、目的別に探せるようにまとめています。既存機能の挙動変更や不具合修正については、[更新履歴](/docs/changelog)を参照してください。

## 機能別の使用例 {#artist-start}

- **壁や家具への衝突**: [Simple World Collision](/docs/features/simple-world-collision)
- **風の強弱や揺らぎ**: [Procedural Wind](/docs/features/procedural-wind)
- **複数メッシュで共通の風・周囲のコリジョン**: [Kawaii Physics Shared Publisher](/docs/features/shared-publisher)（v1.22では実験的機能）
- **アニメーションのタイミング・区間で制御**: [AnimNotify / AnimNotifyState](/docs/features/animnotify#settings-multiplier-notifies)
- **Level Sequence内で制御**: [Kawaii Physics Settings Multiplier](/docs/features/sequencer)

## 機能一覧 {#topics}

| # | トピック | やりたいこと |
|---|---|---|
| 1 | [Kawaii Physics Shared Publisher](/docs/features/shared-publisher)（実験的機能） | 髪・衣服・装備の間で同じ風と周囲のコリジョン情報を共有する |
| 2 | [Settings Multiplier](/docs/features/settings-multipliers) | アクション中だけ揺れの硬さなどを一時的に変える |
| 3 | [Settings Multiplier / Trigger Gust](/docs/features/animnotify#settings-multiplier-notifies) | アニメーションのタイミングや区間に合わせて揺れを変えたり突風を発生させたりする |
| 4 | [Kawaii Physics Settings Multiplier](/docs/features/sequencer) | Sequencerのキーフレームで揺れの設定を制御する |
| 5 | [Mirror Data Table for Collision](/docs/features/collision-mirroring) | 片側のコリジョン設定から反対側へ左右対称に自動生成する |
| 6 | [UKawaiiPhysicsLibrary](/docs/api/runtime-properties) | ゲームイベントから設定や外力を変更する |
| 7 | [GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics) | 設定値と実行時の評価結果を比較して問題を調査する |
| 8 | [KawaiiPhysicsToolset](/docs/api/mcp) | AIアシスタントにAnimBP作成・設定調整・診断を依頼する |
| 9 | [Feature Samples](/docs/getting-started/feature-samples) | 目的に合う公式サンプルの展示を見つける |
| 10 | [Tapered Capsule Collision](/docs/features/collision-setup#tapered-capsule) | 両端で太さが異なる部位にコリジョン形状を合わせる |
| 11 | [IKawaiiPhysicsGroundProvider](/docs/features/simple-world-collision#ground-provider) | 自作の移動処理で取得した接地（床）情報をコリジョンに使う |
| 12 | [Procedural Wind Gust / Transient External Force](/docs/features/procedural-wind#transient-forces) | イベント時だけ短い突風や一時的な外力を加える |
| 13 | [Wind Preset Data Asset](/docs/features/procedural-wind#wind-presets) | 調整した風の設定を保存して再利用する |
| 14 | [Wind Scope](/docs/features/wind-scope) | 風の波形を見ながら設定を比較・調整する |
| 15 | [Check Preset Diff](/docs/features/settings-presets#preset-diff) | 保存したプリセットと現在値の差分を確認する |
| 16 | [UKawaiiPhysicsEditorLibrary](/docs/api/editor-library) | エディタツールやスクリプトからノードを編集・比較する |
| 17 | [Kawaii Node Audit](/docs/features/node-audit) | AnimBP全体の設定を監査・点検する |

この一覧は主な新機能の索引です。すべての変更内容は[更新履歴](/docs/changelog)を参照してください。

<LegacyReference targets={{"implementation-snapshot": "/docs/preview#related-docs"}} to="/docs/preview#related-docs" label="関連ドキュメントを読む" />

<span id="正式版のドキュメント" hidden />

## 関連ドキュメント {#related-docs}

- [はじめに・対応バージョン](/docs/)
- [インストール](/docs/getting-started/installation)
- [更新履歴](/docs/changelog)

<span id="対象となる開発版" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"対象となる開発版": "/docs/preview#topics"}} to="/docs/preview#topics" label="関連する仕様・操作へ" />
