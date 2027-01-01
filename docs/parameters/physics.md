---
sidebar_position: 2
title: "物理パラメータ"
description: "KawaiiPhysicsノードの物理・シミュレーション・ボーン・細分化・ウォームアップに関する全パラメータリファレンス。"
---

# 物理パラメータ

<!-- AUTO-GENERATED: このページはソースコードから自動生成されます -->

<FeatureLead audience="リファレンス">
KawaiiPhysics ノードの物理演算・シミュレーション空間・ボーン構成を制御する全パラメータの仕様一覧です。揺れ方の実践的な調整手順は <Link to="/docs/features/physics-setup">揺れ方の調整ガイド</Link> をご覧ください。
</FeatureLead>

[ソースコードを見る（AnimNode_KawaiiPhysics.h）](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

## パラメータ早見表

まずは目的のパラメータを一覧から探し、リンクで詳細へ移動できます。

### Physics Settings（揺れの基本設定）

| パラメータ | 型 | デフォルト | 役割 |
|---|---|---|---|
| [`Damping`](#damping) | `float` | `0.1` | 揺れの収まりやすさ（大きいほど早く止まる） |
| [`Stiffness`](#stiffness) | `float` | `0.05` | 元ポーズへの戻りやすさ（大きいほど硬い） |
| [`WorldDampingLocation`](#worlddampinglocation) | `float` | `0.8` | キャラ移動の反映抑制（`1` で移動で揺れない） |
| [`WorldDampingRotation`](#worlddampingrotation) | `float` | `0.8` | キャラ回転の反映抑制（`1` で回転で揺れない） |
| [`Radius`](#radius) | `float` | `3.0` | コリジョン判定用のボーン半径（UI名: Collision Radius） |
| [`LimitAngleMode`](#limitanglemode) <VersionBadge>v1.22+</VersionBadge> | `Enum` | `Cone` | 角度制限の形状（`Cone` / `Per Axis`） |
| [`LimitAngle`](#limitangle) | `float` | `0.0` | 円錐での回転制限角度（度、`0` は無制限） |
| [`PerAxisLimitAngle`](#peraxislimitangle) <VersionBadge>v1.22+</VersionBadge> | `Struct` | `±30°` | 親ボーン軸ごとの回転制限（`0` はロック） |

### シミュレーション・移動設定

| パラメータ | 型 | デフォルト | 役割 |
|---|---|---|---|
| [`SimulationSpace`](#simulationspace) | `Enum` | `ComponentSpace` | 計算を行う座標系（`Component` / `World` / `BaseBone`） |
| [`SimulationBaseBone`](#simulationbasebone) | `FBoneReference` | — | `BaseBoneSpace` 選択時の基準ボーン |
| [`TargetFramerate`](#targetframerate) | `int32` | `60` | 物理シミュレーションの基準フレームレート |
| [`TimeScale`](#timescale) <VersionBadge>v1.22+</VersionBadge> | `float` | `1.0` | このノードの物理時間だけの倍率（`0.01〜10`） |
| [`TeleportDistanceThreshold`](#teleportdistancethreshold) | `float` | `300.0` | 1フレームの移動量がこれを超えると揺れに反映しない（cm） |
| [`TeleportRotationThreshold`](#teleportrotationthreshold) | `float` | `10.0` | 1フレームの回転量がこれを超えると揺れに反映しない（度） |
| [`PlanarConstraint`](#planarconstraint) | `Enum` | `None` | 親ボーンの指定軸に垂直な平面上へ動きを固定 |
| [`SkelCompMoveScale`](#skelcompmovescale) | `FVector` | `(1, 1, 1)` | コンポーネント移動を揺れへ反映する軸ごとの倍率 |

### ボーン・細分化・ウォームアップ・その他

| パラメータ | 型 | デフォルト | 役割 |
|---|---|---|---|
| [`RootBone`](#rootbone) / [`ExcludeBones`](#excludebones) / [`AdditionalRootBones`](#additionalrootbones) | `FBoneReference` | — | 制御対象ルート・除外ボーン・追加ルート |
| [`DummyBoneLength`](#dummybonelength) | `float` | `0.0` | チェーン末端へ追加する仮想ボーンの長さ |
| [`BoneForwardAxis`](#boneforwardaxis) | `Enum` | `X_Positive` | ボーンの前方向（ダミー配置・角度制限に影響） |
| [`BoneSubdivisionCount`](#bonesubdivisioncount) | `int32` | `0` | ボーン間に挿入する縦方向ダミーの最小分割数（`0〜10`） |
| [`bBoneSubdivisionCollisionOnly`](#bbonesubdivisioncollisiononly) | `bool` | `true` | ボーン間ダミーをコリジョン・制約専用にする（軽量） |
| [`bBoneSubdivisionDensifyByRadius`](#bbonesubdivisiondensifybyradius) | `bool` | `false` | 半径に応じてダミーを自動補間配置（最大50本/区間） |
| [`BoneConstraintSubdivisionCount`](#boneconstraintsubdivisioncount) | `int32` | `0` | 横方向の BoneConstraint に沿った分割数（`0〜10`） |
| [`BoneConstraintSubdivisionFeedbackScale`](#boneconstraintsubdivisionfeedbackscale) | `float` | `1.0` | 横方向ダミーの押し出しを実ボーンへ返す強さ（`0〜2`） |
| [`WarmUpFrames`](#warmupframes) / [`bNeedWarmUp`](#bneedwarmup) / [`bUseWarmUpWhenResetDynamics`](#busewarmupwhenresetdynamics) | `int32` / `bool` | `0` / `false` / `true` | 開始時・リセット時の物理空回し設定 |
| [`カーブによる制御`](#カーブによる制御) | `FRuntimeFloatCurve` | — | 根元〜先端（ボーン長比）に応じた各パラメータの倍率補正 |
| [`bUpdatePhysicsSettingsInGame`](#bupdatephysicssettingsingame) / [`ResetBoneTransformWhenBoneNotFound`](#resetbonetransformwhenbonenotfound) | `bool` | `true` / `false` | 毎フレーム設定更新・未検出時リセット |

---

## FKawaiiPhysicsSettings（Physics Settings）

ノードの `PhysicsSettings` にまとめて設定する基本構造体です。各メンバーは後述の [カーブによる制御](#カーブによる制御) でボーン長比に応じて乗算補正できます。

<details>
<summary>C++ 構造体定義（FKawaiiPhysicsSettings）</summary>

```cpp
USTRUCT(BlueprintType)
struct KAWAIIPHYSICS_API FKawaiiPhysicsSettings
{
    float Damping = 0.1f;
    float Stiffness = 0.05f;
    float WorldDampingLocation = 0.8f;
    float WorldDampingRotation = 0.8f;
    float Radius = 3.0f;
    EKawaiiPhysicsLimitAngleMode LimitAngleMode = EKawaiiPhysicsLimitAngleMode::Cone;
    float LimitAngle = 0.0f;
    FKawaiiPhysicsPerAxisLimitAngle PerAxisLimitAngle;
};
```

</details>

### Damping

<ParamMeta type="float" defaultValue="0.1" range="0.0 以上" category="KawaiiPhysics" />

揺れの収束速度を制御します。**小さいほど**軽くよく揺れ続け、**大きいほど**重く早く止まります。比較動画は [揺れ方の調整](/docs/features/physics-setup) を参照してください。

### Stiffness

<ParamMeta type="float" defaultValue="0.05" range="0.0 以上" category="KawaiiPhysics" />

入力アニメーションのポーズへ戻ろうとする復元力です。**大きいほど**硬く形を保ち、**小さいほど**柔らかく大きく揺れます。

### WorldDampingLocation

<ParamMeta type="float" defaultValue="0.8" range="0.0 以上" category="KawaiiPhysics" />

ワールド座標系での SkeletalMeshComponent の**移動量**を揺れへ反映する「抑制率」です（実際の反映率 = `1 - WorldDampingLocation`）。`0` で移動をフル反映、`1` で完全追従（揺れなし）になります。値ごとの比較は [揺れ方の調整](/docs/features/physics-setup#world-damping) を参照してください。

### WorldDampingRotation

<ParamMeta type="float" defaultValue="0.8" range="0.0 以上" category="KawaiiPhysics" />

コンポーネントの**回転量**に対する抑制率です（実際の反映率 = `1 - WorldDampingRotation`）。値が大きいほど揺れが小さくなるため、反映倍率と混同しないよう注意してください。

### Radius

<ParamMeta type="float" defaultValue="3.0" range="0.0 以上" displayName="Collision Radius" category="KawaiiPhysics" />

各ボーンが持つ衝突判定用の球の半径（cm）です。Spherical / Capsule などのコリジョンとの押し出し計算に使われます。

### LimitAngleMode {#limitanglemode}

<ParamMeta type="EKawaiiPhysicsLimitAngleMode" defaultValue="Cone" displayName="角度制限モード" category="KawaiiPhysics" since="v1.22+" />

曲がる角度を制限する形状を選びます。

| 値 | 説明 | 使うプロパティ |
|---|---|---|
| `Cone` | ポーズ方向を中心とする円錐で全方向を一律に制限 | `LimitAngle` |
| `Per Axis` | 親ボーンのローカル軸ごとに制限（ヒンジや片側のみの曲げに対応） | `PerAxisLimitAngle` |

### LimitAngle

<ParamMeta type="float" defaultValue="0.0（無制限）" range="0.0 以上" category="KawaiiPhysics" />

`LimitAngleMode = Cone` 時の角度上限（度）です。入力ポーズの方向からの角度差を制限し、過度な荒ぶりを防ぎます。`0` で制限無効です。比較動画は [揺れ方の調整](/docs/features/physics-setup#角度制限--曲がる範囲を決める) を参照してください。

### PerAxisLimitAngle {#peraxislimitangle}

<ParamMeta type="FKawaiiPhysicsPerAxisLimitAngle" defaultValue="X/Y/Z: -30〜30" displayName="軸ごとの角度制限" category="KawaiiPhysics" since="v1.22+" />

`LimitAngleMode = Per Axis` 時に、親ボーンのローカル軸 X / Y / Z ごとの許容回転範囲（`Min: -180〜0` / `Max: 0〜180`）を指定します。Details パネルの各軸に **ロック（0/0）**・**フリー（-180/180）** ボタンが用意されています。

:::warning `0` の意味が Cone と逆です
`LimitAngle` の `0` は「制限なし」ですが、`PerAxisLimitAngle` の `0` は「その方向をロック」です。
:::

<DocVideo
  src="/video/sample/per-axis-limit-angle.mp4"
  poster="/video/sample/per-axis-limit-angle.jpg"
  alt="Cone 60、ヒンジ、片側制限の3本の鎖の比較録画"
  caption="公式サンプル展示 2.11：左は Cone 60、中央は Yロック・Z±60 のヒンジ、右は Yロック・Z 0〜60 の片側制限です。"
/>

<details>
<summary>詳細仕様（使える軸・プレビュー確認・カーブ倍率・Details画面）</summary>

![Per Axisの角度制限を設定したDetailsパネル](/img/editor/per-axis-limit-angle-details-ja.webp)

*展示 2.11 中央の鎖の Details。`BoneForwardAxis` が `X_Positive` のため X はツイスト軸として無効です。*

- **使える軸**：`BoneForwardAxis` と同じ軸はツイスト軸のため使用されず、残り2軸（例：`X_Positive` なら Y・Z）で範囲が決まります。2軸が等しいと円、異なると楕円状の境界になります。
- **軸の向き確認**：AnimBP プレビューに制限境界・回転軸・正負端が表示されます。`BoneForwardAxis` が実ボーン向きと45°を超えてずれていると警告が出ます（Root 直下とダミーボーンは対象外）。
- **カーブと倍率**：`LimitAngleCurveData` と [Settings Multiplier](/docs/features/settings-multipliers#details-fields) の `LimitAngle` 倍率は各軸の `Min` / `Max` に掛かります（倍率 `0` で全軸ロック）。

</details>

---

## シミュレーション設定

### SimulationSpace

<ParamMeta type="EKawaiiPhysicsSimulationSpace" defaultValue="ComponentSpace" category="Physics Settings" />

物理演算を行う座標系を指定します。`ComponentSpace` 以外はわずかに負荷が増えますが、Root Bone の急激な移動・回転による破綻を回避できます。

| 値 | 説明 |
|---|---|
| `ComponentSpace` | コンポーネント空間で計算（標準・最軽量） |
| `WorldSpace` | ワールド空間で計算（Root Bone の急移動・回転の影響を回避） |
| `BaseBoneSpace` | `SimulationBaseBone` で指定したボーン空間で計算 |

<details>
<summary>SimulationSpace の比較図を見る</summary>

![SimulationSpaceの比較](/img/generated/simulation-space-comparison.svg)

</details>

### SimulationBaseBone

<ParamMeta type="FBoneReference" category="Physics Settings" />

`SimulationSpace` が `BaseBoneSpace` のときに基準とするボーンです。

### TargetFramerate

<ParamMeta type="int32" defaultValue="60" category="Physics Settings" />

物理シミュレーションの基準フレームレート（fps）です。

### TimeScale {#timescale}

<ParamMeta type="float" defaultValue="1.0" range="0.01〜10（スライダー 0.01〜2）" category="Physics Settings" since="v1.22+" />

このノードの物理時間だけを、ワールドや Actor の時間とは独立して遅く・速くします（`0.5` で半速、`2` で倍速）。アニメーションだけをスロー再生する演出で「揺れだけ実時間の速さになる」現象を防ぎます。

<DocVideo
  src="/video/sample/time-scale.mp4"
  poster="/video/sample/time-scale.jpg"
  alt="0.25倍速アニメーションでTimeScale 0.25と1.0を比較する録画"
  caption="公式サンプル展示 2.12：どちらも 0.25 倍速アニメを再生。左（TimeScale 0.25）は揺れもアニメに揃い、右（1.0）は髪だけ実時間で細かく揺れます。"
/>

| 方法（0.25倍速アニメ再生時） | アニメの速さ | 揺れの速さ |
|---|---|---|
| 何もしない | 0.25 倍 | 1 倍（揺れだけ速い） |
| Actor の `CustomTimeDilation = 0.25` | 0.0625 倍（さらに遅くなる） | 0.25 倍 |
| ノードの `TimeScale = 0.25` | **0.25 倍** | **0.25 倍** |

<details>
<summary>詳細仕様（効く範囲・0にできない理由・固定サブステップ・変更方法）</summary>

- **効く範囲**：フレームの `dt` に一度だけ掛かるため、サブステップ蓄積・重力・積分・外力（[外力プリセット](/docs/features/external-force-presets) / ProceduralWind）・一時効果の寿命（[一時効果API](/docs/api/transient-effects)）すべてが同じ速さで進みます。例外は [Shared Publisher](/docs/features/shared-publisher) の Shared 風位相のみ（ワールド時刻で進行）。
- **外力の `TimeScale` との違い**：`FKawaiiPhysics_ExternalForce_Curve` や ProceduralWind が持つ `TimeScale` はその外力単体の進行速度です。ノードの `TimeScale` はノード全体の物理時間に掛かります。
- **0 にできない理由**：下限は `0.01`（範囲外は `0.01〜10` にクランプ、NaN/無限大は `1`）。停止中もアニメやコンポーネントは動くため再開時に暴れる原因になります。物理効果を消す場合は `Alpha = 0` を使用してください。
- **固定サブステップとの関係**：[Fixed Substepping](/docs/advanced/fixed-substepping) 有効時（デフォルト）は速度を変えても軌道が一致します。倍速以上で必要ステップ数が `MaxSubsteps` を超えると超過分が捨てられ、開発ビルドで警告ログが出ます。
- **変更方法・プリセット扱い**：ピン（初期非表示）または `SetNodeFloatProperty` で変更します（手順は [ランタイム制御](/docs/advanced/runtime-control#timescale)）。実行時状態（`RuntimeOnly`）のため [プリセット](/docs/features/settings-presets#runtime-only) のコピー・適用・差分比較の対象外です。

</details>

### TeleportDistanceThreshold

<ParamMeta type="float" defaultValue="300.0" range="0.0 以上" />

1フレームにおける SkeletalMeshComponent の移動量（cm）がこの値を超えたとき、その移動を揺れへ反映しません。ワープやリスポーン時の暴れを防ぎます（比較動画は [揺れ方の調整](/docs/features/physics-setup#teleport)）。

### TeleportRotationThreshold

<ParamMeta type="float" defaultValue="10.0" range="0.0 以上（0で無効）" />

1フレームの回転量（度）がこの値を超えたとき、その回転を揺れへ反映しません。

<details>
<summary>v1.22.0 以降の判定基準の変更について</summary>

2つのしきい値は直前フレームからの移動量・回転量で判定します。`TimeScale` が小さい場合や高フレームレートで物理ステップが走らないフレームがあっても、溜まった移動量では判定しません（v1.21 では溜まった移動量と比較していたため通常旋回でも誤判定される場合がありました）。

</details>

### PlanarConstraint

<ParamMeta type="EPlanarConstraint" defaultValue="None" />

親ボーンの位置を通り、親ボーンの指定軸（`X` / `Y` / `Z`、入力ポーズ基準）に垂直な平面上へ各ボーンの動きを固定します。

<details>
<summary>PlanarConstraint の概念図を見る</summary>

![PlanarConstraintの効果](/img/generated/planar-constraint-effect.svg)

</details>

### SkelCompMoveScale

<ParamMeta type="FVector" defaultValue="(1, 1, 1)" />

コンポーネント移動量を揺れへ反映する際の、コンポーネント空間の軸ごとの倍率です。`0` にした軸の移動は無視されます（比較動画は [揺れ方の調整](/docs/features/physics-setup#world-damping)）。

---

## ボーン設定

### RootBone

<ParamMeta type="FBoneReference" category="Bones" />

制御対象とするボーンチェーンの親ボーンを指定します（RootBone 自体は動かず、その子ボーン以下が揺れます）。

### ExcludeBones

<ParamMeta type="TArray<FBoneReference>" category="Bones" />

物理計算から除外するボーンの配列です。指定したボーン自身と、その子孫ボーンすべてが除外されます。

### AdditionalRootBones

<ParamMeta type="TArray<FKawaiiPhysicsRootBoneSetting>" category="Bones" />

1つのノードで複数のボーンチェーンを同じ設定で制御するための追加ルート配列です。各要素は `RootBone`、`OverrideExcludeBones`、`bUseOverrideExcludeBones` を持ちます。

### DummyBoneLength

<ParamMeta type="float" defaultValue="0.0" range="0.0 以上" />

`0` より大きい値を設定すると、末端ボーンの先に仮想のダミーボーンを1本追加し、末端ボーンの回転・揺れを安定させます。

<DocVideo
  src="/video/sample/dummy-bone-length.mp4"
  poster="/video/sample/dummy-bone-length.jpg"
  alt="DummyBoneLength 0、5、50の鎖の末端リンクの動きを比較する録画"
  caption="公式サンプル展示 1.2：一番下のリンクに注目。左（0）は真下向きのまま、中央（5）は大きく振れ、右（50）はゆったり追従します。"
/>

### BoneForwardAxis

<ParamMeta type="EBoneForwardAxis" defaultValue="X_Positive" />

ボーンの前方向（`X/Y/Z` の `Positive` / `Negative`）を指定します。ダミーボーン配置や `PerAxisLimitAngle` のツイスト軸判定に影響します。

---

## ボーン細分化（Bone Subdivision）

実スケルトンを変更せずにシミュレーション内部へ仮想ダミーを挿入し、コリジョン判定の隙間を埋める設定です。詳しくは [ボーン細分化ガイド](/docs/features/bone-subdivision) を参照してください。

### BoneSubdivisionCount

<ParamMeta type="int32" defaultValue="0" range="0〜10" category="Bones|Bone Subdivision" />

隣接する実ボーン間に挿入する縦方向ダミーの最小分割数です。`0` で無効です。

### bBoneSubdivisionCollisionOnly

<ParamMeta type="bool" defaultValue="true" category="Bones|Bone Subdivision" />

`BoneSubdivisionCount > 0` で有効。ボーン間ダミーの速度積分（重力・風など）を省き、コリジョン・制約のみへ軽量に参加させます。

:::warning v1.22 での挙動修正
v1.22 で、コリジョン専用 Subdivision 使用時に非接触でも揺れ方が変わってしまう不具合を修正しました（Stiffness が設定どおり効きます）。v1.21 で調整済みアセットは揺れ方が変わる場合があります。
:::

### bBoneSubdivisionDensifyByRadius

<ParamMeta type="bool" defaultValue="false" category="Bones|Bone Subdivision" />

`BoneSubdivisionCount > 0` で有効。`Radius` に応じてダミーを追加配置し、ボーン間をコリジョン球で隙間なく覆います（1区間あたり最大50本）。

### BoneConstraintSubdivisionCount

<ParamMeta type="int32" defaultValue="0" range="0〜10" category="Bones|Bone Subdivision" />

横方向の BoneConstraint に沿ってコリジョン代理ダミー（bridge dummy）を挿入する分割数です。隣接する列の隙間からの貫通を防ぎます（`BoneSubdivisionCount` とは独立）。

### BoneConstraintSubdivisionFeedbackScale

<ParamMeta type="float" defaultValue="1.0" range="0.0〜2.0" category="Bones|Bone Subdivision" />

`BoneConstraintSubdivisionCount > 0` で有効。bridge dummy が受けた押し出しを両端の実ボーンへ伝える強さです（`0` で伝えない、`1` で標準）。

---

## ウォームアップ・カーブ・その他

### WarmUpFrames

<ParamMeta type="int32" defaultValue="0" range="0 以上" />

物理の空回し回数です。スポーン直後やリセット直後から落ち着いた状態で表示したいときに設定します。

### bNeedWarmUp

<ParamMeta type="bool" defaultValue="false" />

次の評価でウォームアップを実行するフラグです（実行後は自動で `false` へ戻ります）。

### bUseWarmUpWhenResetDynamics

<ParamMeta type="bool" defaultValue="true" />

`ResetDynamics` 時に `WarmUpFrames` 分の空回しを行うフラグです（`bNeedWarmUp` が `false` でも動作します）。

### カーブによる制御

以下のカーブは、`RootBone` からのボーン長比（`0.0〜1.0`、最長経路に対する比）で評価され、**各基準値への倍率**として掛かります（例：基準値 `0.05` × カーブ値 `0.5` = `0.025`）。詳しい使い方は [カーブによる調整](/docs/features/curve-editor) を参照してください。

| カーブプロパティ | 補正対象 |
|---|---|
| `DampingCurveData` | `Damping` |
| `StiffnessCurveData` | `Stiffness` |
| `WorldDampingLocationCurveData` | `WorldDampingLocation` |
| `WorldDampingRotationCurveData` | `WorldDampingRotation` |
| `RadiusCurveData` | `Radius` |
| `LimitAngleCurveData` | `LimitAngle` / `PerAxisLimitAngle` |

### bUpdatePhysicsSettingsInGame

<ParamMeta type="bool" defaultValue="true" />

各ボーンの物理設定を毎フレーム更新するフラグです。`false` でわずかに軽量化できますが、実行中のパラメータ変更が反映されなくなります。

### ResetBoneTransformWhenBoneNotFound

<ParamMeta type="bool" defaultValue="false" />

制御対象のボーンが見つからない場合に Transform をリセットするフラグです。通常は `false` のままにします。
