---
sidebar_position: 6
title: "コンソールコマンド / 変数"
description: "KawaiiPhysicsのコンソール変数（CVar）、ダンプコマンド（p.KawaiiPhysics.DumpNodes）、およびstat Anim計測のリファレンス。"
---

# コンソールコマンド / 変数

<FeatureLead audience="リファレンス">
KawaiiPhysics が提供するコンソール変数（<code>a.AnimNode.KawaiiPhysics.*</code>）、ノード状態のダンプコマンド、および <code>stat Anim</code> 統計計測の仕様一覧です。デバッグ表示の使い方は <Link to="/docs/advanced/debugging">デバッグガイド</Link>、計測手順は <Link to="/docs/advanced/performance">パフォーマンス最適化</Link> をご覧ください。
</FeatureLead>

[AnimNode_KawaiiPhysics.cpp（CVar定義）](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Private/AnimNode_KawaiiPhysics.cpp) / [AnimNode_KawaiiPhysics.h（デバッグCVar宣言）](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## 全 CVar・コマンド早見表

| 名前 | 種別 / 対象ビルド | 型 | デフォルト | 役割 |
|---|---|---|---|---|
| `a.AnimNode.KawaiiPhysics.Enable` | Debug (`ENABLE_ANIM_DEBUG`) | `bool` | `true` | 全 KawaiiPhysics ノードのシミュレーション有効/無効 |
| `a.AnimNode.KawaiiPhysics.Debug` | Debug (`ENABLE_ANIM_DEBUG`) | `bool` | `false` | ボーンチェーン・外力などのビジュアルデバッグ描画 |
| `a.AnimNode.KawaiiPhysics.DebugDrawThickness` | Debug (`ENABLE_ANIM_DEBUG`) | `float` | `1.0` | デバッグ描画の線幅（`0` 以下で最細線） |
| `p.KawaiiPhysics.DumpNodes` <VersionBadge>v1.22+</VersionBadge> | コマンド（非 Shipping） | — | — | 実行中ノードの主な設定をログへ出力 |
| `a.AnimNode.KawaiiPhysics.UseBoneContainerRefSkeletonWhenInit` | 初期化 | `bool` | `true` | `InitModifyBones` で BoneContainer 側の RefSkeleton を参照（[#174](https://github.com/pafuhana1213/KawaiiPhysics/issues/174) 対応） |
| `a.AnimNode.KawaiiPhysics.Gravity.LegacyCharacterGravityScaleSign` <VersionBadge>v1.22+</VersionBadge> | 外力互換（移行用） | `bool` | `false` | `bUseCharacterGravityScale` の向きを v1.21 以前の挙動へ戻す（将来削除予定） |
| `a.AnimNode.KawaiiPhysics.SharedCollision.ReadMaxAge` | Shared Collision | `int32` | `10` | `ReadMerged` の鮮度判定フレーム数（これより古い公開データを除外） |
| `a.AnimNode.KawaiiPhysics.SharedCollision.CleanupMaxAge` | Shared Collision | `int32` | `60` | 未使用スロットを完全解放するまでの猶予フレーム数 |
| `a.AnimNode.KawaiiPhysics.SharedCollision.InitRetryThreshold` | Shared Collision | `int32` | `60` | Target 初期化リトライ継続時に警告ログを出すまでの回数 |
| `a.AnimNode.KawaiiPhysics.SharedCollision.InitRetryThrottleInterval` | Shared Collision | `int32` | `60` | しきい値到達後のリトライ間引き間隔（フレーム） |
| `a.AnimNode.KawaiiPhysics.SharedCollision.CleanupInterval` | Shared Collision | `float` | `1.0` | クリーンアップ処理の実行間隔（秒） |
| `stat Anim` | UE 標準統計 | — | — | `STATGROUP_Anim` 内の `KawaiiPhysics_*` 負荷を表示 |

---

## 設定方法

<Tabs>
<TabItem value="console" label="コンソール実行" default>

エディタ / ゲーム内コンソール（`@` または `~` キー）から実行します。値を省略すると現在値とヘルプが表示されます。

```bash
# シミュレーションを一時停止して元アニメーションと比較
a.AnimNode.KawaiiPhysics.Enable 0

# デバッグ描画を有効化し、線を太くする
a.AnimNode.KawaiiPhysics.Debug 1
a.AnimNode.KawaiiPhysics.DebugDrawThickness 2.0

# 現在値の確認
a.AnimNode.KawaiiPhysics.Debug
```

</TabItem>
<TabItem value="ini" label="DefaultEngine.ini">

起動時に値を固定したい場合は `Config/DefaultEngine.ini` の `[ConsoleVariables]` セクションへ記述します。

```ini
[ConsoleVariables]
a.AnimNode.KawaiiPhysics.SharedCollision.ReadMaxAge=15
```

</TabItem>
<TabItem value="cli" label="コマンドライン引数">

実行時のコマンドライン引数からも指定できます。

```bash
YourGame.exe -ExecCmds="a.AnimNode.KawaiiPhysics.Debug 1"
```

</TabItem>
</Tabs>

---

## カテゴリ別の詳細・注意点

### デバッグ系 CVar と DumpNodes コマンド

:::warning ビルド構成に注意
`Enable` / `Debug` / `DebugDrawThickness` は `ENABLE_ANIM_DEBUG` が有効なビルド（Editor / Development / DebugGame）でのみ登録されます。**Shipping / Test ビルドでは存在しません。**
関数を実行する「コンソールコマンド」は `p.KawaiiPhysics.DumpNodes`（Shipping ビルド不可）のみで、その他はすべて値を読み書きするコンソール**変数**です。
:::

デバッグ描画の対象は GameplayTag で絞り込めます。詳しくは [デバッグ（GameplayTag フィルタリング）](/docs/advanced/debugging#gameplaytag-filtering) を参照してください。

### 初期化・外力互換用 CVar

- `UseBoneContainerRefSkeletonWhenInit`：`true`（デフォルト）で `BoneContainer` 側の RefSkeleton を参照し、`false` で旧来の挙動へ戻します。
- `Gravity.LegacyCharacterGravityScaleSign`：`true` にすると [Gravity 外力](/docs/features/external-force-presets#gravity-v122) の `bUseCharacterGravityScale` が上向きにかかっていた v1.21 以前の挙動へ戻します。移行用の一時的な設定であり、将来のバージョンで削除予定です。

### Shared Collision 系 CVar

[Shared Collision](/docs/features/shared-collision) の鮮度管理・クリーンアップ・誤タグ設定時のリトライ間引きを調整します。

:::tip URO / LOD 併用時のポイント
URO（Update Rate Optimization）や LOD で評価が間引かれると Source の公開間隔が空きます。間引き中でも直近データを使い続けたい場合は `ReadMaxAge` を大きめに設定してください。
:::

### 統計コマンド（stat）

KawaiiPhysics の統計項目は独立グループではなく UE 標準の `STATGROUP_Anim` に登録されています。コンソールで `stat Anim` を実行し、`KawaiiPhysics_` で始まる項目を確認してください。詳しい調査手順は [パフォーマンス最適化](/docs/advanced/performance) を参照してください。
