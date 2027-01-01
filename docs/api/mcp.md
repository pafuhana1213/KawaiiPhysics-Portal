---
title: "KawaiiPhysicsToolset"
description: "UE 5.8のUnreal MCPを通じて、KawaiiPhysicsの様々な作業をAIアシスタントに依頼する方法。"
---

import McpWorkflowFigure from '@site/src/components/McpWorkflowFigure';
import LegacyReference from '@site/src/components/LegacyReference';

# KawaiiPhysicsToolset

:::tip バージョン情報
v1.22.0で追加
:::

**KawaiiPhysicsToolset** は、ノードの設定調整やプリセットの一括適用、実行時の診断・記録をAIアシスタントに依頼するためのツールセットです。UE 5.8のUnreal MCPを介してエディタの操作を提供し、Claude CodeやCodexなどのMCP対応クライアントから文章で指示を出せます。Unreal MCPは実験的機能（Experimental）です。

<McpWorkflowFigure locale="ja" />

## AIへの依頼例 {#request-examples}

プロジェクト内の対象を指定して、たとえば次のように依頼できます。

| 作業 | 依頼例 |
|---|---|
| Animation Blueprint（AnimBP）の新規作成 | 「指定のSkeletonと対応するAnimation Sequenceを使い、指定の保存先・名前でAnimBPを新規作成してください。髪のRoot Boneを指定してKawaiiPhysicsノードを接続し、Stiffnessを0.3に設定してコンパイルしてください」 |
| 設定調整 | 「指定したAnimBPの髪ノードのStiffnessを0.3に変更し、コンパイルしてください」 |
| プリセット適用 | 「この設定プリセットを、指定したAnimBPのスカートノードに適用してください」 |
| 一括編集 | 「このプリセットのTargetTagsに一致するプロジェクト内ノードへ、設定を一括反映してください」 |
| 診断・記録 | 「PIE中の指定キャラクターの髪ボーンを120フレーム記録し、移動範囲とフレーム間の移動量をまとめてください」 |

## 接続設定 {#details-connection}

1. UE 5.8対応のサンプルプロジェクトを開きます。別のプロジェクトへ移す場合は、Unreal MCPと同梱Python Toolsetの構成を確認してください。
2. エディタのコンソールで `ModelContextProtocol.StartServer` を実行します。自動起動は **Editor Preferences > General > Model Context Protocol > Auto Start Server** から設定できます。この設定はユーザーごとに保存され、次回エディタ起動時から反映されます。
3. MCPクライアントを `http://127.0.0.1:8000/mcp` に接続します。公開サンプルの `.mcp.json` に接続設定があります。
4. クライアントで利用可能なツール一覧を取得し、登録された `KawaiiPhysicsToolset` と `KawaiiPhysicsSetupSkill` の説明を確認します。

## 操作メソッドと適用範囲 {#details-toolset}

下表の名前は同梱Toolsetの実装メソッド名です。実際にクライアントから呼び出すツール名や引数は、使用しているMCPクライアントが取得したツール一覧とスキーマを確認してください。

| 目的 | 主な実装メソッド | 対象と注意点 |
|---|---|---|
| 既存構成の読み取り | `find_anim_blueprint_assets`, `collect_kawaii_physics_graph_nodes`, `describe_graph_node_settings` | アセット・ノード・設定の読み取り確認 |
| ノードの作成・編集 | `add_kawaii_physics_node`, `add_shared_publisher_node`, `set_graph_node_properties`, `compile_anim_blueprint` | AnimBPの変更（複数属性の変更が途中で失敗した場合、それ以前の変更が残る可能性あり） |
| プリセットの比較・適用 | `get_preset_diff`, `apply_preset_to_graph_node`, `apply_preset_to_project`, `audit_kawaii_physics_nodes` | 比較・監査は読み取り専用、適用はAnimBP設定の変更 |
| PIE状態の読み取り | `describe_kawaii_physics_runtime_on_actor`, `describe_kawaii_physics_bones_on_actor`, `get_simple_world_collision_debug_info` | 実行時のノード・ボーン・Simple World Collisionの収集状態の読み取り |
| 実行時の揺れ制御 | `start_physics_settings_multiplier_on_actor`, `start_procedural_wind_gust_on_actor`, `stop_transient_external_force_on_actor` | 実行中Actorの物理挙動の変更 |
| 記録と傾向の解析 | `start_bone_sampler`, `start_collision_penetration_sampler`, `analyze_motion_recording` | 取得したボーンと対応コリジョンを対象とした記録・貫通検出（メッシュ全体は対象外） |
| スカート設定の補助 | `build_ring_bone_constraints`, `set_bone_constraints_data_asset_pairs`, `set_graph_node_radius_by_depth` | ボーン拘束や半径カーブ設定の変更 |
| エディタ設定の変更 | `set_background_cpu_throttle` | バックグラウンド時のCPU抑制設定の変更 |

関連リファレンスとして、ノード編集の基盤は[UKawaiiPhysicsEditorLibrary](/docs/api/editor-library)、プリセットの比較・一括適用は[UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets)と[Kawaii Node Audit](/docs/features/node-audit)、PIE中の実行時情報取得は[GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics)を参照してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [Unreal MCP in Unreal Editor](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor) — Unreal MCPの接続設定とToolsetの仕組みを確認できます。 (UE 5.8)

<LegacyReference redirect targets={{"first-pass": "/docs/api/mcp#details-toolset", "check-result": "/docs/api/mcp#details-toolset", "details-recording": "/docs/api/mcp#details-toolset"}} to="/docs/api/mcp#details-toolset" label="操作メソッドと適用範囲" />

<span id="artist-start" hidden />
<span id="workflow" hidden />
<span id="troubleshooting" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-start": "/docs/api/mcp#details-connection", "workflow": "/docs/api/mcp#details-toolset", "troubleshooting": "/docs/api/mcp#details-toolset"}} to="/docs/api/mcp#details-connection" label="関連する仕様・操作へ" />
