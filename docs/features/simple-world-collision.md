---
title: "Simple World Collision"
description: "周囲の壁や家具の当たり判定を自動収集し、髪や服の突き抜けを手軽に防ぐ設定ガイド。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# Simple World Collision

<FeatureLead id="when-to-use" since="v1.22+" audience="アーティスト・TA向け" sample="03_Collision（展示 3.9〜3.12）">
レベルの壁・家具・床などが持つ既存の Simple Collision を自動収集し、髪や服が周囲のオブジェクトを突き抜けるのを防ぎます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '廊下の壁際や椅子に座ったとき、髪やスカートの裾が周囲のオブジェクトを突き抜けてしまう',
      solution: '周囲の Static Mesh の形状に沿ってボーンを押し戻し、自然な当たりを再現します',
    },
    {
      problem: 'ステージ上の家具や壁ごとに、手動でコリジョンを配置・調整するのは手間が大きい',
      solution: 'レベル側にもともとある Simple Collision をそのまま自動収集するため、ノード側の ON だけで動きます',
    },
    {
      problem: '従来の World Collision（スイープ判定）は正確だが負荷が高く、常時ONにしにくい',
      solution: '収集済み形状からの押し出しベースで軽量に動作し、床判定や他キャラクターへの当たりにも対応します',
    },
  ]}
/>

<DocVideo
  src="/video/sample/simple-world-collision.mp4"
  poster="/video/sample/simple-world-collision.jpg"
  alt="Simple World CollisionがOFFの鎖は箱をすり抜け、ONの鎖は箱に沿って押し戻される録画"
  caption="公式サンプル展示 3.9：左（OFF）は箱をすり抜け、右（ON）は箱の表面に沿って押し戻されます。"
/>

## 5ステップで有効にする {#基本的な設定}

対象となる壁や家具に **Simple Collision** があり、揺らすメッシュの Object Type に対して **Block** 応答になっていれば、以下の手順だけですぐに機能します。

1. Kawaii Physics ノードの `Collision > Simple World Collision` を開きます。
2. `Use Simple World Collision` を **ON** にします。
3. `Source` が `Local` になっていることを確認します。
4. レベルを再生（PIE）します。
5. キャラクターを箱や壁へゆっくり近づけ、揺れものが表面で押し戻されることを確認します。

### まず覚えておく主な設定 {#details-主な設定と既定値}

| 設定 | デフォルト | 役割と調整の目安 |
|---|---|---|
| `Use Simple World Collision` | `false` | 機能の ON / OFF |
| `Gather Interval` | `0.2` 秒 | 周囲の障害物を探し直す間隔（素早く動く場面で遅れが気になるなら短くする、`0` で毎フレーム） |
| `Override Gather Radius` / `Gather Radius` | `false` / `200cm` | 収集する半径を手動で絞りたいときに ON（通常はメッシュサイズから自動計算でOK） |
| `Ground Collision` | `true` | 床を薄い板として扱い、しゃがみ・寝そべり時の地面突き抜けを防ぐ |
| `Skeletal Mesh Collision` | `None` | 他のキャラクターや動物の体に当てたいときに `Bounding Box` または `Physics Asset` を選択 |

<details>
<summary>その他の設定項目（Source / Object Types / Convex Shape）</summary>

| 設定 | デフォルト | 説明 |
|---|---|---|
| `Source` | `Local` | 収集元。通常は `Local`（このノード自身で収集）。複数メッシュ共有時は `Shared` / `Auto` を使用 |
| `Object Types` | 空 | 収集対象の Object Type。空のままでは `WorldStatic` と `WorldDynamic` が対象 |
| `Convex Shape` | `Convex Hull` | 凸形状（円柱や円錐など）の近似方法。`Convex Hull` / `Bounding Box` / `Bounding Sphere` / `None` から選択 |

</details>

## シーンに合わせた調整

### 反応する距離を絞る（Gather Radius）

通常はメッシュの大きさから収集範囲が自動計算されます。広すぎて不要なオブジェクトまで拾う場合や負荷を抑えたい場合は、`Override Gather Radius` を有効にして距離を絞ります。

<DocVideo
  src="/video/sample/simple-world-collision-gather-radius.mp4"
  poster="/video/sample/simple-world-collision-gather-radius.jpg"
  alt="収集範囲が自動の鎖は障害物に乗り上げ、Gather Radius 30の鎖は障害物をすり抜ける録画"
  caption="公式サンプル展示 3.12：左（シアン）は自動範囲で障害物を検出。右（マゼンタ）は Gather Radius = 30cm に絞っているため範囲外の障害物を無視します。"
/>

### どんな形状に当たるか（Static Mesh / Convex）

Static Mesh に設定された球・箱・カプセル・凸形状（Convex Hull）をそのまま利用できます。

<DocVideo
  src="/video/sample/simple-world-collision-shapes.mp4"
  poster="/video/sample/simple-world-collision-shapes.jpg"
  alt="3本の鎖が球、円柱、円錐の障害物に当たって押し戻される録画"
  caption="公式サンプル展示 3.10：左から球、円柱（Convex）、円錐（Convex）。それぞれの表面に沿って押し戻されます。"
/>

### 他のキャラクターの体にも当てる（Skeletal Mesh Collision）

デフォルト（`None`）では周囲の Skeletal Mesh は無視されます。キャラ同士がすれ違うときに髪や服を当てたい場合は、`Skeletal Mesh Collision` を切り替えます。

- **`Bounding Box`**：キャラ全体を1つの箱として扱う（軽量だが体から少し離れて止まる）
- **`Physics Asset`**：体のボディごとに当たる（精度が高い）

<DocVideo
  src="/video/sample/simple-world-collision-skeletal-mesh.mp4"
  poster="/video/sample/simple-world-collision-skeletal-mesh.jpg"
  alt="None、BoundingBox、PhysicsAssetで鎖の当たり方が変わる録画"
  caption="公式サンプル展示 3.11：左から None（すり抜け）、Bounding Box（箱の位置で停止）、Physics Asset（体に沿って接触）。"
/>

## うまく当たらないときのチェック・制約 {#common-pitfalls}

- **薄い壁や高速移動ですり抜ける場合**：現在位置からの押し出し方式（非スイープ）のため、1フレームで壁を跨ぐほど速いと抜けます。厳密な衝突が必要な場面だけ従来の [World Collision](/docs/parameters/collision#world-collision) を併用してください。
- **Static Mesh に当たらない場合**：対象のコリジョン設定に Simple Collision があり、揺らすメッシュの Object Type に対して **Block** 応答になっているか確認してください（`Overlap` / `Ignore` は収集されません）。
- **Landscape や Complex Collision のみの床**：通常の形状収集の対象外ですが、`Ground Collision` を有効にしていれば床だけは別経路で検出できます。

<details>
<summary>詳しい仕様（Convex フォールバック・地面トレース・PhysicsAsset モードの注意点）</summary>

- **収集対象の更新**：`Object Types` に含まれ、`Block` 応答するコンポーネントだけが収集されます（`Override SkelComp Collision Params` 有効時はその ObjectType を参照）。収集済みコンポーネントの位置は毎フレーム更新されます。
- **Convex Hull のフォールバック**：ハル情報が取得できない場合や、Project Settings の `Max Convex Planes`（デフォルト `64`）を超える場合は、自動で `Bounding Box` へフォールバックします。
- **地面トレースの仕様**：`Ground Collision` が有効で所有 Actor から地面情報を得られない場合、下方向トレースを行います。このトレースでは SkeletalMesh を地面とみなさず、当たった場合は無視して再トレースします（最大8回）。そのため他キャラが地面扱いされることはありません。
- **Physics Asset モードの制約**：周囲 SkeletalMesh のポーズ情報は1フレーム遅れる場合があり、アニメーション由来のボーンスケールは形状サイズへ反映されません。

</details>

## 複数メッシュで共有する（Shared Publisher） {#details-共有と制約}

<VersionBadge variant="experimental">実験的機能（v1.22）</VersionBadge>

髪・上着・スカートなど複数メッシュで同じ周囲コリジョンを使い回したい場合、[Kawaii Physics Shared Publisher](/docs/features/shared-publisher) に収集を1回だけ任せることができます（従来の [Shared Collision](/docs/features/shared-collision) とは別機能です）。

- **`Shared`**：Publisher の収集結果のみを使用（Publisher がない間は押し出さない）
- **`Auto`**：Publisher があれば共有し、なければ `Local` として動作
- **`Shared Tag`**：Publisher 側の `Shared Group Tag` と**完全一致**するタグを指定（親タグでは一致しません。未設定時は `Local` にフォールバック）

:::warning 実験的機能について
Shared Publisher は v1.22 時点では実験的機能であり、今後のバージョンで設定や挙動が変わる可能性があります。エディタでは `Source` と `Shared Tag` に「(Experimental)」と表示されます。
:::

## プログラマー向け：自作 Movement の床情報を渡す {#ground-provider}

標準の `CharacterMovementComponent` を使わず、Mover や自作 Movement で移動と接地判定を行っている場合、**`IKawaiiPhysicsGroundProvider`** を実装すると、すでに調べた床情報をそのまま Simple World Collision へ渡せます（余分な下方向トレースを省けます）。

<DocFigure
  src="/img/generated/artist-ground-flat-transparent.png"
  alt="左は床情報を使う地面Box、右は床なしを明示して地面Boxを除いた状態"
  caption="床あり（左）と床なし（右）の情報を渡した場合のイメージ。空中ジャンプ中など床がない状態も明示できます。"
  maxWidth={420}
/>

<details>
<summary>C++ 実装手順と戻り値の仕様（IKawaiiPhysicsGroundProvider）</summary>

1. Simple World Collision の `Ground Collision` を有効にします。
2. 所有 Actor またはそのコンポーネントに `IKawaiiPhysicsGroundProvider` を実装します（検索は所有 Actor からアタッチ親へ最大8段階たどります）。
3. `GetKawaiiPhysicsGround(SkelComp)` から、移動処理でキャッシュ済みの `FKawaiiPhysicsGroundHit` を返します（毎フレーム呼ばれるため、中で追加トレースを行わないでください）。

| 戻り値 | 動作 |
|---|---|
| `bNoGround = true` | 地面 Box を即座に除去（`bHit` に関係なく CharacterMovement やトレースへフォールバックしない） |
| `bNoGround = false`, `bHit = true` | ワールド空間の `Location` と `Normal` を使用（`Component` は任意） |
| 両方 `false` | 床情報未取得とみなし、CharacterMovement の `CurrentFloor` → 下方向トレースへフォールバック |

※ ジャンプ中などで「床なし」が確定している場合は `bNoGround = true` を返してください（未取得の両方 `false` とは意味が異なります）。Landscape や Complex Collision のみの床も、この経路であれば扱えます。

</details>

## 関連ページ

- [コリジョン設定（体との当たり）](/docs/features/collision-setup)
- [コリジョンパラメータ（リファレンス）](/docs/parameters/collision)
- [公式サンプル（展示 3.9〜3.12）](/docs/getting-started/feature-samples)

## 関連するUE公式ドキュメント {#ue-docs}

- [SimpleとComplexコリジョン](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/simple-versus-complex-collision-in-unreal-engine) — 形状による Simple Collision とポリゴンによる Complex Collision の違い（UE 5.8）

<span id="共有と制約" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"共有と制約": "/docs/features/simple-world-collision#details-共有と制約"}} to="/docs/features/simple-world-collision#details-共有と制約" label="関連する仕様・操作へ" />
