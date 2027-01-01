---
sidebar_position: 7
title: "プロジェクト設定（Project Settings）"
description: "Project Settings > Plugins > Kawaii Physics で管理するプロジェクト共通設定（Fixed Substepping、Performance Warnings 等）のリファレンス。"
---

# プロジェクト設定（Project Settings）

<FeatureLead since="v1.21.0+" audience="リファレンス">
<strong>Project Settings &gt; Plugins &gt; Kawaii Physics</strong>（<code>UKawaiiPhysicsDeveloperSettings</code>）に配置される、プロジェクト内の全 KawaiiPhysics ノードへ共通適用される設定一覧です。固定サブステップの仕組みは <Link to="/docs/advanced/fixed-substepping">Fixed Substepping</Link>、ボーン細分化の負荷対策は <Link to="/docs/features/bone-subdivision">Bone Subdivision</Link> をご覧ください。
</FeatureLead>

[ソースコードを見る（KawaiiPhysicsDeveloperSettings.h）](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/KawaiiPhysicsDeveloperSettings.h)

## 設定早見表

### 本ページで扱う項目（Simulation / Performance Warnings）

| 項目 | INI キー | 型 | デフォルト | 範囲 | 役割 |
|---|---|---|---|---|---|
| [`Use Fixed Substepping`](#use-fixed-substepping) | `bUseFixedSubstepping` | `bool` | `true` | — | 固定タイムステップによるフレームレート非依存化 |
| [`Max Substeps`](#max-substeps) | `MaxSubsteps` | `int32` | `4` | `1〜16` | 1フレームあたりの最大サブステップ数上限 |
| [`Inter-Bone Dummy Warning Threshold`](#inter-bone-dummy-warning-threshold) | `InterBoneDummyWarningThreshold` | `int32` | `100` | `0` 以上 | 縦方向ダミー生成数の警告しきい値（`0` で無効・Editor専用） |
| [`Bridge Dummy Warning Threshold`](#bridge-dummy-warning-threshold) | `BridgeDummyWarningThreshold` | `int32` | `200` | `0` 以上 | 横方向ブリッジダミー生成数の警告しきい値（`0` で無効・Editor専用） |

### 設定画面の全セクション（v1.22.0）

| セクション | 内容 | 詳細 |
|---|---|---|
| シミュレーション | 固定サブステップ設定 | 本ページ |
| Simple World Collision <VersionBadge>v1.22+</VersionBadge> | 収集範囲、フェードイン、距離による間引き、収集上限など | [Simple World Collision](/docs/features/simple-world-collision) |
| エディタ スクリプト処理 <VersionBadge>v1.22+</VersionBadge> | MCP やエディタスクリプトでノード配置する際のコメントと配置間隔 | [UKawaiiPhysicsEditorLibrary](/docs/api/editor-library) |
| Performance Warnings | ダミーボーン数の警告しきい値 | 本ページ |
| Wind Scope <VersionBadge>v1.22+</VersionBadge> | Wind Scope で使う風プリセット | [Wind Scope](/docs/features/wind-scope) |

---

## 設定画面の開き方と保存先

1. エディタ上部メニューから **Edit > Project Settings** を開きます。
2. 左側のカテゴリ一覧から **Plugins > Kawaii Physics** を選択します。

<details>
<summary>設定画面のスクリーンショットと DefaultEngine.ini 保存形式を見る</summary>

![Project Settingsで左の一覧のプラグインからKawaii Physicsを選んだ画面。右側にプラグイン - Kawaii Physicsのページが開き、シミュレーション、Simple World Collision、エディタ スクリプト処理のセクションが並んでいる](/img/editor/project-settings-ja.webp)

*公式サンプルプロジェクトで開いた画面（日本語 UI、すべてデフォルト値）。*

![プラグイン - Kawaii Physicsのページを下へスクロールした画面。Simple World Collision、エディタ スクリプト処理、Performance Warnings、Wind Scopeのセクションの項目が並んでいる](/img/editor/project-settings-sections-ja.webp)

設定は `UDeveloperSettings`（`config = Engine`）として `Config/DefaultEngine.ini` に保存され、バージョン管理やチーム共有が可能です。

```ini
[/Script/KawaiiPhysics.KawaiiPhysicsDeveloperSettings]
bUseFixedSubstepping=True
MaxSubsteps=4
InterBoneDummyWarningThreshold=100
BridgeDummyWarningThreshold=200
```

</details>

---

## Simulation

シミュレーションの時間積分に関する設定です。

### Use Fixed Substepping

<ParamMeta type="bool" defaultValue="true" displayName="bUseFixedSubstepping" category="Simulation" />

シミュレーション全体を固定タイムステップ（`FixedDt = 1 / TargetFramerate`）でサブステップ実行し、フレームレート依存の挙動を解消します。低 fps 時はサブステップ数が増えるため負荷が上がります。仕組みと後方互換性は [Fixed Substepping](/docs/advanced/fixed-substepping) を参照してください。

### Max Substeps

<ParamMeta type="int32" defaultValue="4" range="1〜16" displayName="MaxSubsteps" category="Simulation" />

`Use Fixed Substepping` 有効時のみ編集可能。1フレームあたりの最大サブステップ数です。低 fps・ヒッチ時の暴走（spiral of death）を防ぐ上限で、これを超える分の時間は破棄されます。

---

## Performance Warnings {#performance-warnings}

[Bone Subdivision](/docs/features/bone-subdivision) で生成されるダミーボーンが多すぎる場合に出力ログへ1回警告を出すしきい値です。

:::note エディタ専用設定
この2項目は `WITH_EDITORONLY_DATA` 配下のエディタ専用設定です。警告ログはエディタ / 開発ビルドでの確認用であり、製品ビルドの挙動には影響しません。
:::

### Inter-Bone Dummy Warning Threshold

<ParamMeta type="int32" defaultValue="100" range="0 以上（0で無効）" displayName="InterBoneDummyWarningThreshold" category="Performance Warnings" />

`BoneSubdivisionCount`（縦方向の細分化）で生成されるボーン間ダミーボーン（inter-bone dummy）数の警告しきい値です。

### Bridge Dummy Warning Threshold

<ParamMeta type="int32" defaultValue="200" range="0 以上（0で無効）" displayName="BridgeDummyWarningThreshold" category="Performance Warnings" />

`BoneConstraintSubdivisionCount`（横方向の細分化 / Bridge）で生成されるブリッジ用コリジョン代理ダミーボーン（bridge dummy）数の警告しきい値です。

:::tip
警告が出た場合は、まず `BoneSubdivisionCount` / `BoneConstraintSubdivisionCount` を下げて生成数を抑えるのが基本です。意図的に多くのダミーを使う場合のみ、しきい値を引き上げてください（[Bone Subdivision のパフォーマンス注意](/docs/features/bone-subdivision#パフォーマンス上の注意)）。
:::

## 関連ページ

- [Fixed Substepping（フレームレート非依存化）](/docs/advanced/fixed-substepping)
- [Bone Subdivision（ボーン細分化）](/docs/features/bone-subdivision)
- [コンソールコマンド / 変数](/docs/advanced/console-variables)
- [パフォーマンス最適化](/docs/advanced/performance)
