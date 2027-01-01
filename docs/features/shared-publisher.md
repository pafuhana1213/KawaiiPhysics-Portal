---
title: "Kawaii Physics Shared Publisher"
description: "1つの Publisher ノードで風や周囲の Simple World Collision をまとめて管理し、複数の KawaiiPhysics ノードへ配信するガイド。"
---

import LegacyReference from '@site/src/components/LegacyReference';
import SharedPublisherComparison from '@site/src/components/SharedPublisherComparison';

# Kawaii Physics Shared Publisher

<FeatureLead id="when-to-use" since="v1.22+" experimental audience="アーティスト・TA・プログラマー向け" sample="04_Forces（展示 4.14）">
1つの Publisher ノードで風（Procedural Wind）や周囲の当たり判定（Simple World Collision）をまとめて管理し、同じキャラクター内の複数メッシュへ配信します。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '髪・服・マントが別メッシュに分かれており、風向きや強さを変えるたびに全ノードを修正するのが大変',
      solution: 'Publisher 1箇所で共通の風を設定して配信。各ノードは「髪は柔らかく、マントは重く」など物理の質感だけ調整できます',
    },
    {
      problem: '複数メッシュがそれぞれ周囲の壁や家具を収集してしまい、設定の同期や処理負荷がかさむ',
      solution: 'Publisher が Simple World Collision を1回だけ収集し、参加メッシュ全員へ結果を共有できます',
    },
    {
      problem: '共有設定が別キャラクターにまで意図せず伝わってしまうのが心配',
      solution: '同じ Actor ファミリー内かつ GameplayTag が完全一致するノード間だけで安全に共有されます',
    },
  ]}
/>

:::warning 実験的機能（Experimental）
Kawaii Physics Shared Publisher は v1.22 では実験的機能であり、今後のバージョンで設定や挙動が変わる可能性があります。エディタではノードタイトルおよび以下の受け取り側（Consumer）プロパティに「(Experimental)」と表示されます。

- Simple World Collision：`Source`（収集元）、`Shared Tag`（共有タグ）
- Procedural Wind：`Wind Source`（風の計算元）、`Shared Wind Tag`（共有Windタグ）
- Trigger Gust Notify：`Gust Target`、`Shared Publisher Tag`
:::

<SharedPublisherComparison locale="ja" />

![AnimGraphのShared Publisherノード。タイトルはKawaii Physics Shared Publisher (Experimental)で、その下に共有グループタグのKawaiiPhysics.Shared.Defaultが表示され、ノードの下端に青いNOTEの帯がある。出力はOutput Poseにつながっている](/img/editor/shared-publisher-node-ja.webp)

*公式サンプル展示 4.14（`ABP_04_14_Publisher`）：Output Pose の直前に置いた Shared Publisher ノード。青い帯は実験的機能であることを示すコンパイル通知です。*

## 共有するための2つの条件 {#details-initial-requirements}

- **同じ Actor ファミリーに属すること**：Actor のアタッチ親（なければ親 Actor）をたどった最上位ルートで識別されます。タグが一致しても別 Actor ファミリーとは共有されません。
- **常に更新される AnimGraph の枝に Publisher を置くこと**：Blend Weight が 0 の枝や非アクティブ State では Update が走らず、配信が止まります。

手動で配置した体コリジョン形状を別ノードへ渡したい場合は、本機能ではなく [Shared Collision](/docs/features/shared-collision) を使用してください。

## 4ステップで配置する {#details-initial-setup}

1. 本体メッシュの Post Process AnimBP、または Output Pose 直前の常に更新される幹に **Kawaii Physics Shared Publisher** ノードを1つ配置します。
2. Publisher の `Shared Group Tag`（デフォルト `KawaiiPhysics.Shared.Default`）を決めます。同じファミリー・同じタグの Publisher は**1つだけ**にしてください。
3. **コリジョンを受け取る側**：Simple World Collision を有効にし、`Source` を `Shared` または `Auto`、`Shared Tag` を Publisher と同じタグにします。
4. **風を受け取る側**：Procedural Wind を追加し、`Wind Source` を `Shared` または `Auto`、`Shared Wind Tag` を Publisher と同じタグにします。

![Shared PublisherノードのDetails。プレビュー状態はpublish 中: KawaiiPhysics.Shared.Default / シリアル 2,140 / Simple World Collision の受け手 0で、消費側を検索ボタン、有効、共有グループタグ、シンプルワールドコリジョン、Wind Scopeボタン、共有Wind、風プリセットDataAsset、風プリセットタグが並び、警告カテゴリに実験段階のクラスを使用と表示されている](/img/editor/shared-publisher-details-ja.webp)

*公式サンプル展示 4.14（`ABP_04_14_Publisher`）の Details。風だけを共有しているため「Simple World Collision の受け手」は 0 のままですが、シリアルが増えていれば風は正常に配信されています。*

### タグの照合ルール {#tags}

受け取り側のタグは、Publisher の `Shared Group Tag` と**完全一致**で照合されます（親タグでは一致しません。例：Publisher が `KawaiiPhysics.Shared.Default` のとき、受け取り側が `KawaiiPhysics.Shared` では共有不可）。

| 設定する場所 | プロパティ | 役割 |
|---|---|---|
| Publisher | `Shared Group Tag`（共有グループタグ） | 配信グループの識別子（Publisher 側で有効なタグはこれのみ） |
| コリジョン受け取り側（Kawaii Physics ノード） | Simple World Collision の `Shared Tag` | 受け取る Publisher を共有グループタグで指定 |
| 風の受け取り側（Procedural Wind） | `Shared Wind Tag`（共有Windタグ） | 受け取る Publisher を共有グループタグで指定（Publisher 側では不使用） |

![Kawaii PhysicsノードのDetailsの検索欄に(Experimental)と入力した状態。コリジョン > シンプルワールドコリジョンに収集元 (Experimental)と共有タグ (Experimental)、External ForcesのProcedural Windに風の計算元 (Experimental)がShared、共有Windタグ (Experimental)がKawaiiPhysics.Shared.Defaultで並んでいる](/img/editor/shared-publisher-consumer-details-ja.webp)

*公式サンプル展示 4.14（`ABP_04_14_Consumer`）：風の計算元を `Shared`、共有Windタグを Publisher と一致させています。*

### 公式サンプル {#sample}

公式サンプル `04_Forces` の展示 4.14 で試せます。`ABP_04_14_Publisher` の風向きを変えると、風を受け取る `ABP_04_14_Consumer` にも連動します（この展示では風のみを共有し、Simple World Collision の収集は無効にしています）。

## どこで何を調整するか {#tuning}

| 作りたい変化 | 調整する場所 |
|---|---|
| 髪と服に共通する風向き・強さを変える | Publisher の `Shared Wind` |
| 髪を柔らかく、マントを重く見せる | 各 Kawaii Physics ノードの物理設定 |
| 周囲の当たり判定を集める範囲や対象をそろえる | Publisher の `Simple World Collision` |

### 周辺コリジョンの共有 {#details-collision-sharing}

収集間隔・対象 Object Types・収集半径・Convex・地面・SkeletalMesh の扱いは、すべて Publisher 側の `Simple World Collision` で設定します。共有中は受け取り側の同名設定は無視され、`Auto` が Local へフォールバックしたときだけ使われます。

| Publisher の設定 | デフォルト | 用途 |
|---|---|---|
| `Enabled`（Simple World Collision 内） | `true` | コリジョン共有の有効化 |
| `Gather Scope` | `ActorFamily` | 同じ共有グループの全メッシュ Bounds を合成（`SkeletalMeshComponent` 指定時は Publisher メッシュのみ） |
| `Gather Interval` | `0.2` 秒 | 新しい対象の収集間隔（`0` で毎フレーム） |
| `Object Types` | 空 | 収集対象の Object Types（空時は `WorldStatic` と `WorldDynamic`） |
| `Override Gather Radius` / `Gather Radius` | `false` / `200cm` | 自動 Bounds 範囲の代わりに使う収集半径 |
| `Override Collision Channel` / `Collision Channel` | `false` / `Pawn` | 判定用 Collision Channel の上書き（無効時は所有メッシュの ObjectType で Block 応答を判定） |
| `Gather Family Members` | `false` | 同じファミリー内の参加メッシュ同士の収集 |
| `Skeletal Mesh Collision` | `None` | 周囲 SkeletalMesh の形状扱い（`None` / `Bounding Box` / `Physics Asset`） |

<details>
<summary>同じファミリー内のメッシュ同士を衝突させるときの条件</summary>

`Gather Family Members` を有効にし、`Object Types` に `Pawn` を含めたうえで `Skeletal Mesh Collision` を選択します。対象が問い合わせ側の Collision Channel に対して `Block` 応答することも必要です。各受け取り側は自分自身のメッシュ形状を自動で除外します。

</details>

### 風の共有 {#details-wind-sharing}

Publisher の `Shared Wind` は、風方向から `Random Force Period` までの13項目に加えて、風の位相クロックと実行中の突風（最大8件）を配信します。受け取り側では `Phase Offset`・`Seed`・`Enabled`・ボーンフィルタ・空間設定がそのまま活きます。

| 受け取り側の `Source` | Publisher 不在時のコリジョン | Publisher 不在時の風 |
|---|---|---|
| `Local` | 自身で収集 | 自身で計算 |
| `Shared` | 押し出しなし | ローカル積算で継続 |
| `Auto` | Local へフォールバック | Local へフォールバック |

:::note Publisher の `Enabled = false` は「不在」ではありません
Publisher が存在したまま `Enabled = false` の場合も生存通知は継続し、「コリジョン押し出しなし・風 0」が無効状態として共有されます。そのため `Auto` が勝手に Local へフォールバックして有効になることはありません。
:::

<details>
<summary>風の位相クロック・TimeScale・プリセット適用の詳しい仕様</summary>

- **位相クロックと `Time Scale`**：共有中の風の位相は Publisher とそろえるためワールドのゲーム時刻と Publisher 側 `Shared Wind` の `Time Scale` で進みます。受け取り側の Procedural Wind の `Time Scale` やノードの [TimeScale](/docs/parameters/physics#timescale) を変えても位相の進み方は変わりません（力をボーンへ加える物理積分自体は各ノードの物理時間で進みます）。
- **無効時の停止**：Publisher 自体の `Enabled` または `Shared Wind` の `Enabled` が無効な間は、受け取り側の風は 0 になり、位相クロックも停止します。
- **初期化時の風プリセット**：`Wind Preset Data Asset` と `Wind Preset Tag` を指定すると、初期化・再初期化時にプリセットの11項目に加えて Publisher 側 `Shared Wind` の `Enabled=true` と `TimeScale=1` も設定されます（通常のランタイム風プリセット API はこの2項目を保持するため適用範囲が異なります）。詳細は [風プリセット](/docs/features/procedural-wind#wind-presets) を参照してください。

</details>

## ランタイム制御・診断 {#runtime-control}

- 共有設定や突風の動的変更：[UKawaiiPhysicsLibrary（Publisher ランタイム制御）](/docs/api/transient-effects#publisher-runtime-control)
- 実行中の共有状態の診断：[GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics)

## 関連するUE公式ドキュメント {#ue-docs}

- [Gameplay Tags（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-gameplay-tags-in-unreal-engine) — タグ辞書への登録と階層構造（UE 5.8; English）

<span id="prerequisites" hidden />
<span id="setup" hidden />
<span id="common-pitfalls" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"prerequisites": "/docs/features/shared-publisher#details-initial-requirements", "setup": "/docs/features/shared-publisher#details-initial-setup", "common-pitfalls": "/docs/features/shared-publisher#details-initial-requirements"}} to="/docs/features/shared-publisher#details-initial-requirements" label="関連する仕様・操作へ" />
