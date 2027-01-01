---
title: "Simple World Collision"
description: "周囲の壁や家具の当たり判定を使い、髪や衣服の突き抜けを抑える方法。"
---

import LegacyReference from '@site/src/components/LegacyReference';

import DocFigure from '@site/src/components/DocFigure';
import DocVideo from '@site/src/components/DocVideo';

# Simple World Collision

:::tip バージョン情報
v1.22.0で追加
:::

## 概要 {#when-to-use}

廊下で壁に近づいたときや、椅子のそばに立ったとき、髪や裾が周囲のオブジェクトを突き抜けることがあります。キャラクター側に手動で設定するコリジョンだけで周囲の環境まで対応しようとすると、オブジェクトごとに形状を用意・調整する手間が増えてしまいます。

Simple World Collisionは、周囲のオブジェクトが持つSimple Collisionを自動で収集し、髪や服のボーンをその形状の外へ押し戻す機能です。レベル側の当たり判定をそのまま利用できるため、家具や壁のそばでの突き抜けを手軽に抑えられます。

<DocVideo src="/video/sample/simple-world-collision.mp4" poster="/video/sample/simple-world-collision.jpg" alt="Simple World CollisionがOFFの鎖は箱をすり抜け、ONの鎖は箱に沿って押し戻される録画" caption="公式サンプル展示3.9の実機録画。OFF（左）の鎖は箱をすり抜け、ON（右）の鎖は箱の外へ押し戻されます。" />

## 使用方法 {#基本的な設定}

対象オブジェクトにはSimple Collisionと、揺らすメッシュのObject Typeへの`Block`応答が必要です。ノード側で収集するには次のように設定します。

1. Kawaii Physicsノードの `Collision > Simple World Collision` を開きます。
2. `Use Simple World Collision` をオンにします。
3. `Source` を `Local` にします。
4. レベルを再生します。
5. キャラクターを箱へゆっくり近づけます。

### 主な設定とデフォルト {#details-主な設定と既定値}

| 設定 | デフォルト | 意味 |
|------|--------|------|
| Use Simple World Collision | false | この機能の有効化 |
| Source | Local | コリジョンの収集元（Localはこのノード自身で収集） |
| Gather Interval | 0.2秒 | 新しい周辺対象を収集する間隔（0で毎フレーム） |
| Object Types | 空 | 収集対象のObject Types（空の場合はWorldStaticとWorldDynamic） |
| Override Gather Radius | false | 収集半径の上書き（無効時はメッシュのBoundsから自動算出） |
| Gather Radius | 200cm | 半径の上書きが有効な場合に使用する収集半径 |
| Convex Shape | Convex Hull | 凸形状の近似方法（デフォルトは実形状の平面セット） |
| Ground Collision | true | 地面情報を薄いBoxとして取り込む設定 |
| Skeletal Mesh Collision | None | 周囲のSkeletalMeshに対する形状の扱い |

<DocVideo src="/video/sample/simple-world-collision-gather-radius.mp4" poster="/video/sample/simple-world-collision-gather-radius.jpg" alt="揺れる鎖2本のうち、シアンの大きな球で収集範囲を示した自動の鎖はオレンジの障害物に乗り上げ、マゼンタの小さな球で示したGather Radius 30の鎖は障害物をすり抜ける録画" caption="公式サンプル展示3.12の実機録画。半透明の球が収集範囲です。左は収集範囲が自動（メッシュの大きさから算出、シアン）で、障害物が範囲に入るため、鎖が障害物に乗り上げます。右は Override Gather Radius を有効にしてGather Radiusを30cmにしており（マゼンタ）、障害物が範囲外になるので鎖がすり抜けます。" />

`Object Types` に含まれていても、このノードを持つSkeletalMeshComponentのObjectTypeに対して **Block** 応答するコンポーネントだけが収集されます。`Override SkelComp Collision Params` が有効な場合は、そのObjectTypeが使われます。OverlapやIgnoreの対象は収集されません。収集済みコンポーネントの位置は毎フレーム更新されます。

## 収集条件と制約 {#common-pitfalls}

薄い壁や高速移動では通り抜けることがあります。移動経路を調べるSweepではなく、現在の形状から押し出す処理です。必要に応じて[World Collision](/docs/parameters/collision#world-collision)を併用できます。

### Convex Hullと地面 {#details-convex-hullと地面}

<DocVideo src="/video/sample/simple-world-collision-shapes.mp4" poster="/video/sample/simple-world-collision-shapes.jpg" alt="揺れる3本の鎖が、それぞれ球、円柱、円錐の障害物に当たって押し戻される録画" caption="公式サンプル展示3.10の実機録画。StaticMeshのSimple Collisionをそのまま使います。左から球、円柱（Convex）、円錐（Convex）で、鎖がそれぞれの形に沿って押し戻されます。" />

`Convex Shape` は `Convex Hull`、`Bounding Box`、`Bounding Sphere`、`None` から選びます。デフォルトのConvex Hullは実形状の平面セットを使用します。ハル情報が取れない場合や、Project Settingsの `Max Convex Planes`（デフォルト64）を超える場合はBounding Boxへフォールバックします。

LandscapeやComplex Collisionのみのメッシュは、通常の形状収集の対象外です。ただし `Ground Collision` は別経路で処理され、所有Actorの地面情報がない場合には下方向へのトレースで地面を検出します。そのため、`Ground Collision` が有効な場合はトレースが発生することがあります。

地面を探す下方向のトレースでは、SkeletalMeshは地面として扱われません。トレースがSkeletalMeshComponentに当たった場合は、それを無視して再度トレースを行います（最大8回）。したがって、`Skeletal Mesh Collision` が `None`・`Bounding Box`・`Physics Asset` のいずれであっても、ほかのキャラクターが地面として判定されることはありません。`Bounding Box` や `Physics Asset` を選んでいる場合は、SkeletalMeshは地面ではなく通常の形状として別に収集されます。

周囲のSkeletalMeshに当てる場合は `Skeletal Mesh Collision` を `Bounding Box` または `Physics Asset` にします。

<DocVideo src="/video/sample/simple-world-collision-skeletal-mesh.mp4" poster="/video/sample/simple-world-collision-skeletal-mesh.jpg" alt="キャラクター3体の肩の上から垂れた鎖のうち、Noneの鎖は体をすり抜け、BoundingBoxの鎖は体から離れた箱の位置で止まり、PhysicsAssetの鎖は体に沿う録画" caption="公式サンプル展示3.11の実機録画。鎖はキャラクターの肩の上から垂らしています。None（左）は当たらずに体をすり抜けます。BoundingBox（中央）はキャラクター全体を1つの箱で近似するので、鎖が体から離れた位置で止まります。PhysicsAsset（右）はボディごとに当たり、鎖が体に沿います。" />

Physics Assetモードのポーズ情報は1フレーム遅れる場合があり、アニメーション由来のボーンスケールは形状サイズへ反映されません。

## IKawaiiPhysicsGroundProvider {#ground-provider}

自作MovementやMover側ですでに床を調べている場合、服の地面判定にもその情報を使いたい場面があります。Ground Providerは、移動処理が持つ床情報をSimple World Collisionへ渡す入口です。取得済みの結果を使えるため、Provider内で床を調べ直す必要がありません。

1. Simple World Collisionの `Ground Collision` を有効にします。
2. 所有Actorまたはコンポーネントへ `IKawaiiPhysicsGroundProvider` を実装します。
3. `GetKawaiiPhysicsGround` からキャッシュした床情報を返します。

<DocFigure src="/img/generated/artist-ground-flat-transparent.png" alt="左は床情報を使う地面Box、右は床なしを明示して地面Boxを除いた状態" caption="模式図。床ありの情報と、床なしの情報を渡した場合を比べています。" maxWidth={420} />

### 実装仕様と戻り値の扱い {#details-ground-provider}

`IKawaiiPhysicsGroundProvider` はMover・自作Movement Component・Blueprint Pawnなどから、Simple World Collisionの地面情報を供給するインターフェースです。`Ground Collision` を有効にしたうえで、所有Actorまたはそのコンポーネントに実装し、`GetKawaiiPhysicsGround(SkelComp)` から `FKawaiiPhysicsGroundHit` を返します。検索は所有Actorからアタッチ親へ最大8段階進みます。

毎フレーム呼ばれるため、移動処理ですでに取得済みの床情報をキャッシュして返してください。インターフェース内で追加トレースを行う設計は避けてください。Moverの床情報を自動で読み取る専用アダプターではなく、移動側の床情報を返すための実装用インターフェースです。

| 戻り値 | 動作 |
|---|---|
| `bNoGround=true` | 地面Boxを即座に除去します。`bHit` の値に関係なく、CharacterMovementやトレースへフォールバックしません。 |
| `bNoGround=false, bHit=true` | ワールド空間の `Location` と `Normal` を使用します。`Component` の指定は任意です。 |
| 両方false | 床情報が未取得とみなし、CharacterMovementのCurrentFloor、次いで下方向トレースへ進みます。 |

ジャンプや空中移動で「床なし」と判断できる場合は `bNoGround=true` を返します。「床を調べていない」場合の両方falseとは意味が異なります。LandscapeやComplex Collisionのみの床も、地面情報のこの別経路であれば扱えます。

## Local・Shared・Auto {#details-共有と制約}

`Source`（収集元）の `Shared` / `Auto` は、同じActorファミリーの [Kawaii Physics Shared Publisher](/docs/features/shared-publisher) と共有タグを使います。既存の[Shared Collision](/docs/features/shared-collision)のSourceノードとは役割が異なります。

:::warning 実験的機能
Shared Publisherはv1.22では実験的な機能です。今後のバージョンで設定や挙動が変わる可能性があります。エディタでは、Simple World Collisionの `Source` と `Shared Tag` の表示名に「(Experimental)」が付きます。
:::

`Shared Tag`（共有タグ）には、Publisherの `Shared Group Tag`（共有グループタグ）と同じタグを設定します。タグは完全一致で照合され、親タグでは一致しません。

- `Shared`: Publisherの収集結果を使用します。Publisherが存在しない間は押し出しを行いません。
- `Auto`: Publisherがあれば共有し、なければLocalへフォールバックします。
- `Shared` / `Auto` でも `Shared Tag` が未設定（None）のときはLocalとして動作し、開発ビルドでは警告ログが出力されます。
- 共有中の収集設定はPublisher側の値が使われます。

## 関連ページ

- [v1.22の新機能一覧](/docs/preview)
- [コリジョン設定](/docs/features/collision-setup)

## 関連するUE公式ドキュメント {#ue-docs}

- [SimpleとComplexコリジョン](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/simple-versus-complex-collision-in-unreal-engine) — 形状によるSimple CollisionとポリゴンによるComplex Collisionの違いを確認できます。 (UE 5.8)

<span id="共有と制約" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"共有と制約": "/docs/features/simple-world-collision#details-共有と制約"}} to="/docs/features/simple-world-collision#details-共有と制約" label="関連する仕様・操作へ" />
