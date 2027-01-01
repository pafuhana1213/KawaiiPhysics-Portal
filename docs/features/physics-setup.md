---
sidebar_position: 2
title: "揺れ方の調整"
---

# 揺れ方の調整

<FeatureLead audience="アーティスト・TA向け" sample="02_PhysicsSettings（展示 2.1〜2.11）">
基本の3パラメータ（Damping / Stiffness / Radius）から、キャラ移動の追従、角度制限、瞬間移動への対策まで、狙いどおりの揺れ方を作る調整ガイドです。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '髪や服がいつまでも揺れ続ける、または硬すぎて動きが出ない',
      solution: 'Damping（収まりやすさ）と Stiffness（元の形への戻りやすさ）の組み合わせで理想の質感に調整します',
    },
    {
      problem: 'キャラクターの移動や回転で揺れが暴れすぎる、特定の方向だけに曲げたい',
      solution: 'World Damping / SkelCompMoveScale で移動の反映度を抑え、Limit Angle（Cone / Per Axis）で可動域を制限します',
    },
    {
      problem: 'ワープやリスポーンの瞬間に、髪やスカートが大きく吹き飛んでしまう',
      solution: 'Teleport しきい値を設定し、1フレームの大きな移動・回転を揺れに反映しないようにします',
    },
  ]}
/>

## 1. Damping（減衰）— 揺れの収まりやすさ

ボーンの動きを徐々に収束させます。**大きいほど早く止まり、小さいほど長く揺れ続けます。**

<ParamMeta type="float" defaultValue="0.1" range="目安: 0.1〜0.3" category="Physics Settings" />

<DocVideo
  src="/video/sample/damping.mp4"
  poster="/video/sample/damping.jpg"
  alt="Damping 0.02、0.1、0.5のキャラクターが同じ動きで走り、0.02のツインテールだけが左右に大きく跳ねる録画"
  caption="公式サンプル展示 2.1：左（0.02）は髪が大きく跳ね続け、右（0.5）は揺れがすぐに収まります。"
/>

- **大きくする**：早く止まる（落ち着いた重い動き）
- **小さくする**：長く揺れ続ける（軽くよく動く）

## 2. Stiffness（剛性）— 元ポーズへの戻りやすさ

元のアニメーションポーズに戻ろうとする力です。<strong>大きいほど硬く（元の形を保つ）、小さいほど柔らかく（大きく揺れる）</strong>なります。

<ParamMeta type="float" defaultValue="0.05" range="目安: 0.05〜0.2" category="Physics Settings" />

<DocVideo
  src="/video/sample/stiffness.mp4"
  poster="/video/sample/stiffness.jpg"
  alt="Stiffness 0、0.05、0.3のキャラクターが同じ動きで走り、値が大きいほど髪が元の形を保つ録画"
  caption="公式サンプル展示 2.2：左（0）から右（0.3）へ値が大きいほど、髪が元のポーズを保ちます。"
/>

- **大きくする**：硬く、揺れ幅が小さい
- **小さくする**：柔らかく、揺れ幅が大きい

## 3. Radius（半径）— コリジョンの太さ

各ボーンがコリジョンと判定する際の半径（ぶつかる太さ）です。

<ParamMeta type="float" defaultValue="3.0 cm" category="Physics Settings" />

![Radius値の比較](/img/generated/radius-concept.svg)

*概念図です。実際の動作はコリジョン配置やパラメータにより異なります。*

- **大きくする**：コリジョンに早く反応する（太く、貫通しにくい）
- **小さくする**：細い隙間に入りやすく、すり抜けやすい

## 4. キャラクター移動の反映（World Damping / Move Scale） {#world-damping}

キャラクター（`SkeletalMeshComponent`）が移動・回転したとき、その動きによる揺れをどれだけ抑えるかを調整します。**大きいほど移動しても揺れにくく**、`1.0` で完全追従（揺れなし）、`0.0` で移動をすべて揺れに反映します。

<ParamMeta type="float" defaultValue="0.8" range="0.0〜1.0" category="Physics Settings" />

<DocVideo
  src="/video/sample/world-damping-location.mp4"
  poster="/video/sample/world-damping-location.jpg"
  alt="吊り下げ位置が同じ動きで左右に往復し、WorldDampingLocation 0の鎖は吊り下げ位置より上まで振り上がり、0.8の鎖は少し遅れて傾き、1の鎖は真下に垂れたまま追従する録画"
  caption="公式サンプル展示 2.3：左（0）は大きく振り上がり、中央（デフォルト 0.8）は適度に遅れて揺れ、右（1）は真下に垂れたまま追従します。"
/>

回転に対しても同じ仕組みで `WorldDampingRotation`（デフォルト `0.8`）が働きます。

### 軸ごとに移動の効きを変える（SkelCompMoveScale）

コンポーネント空間の軸（X / Y / Z）ごとに、移動を揺れへ反映する倍率を指定できます。`0` にした軸の移動は無視されます。

<DocVideo
  src="/video/sample/skel-comp-move-scale.mp4"
  poster="/video/sample/skel-comp-move-scale.jpg"
  alt="吊り下げ位置が左右に往復し、SkelCompMoveScaleのYが0の鎖は真下に垂れたまま、デフォルトの鎖は揺れ、Yが5の鎖は大きく振り上がる録画"
  caption="公式サンプル展示 2.10：Y 方向の往復に対し、左 (1, 0, 1) は無視、中央 (1, 1, 1) は標準、右 (1, 5, 1) は大きく振り上がります。"
/>

## 角度制限 — 曲がる範囲を決める {#角度制限--曲がる範囲を決める}

揺れすぎを抑えたい場合や、特定の方向へ曲がらないようにしたい場合は、`PhysicsSettings` の `LimitAngleMode` を設定します。

| `LimitAngleMode` | 向いている用途 | 主な設定項目 |
|---|---|---|
| **`Cone`** | 全方向の暴れの抑制 | `LimitAngle` に上限角度を指定（`0` は制限なし） |
| **`Per Axis`** | 蝶番のような一方向の揺れや、片側だけの曲げ制限 | `PerAxisLimitAngle` に軸ごとの Min / Max を指定 |

### Cone（円錐状の制限）

入力ポーズからの曲がりの上限を角度（度）で指定します。`0` のときは制限しません。

<DocVideo
  src="/video/sample/limit-angle.mp4"
  poster="/video/sample/limit-angle.jpg"
  alt="吊り下げ位置が同じ動きで往復し、LimitAngle 0の鎖は横まで振り上がり、10の鎖はほぼ真下で、30の鎖は斜めまで揺れる録画"
  caption="公式サンプル展示 2.5：左（0・制限なし）は横まで振り上がり、中央（10）はほぼ真下、右（30）は斜めまでで止まります。"
/>

### Per Axis（軸ごとの制限）

<VersionBadge>v1.22+</VersionBadge>

<DocVideo
  src="/video/sample/per-axis-limit-angle.mp4"
  poster="/video/sample/per-axis-limit-angle.jpg"
  alt="向きが回転する同じ外力で、Cone 60の鎖は前後左右に回り、ヒンジの鎖は左右にだけ揺れ、片側の鎖は右へ振れて真下で止まる録画"
  caption="公式サンプル展示 2.11：左（Cone 60）は全周に回転、中央（Y ロック・Z ±60）は左右のみ、右（Y ロック・Z 0〜60）は片側のみに揺れます。"
/>

**設定手順**

1. `LimitAngleMode` を `Per Axis` に切り替えます。
2. 止めたい曲げに対応する軸の **ロック** を押します（`Min` と `Max` が `0` になります）。
3. 片側だけ曲げたい軸は、`Min` か `Max` の一方を `0` にします。
4. AnimBP プレビューで制限の境界と向きを確認し、曲がる向きが逆なら符号を反転して `Min` / `Max` を入れ替えます（例: `0〜60` → `-60〜0`）。

:::warning `0` の意味の違いに注意
`Per Axis` の `0` は<strong>ロック（動かない）</strong>を意味し、`Cone` の `LimitAngle = 0`（制限なし）とは逆です。詳しくは [PerAxisLimitAngle](/docs/parameters/physics#peraxislimitangle) を参照してください。
:::

## 瞬間移動で揺れないようにする（Teleport） {#teleport}

ワープやリスポーンでキャラクターが瞬間移動すると、その移動量が揺れに反映されて髪や服が大きく暴れます。1フレームの移動量が `TeleportDistanceThreshold` を超えた場合は、その移動を揺れへ反映しません。

<ParamMeta type="float" defaultValue="300 cm" category="Physics Settings" />

<DocVideo
  src="/video/sample/teleport-distance.mp4"
  poster="/video/sample/teleport-distance.jpg"
  alt="瞬間移動のたびにThreshold 300の鎖は大きく揺れ、50の鎖は真下に垂れたまま揺れない録画"
  caption="公式サンプル展示 2.7：3秒ごとに 120cm 瞬間移動。左（50）は移動を無視して垂れたまま、右（デフォルト 300）は大きく揺れます。"
/>

- **小さくする**：小さな瞬間移動も無視します（通常のダッシュなどまで無視しないよう、1フレームの最大移動量より大きい値にしてください）。
- **回転への対策**：`TeleportRotationThreshold`（度、デフォルト `10`、`0` で無効）が同じ働きをします（公式サンプル展示 2.8）。

<details>
<summary>v1.22.0 でのテレポート判定の変更点（TimeScale / 高フレームレート時）</summary>

v1.22.0 以降、判定には**直前のフレームからの移動量**を使用します。[TimeScale](/docs/parameters/physics#timescale) を小さくしたときや、フレームレートが `TargetFramerate` より高く物理ステップが走らないフレームがあっても、その間に溜まった移動量では判定しません。v1.21 の固定サブステップでは溜まった移動量と比較していたため、通常の旋回でもテレポートと誤判定されるケースがありました。

</details>

## 部位別の出発点レシピ

まずは `Damping` と `Stiffness` で全体の質感を決め、必要に応じてコリジョンやカーブを足していくのがおすすめです。

| 部位 | Damping | Stiffness | 狙い |
|---|---|---|---|
| **髪（ロング）** | 低め（`0.1`） | 低め（`0.05`） | 柔らかくよく揺れる |
| **スカート** | 中（`0.15`） | 中（`0.1`） | 揺れすぎず形を保つ（＋コリジョン） |
| **尻尾** | 中（`0.15`） | 低〜中 | 均一でしなやか |
| **アクセサリー（硬め）** | 高め（`0.3`） | 高め（`0.2`） | 小さく素早く収まる |

:::tip
根元と先端で揺れ方や太さを変えたい場合は、各パラメータを **カーブ** で補正できます（[カーブエディタ](/docs/features/curve-editor)）。
:::

## 関連ページ

- [基本概念](/docs/getting-started/basic-concepts) — 全体像と用語
- [ボーンチェーン設定](/docs/features/bone-chain) — 揺らすボーンの指定
- [カーブエディタ](/docs/features/curve-editor) — 根元〜先端の倍率補正
- [物理パラメータ（リファレンス）](/docs/parameters/physics) — 全パラメータの仕様・型・範囲
