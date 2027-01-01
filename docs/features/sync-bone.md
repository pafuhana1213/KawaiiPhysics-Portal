---
sidebar_position: 6
title: "Sync Bone"
---

# Sync Bone

<FeatureLead since="v1.20+（v1.21 強化）" audience="アーティスト・TA向け" sample="05_Advanced（展示 5.4）">
指定した同期元ボーン（脚など）の移動量を、物理制御下のボーン（スカートなど）へ直接反映させ、コリジョンだけでは防ぎにくい貫通を軽量に軽減します。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '脚を大きく上げたとき、コリジョンだけではスカートが押されきらず脚に埋まってしまう',
      solution: '脚ボーンの移動量をスカートへ直接加算することで、足を上げるとスカートも一緒に持ち上がります',
    },
    {
      problem: 'コリジョンだけで複雑な動きに対応しようとすると、調整の手間と計算コストが大きくなる',
      solution: '参照ポーズからの位置差分を反映する軽量な仕組みのため、コリジョンや Bone Constraint と組み合わせて安定させられます',
    },
    {
      problem: '離れたスカートボーンまで過剰に動いたり、不要な方向への動きまで反映されてしまう',
      solution: '距離減衰・軸ごとの適用方向（ApplyDirection）・長さカーブで影響範囲をピンポイントに絞れます',
    },
  ]}
/>

<DocVideo
  src="/video/sample/sync-bone.mp4"
  poster="/video/sample/sync-bone.jpg"
  alt="Sync Boneなしのスカートは足に押され、Sync Boneありのスカートは足と一緒に持ち上がる録画"
  caption="公式サンプル展示 5.4：右は calf_l / calf_r の動きをスカートへ加えており、足を上げるとスカートも一緒に上がって埋まりにくくなります。"
/>

## 仕組み

同期元ボーンが**参照ポーズから動いた位置の差分**を取得し、適用方向・スケール・距離減衰を考慮して同期先の物理ボーンへ反映します（回転は適用しません）。

```text
足のボーン（同期元 = Bone）
    ↓ 参照ポーズからの位置の差分を取得
[Sync Bone 処理]
    ↓ 適用方向・スケール・距離減衰を考慮して反映
スカートのボーン（同期先 = TargetRoots）
```

## 3ステップで設定する（スカートの足貫通対策）

1. KawaiiPhysics ノードを選択し、`Force` カテゴリの **Sync Bones** 配列に要素を追加します。
2. 同期元ボーン（`Bone`）に脚ボーン（例: `thigh_l` / `thigh_r`）、同期先（`TargetRoots`）に近くのスカートボーン（例: `skirt_front_l_01`、`skirt_side_l_01`）を指定します。
3. **`GlobalScale` を低め（`0.3〜0.5`）** から始め、動きを見ながら少しずつ調整します。

**調整のコツ**

- **`bIncludeChildBones`（デフォルト `true`）**：ON のままにしておくと、指定した `TargetRoots` の子ボーンチェーン全体へまとめて適用されます。
- **`ApplyDirectionX / Y / Z`**：足が外側へ動いたときだけスカートを押し出したい場合など、軸ごとに `Positive` / `Negative` / `None` で方向を限定できます。
- **距離減衰（`bEnableDistanceAttenuation`）**：同期元から遠いボーンへの過剰な影響を抑えたいときに有効にします。

:::warning
`GlobalScale` が高すぎると物理の自然な揺れが損なわれ、不自然な動きになる場合があります。まずは `0.3〜0.5` 程度から調整し、必要に応じて距離減衰を併用してください。
:::

## コリジョン・Bone Constraint との組み合わせ

Sync Bone は軽量で設定しやすい一方、物理的な接触判定は行いません。**コリジョンや Bone Constraint と組み合わせる**ことで、最も自然で破綻しにくいスカート表現になります。

| 方式 | メリット | デメリット |
|---|---|---|
| **コリジョン** | 物理的に正確に押し戻せる | 設定が複雑、計算コストが高い |
| **Sync Bone** | 軽量で設定が簡単、大きな動きに先回りして追従できる | 物理的な正確性は低い |

![Sync Bone + コリジョン比較](/img/features/syncbone-collision-compare.webp)

*Sync Bone とコリジョンを組み合わせた場合の貫通防止効果の比較です。*

![Sync Bone + BoneConstraint + コリジョン](/img/features/syncbone-full-demo.webp)

*Sync Bone・BoneConstraint・コリジョンを組み合わせた構成例です。*

```text
[BoneConstraint] ← スカートのボーン間距離を維持
       ↓
スカートのボーン
       ↑
   [Sync Bone] ← 足の動きを反映（＋コリジョンで最終的な押し戻し）
```

さらに細かい貫通対策が必要な場合は [ボーン細分化（Bone Subdivision）](/docs/features/bone-subdivision) も併用できます。

<details>
<summary>全プロパティ仕様（FKawaiiPhysicsSyncBone / SyncTargetRoot / ApplyDirection / 距離減衰）</summary>

### `FKawaiiPhysicsSyncBone`

| プロパティ | 型 | 説明 |
|---|---|---|
| `Bone` | `FBoneReference` | 同期元のボーン（例: 足のボーン） |
| `TargetRoots` | `TArray<FKawaiiPhysicsSyncTargetRoot>` | 同期先のボーン・チェーン配列 |
| `GlobalScale` | `FVector` | 全体に適用する移動倍率（`0.0〜1.0`、デフォルト `(1, 1, 1)`） |
| `ScaleCurveByDeltaDistance` | `FRuntimeFloatCurve` | 同期元の移動距離に応じたスケールカーブ（X: 移動距離、Y: スケール） |
| `ApplyDirectionX / Y / Z` | `ESyncBoneDirection` | 各軸で適用する移動方向（デフォルト `Both`） |

### `FKawaiiPhysicsSyncTargetRoot`

| プロパティ | 型 | 説明 |
|---|---|---|
| `Bone` | `FBoneReference` | 適用対象のボーン |
| `bIncludeChildBones` | `bool` | 子ボーンもすべて同期先（`ChildTargets`）へ展開するか（デフォルト `true`） |
| `ScaleCurveByBoneLengthRate` | `FRuntimeFloatCurve` | TargetRoot からの長さ割合に応じた影響度カーブ（X: LengthRate、Y: Scale） |

### `ESyncBoneDirection`

| 値 | 説明 |
|---|---|
| `Both` | 両方向の移動を適用（デフォルト） |
| `Positive` | 正方向の移動のみ適用 |
| `Negative` | 負方向の移動のみ適用 |
| `None` | 移動を適用しない |

### 距離減衰（Distance Attenuation）

| プロパティ | 型 | 説明 |
|---|---|---|
| `bEnableDistanceAttenuation` | `bool` | 距離減衰の有効化（デフォルト `false`） |
| `AttenuationInnerRadius` | `float` (cm) | 減衰が発生しない内側の半径（この距離以内はフル適用） |
| `AttenuationOuterRadius` | `float` (cm) | 最大減衰量に達する外側の半径 |
| `MaxAttenuationRate` | `float` | 最大減衰量（`0` で減衰なし、`1` で適用量 `0`） |

```text
距離 ≦ Inner          : 減衰なし（フル適用）
Inner < 距離 < Outer  : 距離に応じて補間
距離 ≧ Outer          : 最大減衰（MaxAttenuationRate）
```

</details>

## 関連ページ

- [コリジョン設定](/docs/features/collision-setup)
- [Bone Constraint（ボーン間拘束）](/docs/features/bone-constraint)
- [Bone Subdivision（ボーン細分化）](/docs/features/bone-subdivision)
- [リミットパラメータ](/docs/parameters/limits)
- [Data Assets](/docs/features/data-assets)
