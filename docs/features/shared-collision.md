---
sidebar_position: 10
title: "Shared Collision（共有コリジョン）"
description: "同一キャラクターや別メッシュの KawaiiPhysics ノード間で、設定済みの体コリジョン形状を共有する仕組みと設定方法。"
---

# Shared Collision（共有コリジョン）

<FeatureLead since="v1.21+" audience="アーティスト・TA・プログラマー向け" sample="05_Advanced（展示 5.7）">
ある KawaiiPhysics ノードで計算した体コリジョン形状（Sphere / Capsule / Box / Plane）を、同一キャラクター内の別メッシュや ChildActor のノードへ共有します。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '髪・上着・スカートなど別メッシュごとに、同じ体コリジョンを重複設定・同期するのが手間',
      solution: '本体側を Source にして1箇所で管理し、衣装側は Target として参照するだけで共有できます',
    },
    {
      problem: '別 SkeletalMeshComponent や ChildActor の揺れものに、キャラクター本体の頭や肩の当たりを効かせたい',
      solution: '同一 Actor ファミリー内で同じ GameplayTag を指定するだけで、別 AnimInstance 間でも連携できます',
    },
    {
      problem: 'Shared Publisher（v1.22+）との違いが分かりにくい',
      solution: '本機能は「ノードに手動設定した体コリジョン形状」の共有専用。壁や風を共有したい場合は Shared Publisher を使います',
    },
  ]}
/>

<DocVideo
  src="/video/sample/shared-collision.mp4"
  poster="/video/sample/shared-collision.jpg"
  alt="走るキャラクターの頭上から垂れた鎖が、キャラクターの頭と肩に当たって沿う録画"
  caption="公式サンプル展示 5.7：別メッシュの鎖（Target）が、同じタグを持つキャラクター側（Source）の頭・肩コリジョンに当たって沿います。"
/>

## 仕組み（Source / Target）

各ノードを **Source（公開側）** または **Target（参照側）** に設定し、`SharedCollisionGroupTag` で紐づけます。共有単位はアタッチ階層の最上位 Actor（Actor ファミリー）なので、親から子、子から親、同一 Actor 上の別 AnimInstance 間でも連携できます。

![Shared Collisionの共有イメージ](/img/generated/shared-collision-concept.svg)

*本体メッシュ（Source）が計算したコリジョンを公開し、衣装メッシュ（Target）が同じ GroupTag で読み取って使用します。*

## 設定手順

1. **公開側（Source）のノード**で `Limits > Shared Collision` を開き、`bSharedCollisionSource`（コリジョンの公開）を **ON** にします。
2. `SharedCollisionGroupTag`（グループタグ）に任意の GameplayTag を設定します。
3. **参照側（Target）のノード**で `bUseSharedCollision`（共有コリジョンの使用）を **ON** にし、同じ `SharedCollisionGroupTag` を設定します。

### 設定項目（`Limits > Shared Collision`）

| プロパティ | 型 | デフォルト | 説明・条件 |
|---|---|---|---|
| `bSharedCollisionSource` | `bool` | `false` | このノードのコリジョンを同一ファミリー内へ公開（Source） |
| `bUseSharedCollision` | `bool` | `false` | Source が公開したコリジョンを使用（Target）。`!bSharedCollisionSource` のときのみ編集可能（排他） |
| `SharedCollisionGroupTag` | `FGameplayTag` | - | 共有グループを識別するタグ（`bSharedCollisionSource \|\| bUseSharedCollision` 時に編集可能） |

:::warning 評価順と1フレーム遅延について
同じ AnimGraph 内で同一フレームの結果を使いたい場合は、**Source ノードを Target ノードより先に評価される位置**へ配置してください。Target が先に評価された場合や別 AnimInstance 間では、Tick 順により直近フレームのデータを読む（1フレーム遅延）ことがあります。
:::

## プログラマー向け：内部仕様・CVar・Blueprint API

<details>
<summary>内部動作と CVar によるチューニング（URO / LOD 対応）</summary>

共有データは `UKawaiiPhysicsSharedCollisionSubsystem`（World 単位の Subsystem）が `(Actor ファミリー root, グループタグ)` 単位で管理します。Source はロックフリーのダブルバッファでワールド空間に公開し、Target は読み取り時に同一グループの全 Source をマージして自身のシミュレーション空間へ変換します。初期化は GameThread（PreUpdate）で行われ、ワーカースレッド並列評価でも安全です。

**コンソール変数（プレフィックス `a.AnimNode.KawaiiPhysics.SharedCollision.`）:**

| CVar | デフォルト | 意味 |
|---|---|---|
| `ReadMaxAge` | `10`（フレーム） | これより古い公開データは読み取り対象外。URO や LOD で評価が間引かれる場合は大きめに調整 |
| `CleanupMaxAge` | `60`（フレーム） | 未使用スロットを完全に解放するまでの猶予フレーム数 |
| `InitRetryThreshold` | `60`（回） | Target 初期化リトライが続いたときに警告ログを出すまでの回数 |
| `CleanupInterval` | `1.0`（秒） | クリーンアップ処理を実行する間隔 |

</details>

<details>
<summary>Blueprint からのランタイム制御（UKawaiiPhysicsLibrary）</summary>

ランタイムで Source / Target / グループタグを切り替えられます（変更は次フレームに安全に再初期化されます）。

| 関数 | 説明 |
|---|---|
| `Set/Get Shared Collision Source` | このノードを Source にするかの設定・取得 |
| `Set/Get Use Shared Collision` | このノードを Target にするかの設定・取得 |
| `Set/Get Shared Collision Group Tag` | グループタグの設定・取得 |

詳しくは [KawaiiPhysics Library](/docs/api/kawaiiphysics-library) を参照してください。

</details>

## サンプル・関連ページ

- **公式サンプル**：`Content/KawaiiPhysicsSample/Examples/05_Advanced` 展示 5.7（v1.21.0 サンプルでは `Samples/4-Advanced/4-9/`）
- [Kawaii Physics Shared Publisher](/docs/features/shared-publisher) — 周囲の壁・家具（Simple World Collision）や風（Procedural Wind）を共有する場合
- [コリジョン設定](/docs/features/collision-setup) / [コリジョンパラメータ](/docs/parameters/collision) / [Data Assets](/docs/features/data-assets)
