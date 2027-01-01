---
sidebar_position: 9
title: "Bone Subdivision（ボーン細分化）"
---

# Bone Subdivision（ボーン細分化）

<FeatureLead since="v1.21+" audience="アーティスト・TA向け" sample="05_Advanced（展示 5.3）">
実スケルトンを一切変更せず、シミュレーション内部だけでボーン間やチェーン間に仮想ダミーを挿入し、コリジョン判定の解像度を上げて貫通を防ぎます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'ボーン同士の間隔が広いスカートや長い髪で、ボーンとボーンの「間」を脚や障害物がすり抜けてしまう',
      solution: '縦方向の BoneSubdivisionCount で仮想のボーン間ダミーを挿入し、隙間を埋めて貫通を防ぎます',
    },
    {
      problem: 'スカートの縦チェーン同士の隙間から脚が突き抜けてしまう',
      solution: '横方向の BoneConstraintSubdivisionCount（Bridge）で拘束線上にコリジョン点を並べ、面で受け止めます',
    },
    {
      problem: '貫通対策のためにリグのボーン数を増やすと、アニメーション作業や描画負荷が増えてしまう',
      solution: '仮想ダミーは物理計算内部だけで使われ最終出力時に除外されるため、リグやアニメーションに影響しません',
    },
  ]}
/>

<DocVideo
  src="/video/sample/bone-subdivision.mp4"
  poster="/video/sample/bone-subdivision.jpg"
  alt="BoneSubdivisionCount 0の鎖は青い小球をすり抜け、2の鎖は小球に引っかかる録画"
  caption="公式サンプル展示 5.3：左（Count 0）はボーン間の青い球をすり抜けますが、右（Count 2・コリジョン専用）は仮想ダミーで球に当たり折れ曲がります。"
/>

## 縦方向の細分化（ボーン間ダミー）

Details の `Bones > Bone Subdivision` カテゴリで設定します（デフォルトでは AnimGraph ピンは非表示です）。

### `BoneSubdivisionCount`（ダミー分割数）

隣接する実ボーンの間に挿入する仮想ダミーの最小分割数です。`0` で無効になります。まずは **`1〜2`** から試すのがおすすめです。

<ParamMeta type="int32" defaultValue="0（無効）" range="0〜10" category="Bones|Bone Subdivision" />

### `bBoneSubdivisionCollisionOnly`（コリジョン専用）

`BoneSubdivisionCount > 0` のときに編集できます。

<ParamMeta type="bool" defaultValue="true" category="Bones|Bone Subdivision" />

- **`true`（デフォルト・推奨）**：重力や風などの速度積分をスキップし、実ボーン間の補間位置からコリジョン・拘束・角度/平面制限のみに参加します。軽量で、多くの貫通対策はこれで十分です。
- **`false`（フル物理）**：仮想ダミーも速度・重力・風・剛性を含めて計算します。最も自然ですが処理コストが上がります。

:::warning v1.22 での挙動の変更
v1.21.0 では `bBoneSubdivisionCollisionOnly = true` のとき、Stiffness の基準にボーン間ダミーの前ステップ位置を使っていたため、何にも当たっていない鎖でも揺れ方が変わっていました。v1.22 でこの不具合を修正し、設定どおりの Stiffness が効くようになっています。

v1.21.0 で `BoneSubdivisionCount` を `1` 以上にしていたアセットは v1.22 へ更新すると揺れ方が変わるため、必要に応じて Stiffness 等を再調整してください。
:::

### `bBoneSubdivisionDensifyByRadius`（半径による密度補正）

<ParamMeta type="bool" defaultValue="false" category="Bones|Bone Subdivision" />

有効にすると `BoneSubdivisionCount` を最小値として、ボーン間距離がコリジョン半径より広い区間ほど自動でダミーを追加し、隙間なく覆います（1区間あたり最大 50 本。近接区間は最小値のまま）。

:::warning
有効中に `Radius` / `RadiusCurve` を変更した場合、ダミー数の再計算には Animation Blueprint の再コンパイルなどの再初期化が必要なことがあります。
:::

## 横方向の細分化（BoneConstraint Subdivision / Bridge）

スカートなど複数の縦チェーンが並ぶ構成で、**横方向の列と列の隙間**をコリジョン点（bridge dummy）で埋める機能です。`BoneSubdivisionCount` と組み合わせると、布面に 2D グリッド状のコリジョン点が並びます（横方向の拘束ペア設定は [Bone Constraint](/docs/features/bone-constraint) を参照）。

![横方向の細分化（Bridge）の概念図](/img/generated/bridge-subdivision-concept.svg)

*なし（左）では列の隙間から貫通しますが、あり（右）では横方向の拘束線上に bridge dummy が並び、隙間を埋めて防ぎます。*

### `BoneConstraintSubdivisionCount`（横方向分割数）

<ParamMeta type="int32" defaultValue="0（無効）" range="0〜10" category="Bones|Bone Subdivision" />

横方向の Bone Constraint に沿って挿入する bridge dummy の分割数です（`BoneSubdivisionCount` とは独立して動作します）。端点のコリジョン球がすでに重なっている接続（間隔 ≦ 2×半径）には挿入されません。

### `BoneConstraintSubdivisionFeedbackScale`（フィードバック強度）

<ParamMeta type="float" defaultValue="1.0" range="0.0〜2.0" category="Bones|Bone Subdivision" />

bridge dummy が受けたコリジョンの押し出しを、両端の実ボーンへ伝える強さです（`0` で伝達なし、`1.0` で標準）。反発が強すぎる場合は値を下げてください。

:::tip 個別の拘束を細分化から外す
個々の `FModifyBoneConstraint` にある `bExcludeFromSubdivision` を ON にすると、特定の拘束だけ bridge 細分化の対象外にできます。
:::

## デバッグ表示の色分け

エディタのデバッグ描画では、仮想ダミーと実ボーンを色で区別できます。

| 種類 | 色 |
|---|---|
| ボーン間ダミー（inter-bone dummy） | シアン |
| 末端ダミー（tip dummy） | 赤 |
| 実ボーン | 黄 |

## パフォーマンス上の注意 {#パフォーマンス上の注意}

:::warning
ダミーボーンが増えるほどコリジョンや拘束の計算コストも上がります。まずは `BoneSubdivisionCount` を **`1〜2`** の小さい値から試し、必要な場合のみ `bBoneSubdivisionDensifyByRadius` を有効にしてください。

生成数が多すぎる場合は警告ログが出力されます。しきい値は **Project Settings > Plugins > Kawaii Physics** の `Inter-Bone Dummy Warning Threshold`（デフォルト `100`）および `Bridge Dummy Warning Threshold`（デフォルト `200`）で調整でき、`0` で警告を無効化できます（詳しくは [プロジェクト設定](/docs/advanced/project-settings#performance-warnings)）。
:::

<details>
<summary>内部仕様と Blueprint ランタイム制御</summary>

### 内部動作

挿入される仮想ダミーは実スケルトンには存在せず（`BoneIndex` が負）、最終ポーズ出力時に自動で除外されます。挿入数はボーン間距離とコリジョン半径から自動補正され、セグメントが重ならないようにクランプされます。

### Blueprint からの制御

ランタイムでは [KawaiiPhysics Library](/docs/api/kawaiiphysics-library) の以下関数から変更できます。

| 関数 | 説明 |
|---|---|
| `Set/Get Bone Subdivision Count` | 縦方向ダミー分割数（変更時に再初期化） |
| `Set/Get Bone Subdivision Collision Only` | コリジョン専用の切り替え |
| `Set/Get Bone Constraint Subdivision Count` | 横方向ダミー分割数（変更時に再初期化） |
| `Set/Get Bone Constraint Subdivision Feedback Scale` | フィードバック強度（即時反映） |

</details>

## 関連ページ

- [Bone Constraint（ボーン間拘束）](/docs/features/bone-constraint)
- [コリジョン設定](/docs/features/collision-setup)
- [Sync Bone](/docs/features/sync-bone)
- [リミットパラメータ](/docs/parameters/limits)
- [パフォーマンス最適化](/docs/advanced/performance)
- [プロジェクト設定](/docs/advanced/project-settings)
