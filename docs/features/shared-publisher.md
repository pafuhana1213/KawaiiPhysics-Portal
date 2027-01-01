---
title: "Kawaii Physics Shared Publisher"
---

import LegacyReference from '@site/src/components/LegacyReference';

import SharedPublisherComparison from '@site/src/components/SharedPublisherComparison';

# Kawaii Physics Shared Publisher

:::tip バージョン情報
v1.22.0で追加
:::

:::warning 実験的機能
Kawaii Physics Shared Publisherは、v1.22では実験的な機能（Experimental）として提供されます。今後のバージョンで設定や挙動が変わる可能性があります。

エディタでは、ノードのタイトルおよび以下の受け取り側（Consumer）プロパティの表示名に「(Experimental)」が付きます。

- Simple World Collision: `Source`（収集元）、`Shared Tag`（共有タグ）
- Procedural Wind: `Wind Source`（風の計算元）、`Shared Wind Tag`（共有Windタグ）
- Trigger Gust Notify: `Gust Target`、`Shared Publisher Tag`
:::

![AnimGraphのShared Publisherノード。タイトルはKawaii Physics Shared Publisher (Experimental)で、その下に共有グループタグのKawaiiPhysics.Shared.Defaultが表示され、ノードの下端に青いNOTEの帯がある。出力はOutput Poseにつながっている](/img/editor/shared-publisher-node-ja.webp)

*公式サンプル展示4.14の `ABP_04_14_Publisher` です。Output Poseの直前に置いたShared Publisherノードです。青い帯は、実験的な機能であることを知らせるコンパイル時の通知です。*

## 概要 {#when-to-use}

髪・服・マントが別メッシュの場合、各ノードの風を個別に変更する手間がかかります。Shared Publisherなら共通の風向き・強さを1箇所で設定し、各部位へ渡せます。

<SharedPublisherComparison locale="ja" />

周囲の壁や家具についても、Simple World Collisionの収集設定と結果を共有できます。

## 共有範囲と配信条件 {#details-initial-requirements}

Shared Publisherで設定を共有するには、以下の2つの条件を満たす必要があります。

- 共有したいメッシュが同じActorファミリーに属していること（Actorのアタッチ親、なければ親Actorをたどった最上位ルートで識別されます）。
- Publisherノードを、常に更新されるAnimGraphの枝に配置すること。

タグが一致していても、別のActorファミリーとは共有されません。なお、v1.21以前からある[Shared Collision](/docs/features/shared-collision)は手動で設定したコリジョン形状を別ノードへ渡す機能であり、ここで説明するShared Publisherとは役割が異なります。

## 配置手順 {#details-initial-setup}

1. 本体メッシュのPost Process Animation Blueprint（AnimBP）、またはOutput Pose直前の常に更新される幹へPublisherを1つ配置します。
2. Publisherの `Shared Group Tag`（共有グループタグ）を決めます。デフォルトは `KawaiiPhysics.Shared.Default` です。同じファミリー・同じタグのPublisherは1つだけ配置してください。
3. コリジョンの受け取り側では `Use Simple World Collision`（シンプルワールドコリジョンを使用）を有効にし、`Source`（収集元）を `Shared` または `Auto`、`Shared Tag`（共有タグ）をPublisherの共有グループタグと同じタグにします。
4. 風の受け取り側にProcedural Windを追加し、`Wind Source`（風の計算元）を `Shared` または `Auto`、`Shared Wind Tag`（共有Windタグ）をPublisherの共有グループタグと同じタグにします。

Publisherは **Updateで配信** します。Blend weightが0の枝や非アクティブStateに置くと、ポーズ接続があっても配信が止まります。Publisherの `Enabled` はデフォルトで `true` です。`false` の場合でも生存通知は継続し、受け取り側へ「コリジョン押し出しなし・風0」の状態を配信します。

PublisherのDetailsにあるプレビュー状態（`Preview Status`）の「Simple World Collision の受け手」は、Simple World Collisionの受け取り側だけを数えます。Procedural Windで風を受け取るノードは数に含まれません。風だけを共有している場合は0のままでも、風は正常に配信されています。

![Shared PublisherノードのDetails。プレビュー状態はpublish 中: KawaiiPhysics.Shared.Default / シリアル 2,140 / Simple World Collision の受け手 0で、消費側を検索ボタン、有効、共有グループタグ、シンプルワールドコリジョン、Wind Scopeボタン、共有Wind、風プリセットDataAsset、風プリセットタグが並び、警告カテゴリに実験段階のクラスを使用と表示されている](/img/editor/shared-publisher-details-ja.webp)

*公式サンプル展示4.14の `ABP_04_14_Publisher` のDetailsです。風だけを共有しているため、Simple World Collisionの受け手は0です。シリアルは配信のたびに増えます。*

### タグの役割 {#tags}

タグを設定するプロパティ名は、Publisherと受け取り側で異なります。

| 設定する場所 | プロパティ | 役割 |
|---|---|---|
| Publisher | `Shared Group Tag`（共有グループタグ） | 配信する共有グループの識別子（Publisher側で有効なタグはこの項目のみ） |
| コリジョンの受け取り側（Kawaii Physicsノード） | Simple World Collisionの `Shared Tag`（共有タグ） | 受け取るPublisherを共有グループタグで指定 |
| 風の受け取り側（Procedural Wind） | `Shared Wind Tag`（共有Windタグ） | 受け取るPublisherを共有グループタグで指定 |

受け取り側のタグは、Publisherの共有グループタグと**完全一致**で照合されます。親タグでは一致しません。たとえばPublisherが `KawaiiPhysics.Shared.Default` のとき、受け取り側を `KawaiiPhysics.Shared` にしても共有されません。`Shared Wind Tag` は受け取り側のProcedural Windの設定であり、Publisher側では使われません。Publisherの `Shared Wind` の風を受け取るときも、受け取り側の `Shared Wind Tag` を合わせる相手はPublisherの `Shared Group Tag` です。

![Kawaii PhysicsノードのDetailsの検索欄に(Experimental)と入力した状態。コリジョン > シンプルワールドコリジョンに収集元 (Experimental)と共有タグ (Experimental)、External ForcesのProcedural Windに風の計算元 (Experimental)がShared、共有Windタグ (Experimental)がKawaiiPhysics.Shared.Defaultで並んでいる](/img/editor/shared-publisher-consumer-details-ja.webp)

*公式サンプル展示4.14の `ABP_04_14_Consumer` のDetailsです。風の計算元を `Shared` にして、Publisherの共有グループタグと同じタグを設定しています。Simple World Collisionは使っていないため、収集元と共有タグはグレー表示になっています。*

### サンプル {#sample}

公式サンプルの展示4.14（`04_Forces`）が、Shared Publisherの例です。`ABP_04_14_Publisher` がPublisher、`ABP_04_14_Consumer` が風を受け取る受け取り側（Consumer）です。Publisherの風向きを変えると、受け取り側の風向きも変わります。この展示では風だけを共有し、PublisherのSimple World Collisionの収集は無効にしています。

## 共有設定とノードごとの設定 {#tuning}

| 作りたい変化 | 調整する場所 |
|---|---|
| 髪と服に共通する風向き・強さを変える | Publisherの `Shared Wind` |
| 髪を柔らかく、マントを重く見せる | 各Kawaii Physicsノードの物理設定 |
| 周囲の当たり判定を集める範囲や対象をそろえる | Publisherの `Simple World Collision` |

### 周辺コリジョンの共有 {#details-collision-sharing}

収集間隔や対象Object Types、収集半径のほか、Convex・地面・SkeletalMeshの扱いは、すべてPublisher側の `Simple World Collision` で設定します。共有中は受け取り側の対応する設定が無視され、`Auto` がLocalへフォールバックしたときだけ受け取り側の値が使われます。

| Publisherの設定 | デフォルト | 用途 |
|---|---|---|
| Enabled（Simple World Collision内） | true | コリジョン共有の有効化 |
| Gather Scope | ActorFamily | 同じ共有グループに参加する全メッシュのBoundsを合成（SkeletalMeshComponent指定時はPublisherのメッシュBoundsのみ） |
| Gather Interval | 0.2秒 | 新しい対象の収集間隔（0で毎フレーム） |
| Object Types | 空 | 収集対象のObject Types（空の場合はWorldStaticとWorldDynamic） |
| Override Gather Radius / Gather Radius | false / 200cm | 自動Bounds範囲の代わりに使う収集半径の指定 |
| Override Collision Channel / Collision Channel | false / Pawn | 判定に使うCollision Channelの上書き（無効時は所有メッシュのObjectTypeでBlock応答を判定） |
| Gather Family Members | false | 同じファミリー内の参加メッシュ同士の収集 |
| Skeletal Mesh Collision | None | 周囲のSkeletalMeshに対する形状の扱い（None / Bounding Box / Physics Asset） |

同じファミリー内のメッシュ同士を衝突させる場合は、`Gather Family Members` を有効にし、`Object Types` に `Pawn` を含めたうえで、`Skeletal Mesh Collision` を適切に選びます。各受け取り側は自分自身のメッシュ形状を自動で除外します。なお、対象が問い合わせ側のCollision Channelに対してBlock応答することも必要です。

### 風の共有 {#details-wind-sharing}

Publisherの `Shared Wind` は、風方向から `Random Force Period` までの13項目に加えて、風の位相クロックと実行中の突風（最大8件）を配信します。受け取り側の `Phase Offset`・`Seed`・`Enabled`・ボーンフィルタ・空間設定は、各受け取り側の値がそのまま使われます。共有対象のパラメータを受け取り側だけで変更しても、共有中はPublisherの値が優先されます。

共有中の風の位相クロックは、Publisherの `Shared Wind` の `Time Scale` で進みます。受け取り側のProcedural Windの `Time Scale` は共有中は使われず、Publisherがなくローカルで動作する間だけ効きます。Publisher自体の `Enabled`、または `Shared Wind` の `Enabled` が無効な間は、受け取り側の風は0になり、風の位相クロックも停止します。

共有中の風の位相はPublisherとそろえるため、ワールドのゲーム時刻で進みます。受け取り側ノードの [TimeScale](/docs/parameters/physics#timescale) を変えても、風の位相の進み方は変わりません。一方で、風の力をボーンへ加える処理自体は、ほかの外力と同じく各ノードの物理時間で進みます。

`Wind Preset Data Asset` と `Wind Preset Tag` を設定しておくと、初期化および再初期化のタイミングで指定したプリセットが `Shared Wind` へ適用されます。適用に成功すると、プリセットの11項目に加えてPublisher側の `Shared Wind` の `Enabled=true` と `TimeScale=1` も設定されます（この2項目を保持する通常のランタイム風プリセットAPIとは適用範囲が異なります）。受け取り側の同名プロパティ自体は書き換わりませんが、共有中の風の有効状態と位相クロックにはPublisher側の値が使われます。詳細は[風プリセット](/docs/features/procedural-wind#wind-presets)を参照してください。

| 受け取り側のSource | Publisher不在時のコリジョン | Publisher不在時の風 |
|---|---|---|
| Local | 自身で収集 | 自身で計算 |
| Shared | 押し出しなし | ローカル積算で継続 |
| Auto | Localへフォールバック | Localへフォールバック |

Publisherが存在したまま `Enabled=false` の状態は「不在」と異なります。無効状態が共有されるため、`Auto` のLocalフォールバックで勝手に有効にはなりません。

## ランタイム制御 {#runtime-control}

ゲームイベントから共有設定や突風を動的に変更したい場合は [UKawaiiPhysicsLibrary](/docs/api/transient-effects#publisher-runtime-control) を、実行中の共有状態を調べたい場合は [GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics) を参照してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [Gameplay Tags（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-gameplay-tags-in-unreal-engine) — タグ辞書への登録と階層を確認できます。KawaiiPhysics固有の一致条件は各リファレンスを参照してください。 (UE 5.8; English)

<span id="prerequisites" hidden />
<span id="setup" hidden />
<span id="common-pitfalls" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"prerequisites": "/docs/features/shared-publisher#details-initial-requirements", "setup": "/docs/features/shared-publisher#details-initial-setup", "common-pitfalls": "/docs/features/shared-publisher#details-initial-requirements"}} to="/docs/features/shared-publisher#details-initial-requirements" label="関連する仕様・操作へ" />
