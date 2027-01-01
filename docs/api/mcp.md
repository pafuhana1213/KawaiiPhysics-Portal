---
title: "KawaiiPhysicsToolset"
description: "UE 5.8のUnreal MCPを通じて、KawaiiPhysicsの様々な作業をAIアシスタントに依頼する方法。"
---

import McpWorkflowFigure from '@site/src/components/McpWorkflowFigure';
import LegacyReference from '@site/src/components/LegacyReference';

# KawaiiPhysicsToolset

<FeatureLead since="v1.22.0+" experimental audience="AI 連携 / MCP リファレンス">
<strong>KawaiiPhysicsToolset</strong> は、UE 5.8 の Unreal MCP を介してノード設定調整・プリセット一括適用・PIE 診断/記録を AI アシスタント（Claude Code や Codex 等）へ依頼するためのツールセットです。Unreal MCP は実験的機能（Experimental）です。
</FeatureLead>

<McpWorkflowFigure locale="ja" />

## AI への依頼例（やりたいこと別） {#request-examples}

プロジェクト内の対象を指定して、自然言語で次のように依頼できます。

| 作業 | 依頼例 |
|---|---|
| Animation Blueprint（AnimBP）の新規作成 | 「指定の Skeleton と対応する Animation Sequence を使い、指定の保存先・名前で AnimBP を新規作成してください。髪の Root Bone を指定して KawaiiPhysics ノードを接続し、Stiffness を 0.3 に設定してコンパイルしてください」 |
| 設定調整 | 「指定した AnimBP の髪ノードの Stiffness を 0.3 に変更し、コンパイルしてください」 |
| プリセット適用 | 「この設定プリセットを、指定した AnimBP のスカートノードに適用してください」 |
| 一括編集 | 「このプリセットの TargetTags に一致するプロジェクト内ノードへ、設定を一括反映してください」 |
| 診断・記録 | 「PIE 中の指定キャラクターの髪ボーンを 120 フレーム記録し、移動範囲とフレーム間の移動量をまとめてください」 |

---

## 接続設定 {#details-connection}

1. UE 5.8 対応のサンプルプロジェクトを開きます（別プロジェクトへ移す場合は Unreal MCP と同梱 Python Toolset の構成を確認）。
2. エディタのコンソールで `ModelContextProtocol.StartServer` を実行します。自動起動は **Editor Preferences > General > Model Context Protocol > Auto Start Server** でユーザーごとに設定でき、次回起動時から反映されます。
3. MCP クライアントを `http://127.0.0.1:8000/mcp` へ接続します（公開サンプルの `.mcp.json` に接続設定あり）。
4. クライアントで利用可能なツール一覧を取得し、登録された `KawaiiPhysicsToolset` と `KawaiiPhysicsSetupSkill` の説明を確認します。

---

## 操作メソッドと適用範囲 {#details-toolset}

下表の名前は同梱 Toolset の実装メソッド名です。実際にクライアントから呼び出すツール名・引数は、使用している MCP クライアントが取得したツール一覧とスキーマを確認してください。

| 目的 | 主な実装メソッド | 対象と注意点 |
|---|---|---|
| 既存構成の読み取り | `find_anim_blueprint_assets`, `collect_kawaii_physics_graph_nodes`, `describe_graph_node_settings` | アセット・ノード・設定の読み取り確認 |
| ノードの作成・編集 | `add_kawaii_physics_node`, `add_shared_publisher_node`, `set_graph_node_properties`, `compile_anim_blueprint` | AnimBP の変更（複数属性の変更が途中で失敗した場合、それ以前の変更が残る可能性あり） |
| プリセットの比較・適用 | `get_preset_diff`, `apply_preset_to_graph_node`, `apply_preset_to_project`, `audit_kawaii_physics_nodes` | 比較・監査は読み取り専用、適用は AnimBP 設定の変更 |
| PIE 状態の読み取り | `describe_kawaii_physics_runtime_on_actor`, `describe_kawaii_physics_bones_on_actor`, `get_simple_world_collision_debug_info` | 実行時のノード・ボーン・Simple World Collision 収集状態の読み取り |
| 実行時の揺れ制御 | `start_physics_settings_multiplier_on_actor`, `start_procedural_wind_gust_on_actor`, `stop_transient_external_force_on_actor` | 実行中 Actor の物理挙動の変更 |
| 記録と傾向の解析 | `start_bone_sampler`, `start_collision_penetration_sampler`, `analyze_motion_recording` | 取得したボーンと対応コリジョンを対象とした記録・貫通検出（メッシュ全体は対象外） |
| スカート設定の補助 | `build_ring_bone_constraints`, `set_bone_constraints_data_asset_pairs`, `set_graph_node_radius_by_depth` | ボーン拘束や半径カーブ設定の変更 |
| エディタ設定の変更 | `set_background_cpu_throttle` | バックグラウンド時の CPU 抑制設定の変更 |

関連リファレンス：[UKawaiiPhysicsEditorLibrary](/docs/api/editor-library)（ノード編集基盤） / [UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets) / [Kawaii Node Audit](/docs/features/node-audit) / [GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics)（PIE 実行時情報取得）

## 関連するUE公式ドキュメント {#ue-docs}

- [Unreal MCP in Unreal Editor](https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor) — Unreal MCP の接続設定と Toolset の仕組みを確認できます（UE 5.8）。

<LegacyReference redirect targets={{"first-pass": "/docs/api/mcp#details-toolset", "check-result": "/docs/api/mcp#details-toolset", "details-recording": "/docs/api/mcp#details-toolset"}} to="/docs/api/mcp#details-toolset" label="操作メソッドと適用範囲" />

<span id="artist-start" hidden />
<span id="workflow" hidden />
<span id="troubleshooting" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-start": "/docs/api/mcp#details-connection", "workflow": "/docs/api/mcp#details-toolset", "troubleshooting": "/docs/api/mcp#details-toolset"}} to="/docs/api/mcp#details-connection" label="関連する仕様・操作へ" />
