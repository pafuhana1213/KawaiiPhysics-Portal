---
sidebar_position: 7
title: "外力プリセット"
description: "Basic・Curve・Gravity・Wind・ProceduralWind など、ExternalForces 配列で使える外力プリセットの設定と使い分けガイド。"
---

# 外力プリセット

<FeatureLead audience="アーティスト・TA・プログラマー向け" sample="04_Forces（展示 4.3・4.4・4.6〜4.8）">
`External Forces` 配列にモジュール式の外力を組み合わせて、時間変化・間隔押し・毛先だけの補正・Character 重力追従など多彩な演出を作れます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '一定の力だけでは、間欠的な揺れ・カーブでの時間変化・毛先だけ強く吹く表現が作れない',
      solution: 'Basic / Curve / Wind などのプリセットを複数組み合わせ、ForceRateByBoneLengthRate カーブで部位別に強弱を付けられます',
    },
    {
      problem: 'UE 5.3+ の CharacterMovement が持つカスタム重力方向や GravityScale に自動で追従させたい',
      solution: 'Gravity プリセットのフラグを ON にするだけで Character の重力設定とそのまま連動します',
    },
    {
      problem: '吸引や磁力など、プロジェクト固有の特殊な外力ロジックを組み込みたい',
      solution: 'Blueprint または C++ で UKawaiiPhysics_CustomExternalForce を継承して独自外力を追加できます',
    },
  ]}
/>

## プリセット一覧と使い分け

![External Forceプリセットシステム](/img/generated/external-force-presets.svg)

*外力プリセットの種類と適用フロー。*

| プリセット | 用途 | 座標系 |
|---|---|---|
| **Basic** | 一定方向への押し・一定間隔のひと押し | 選択可能 |
| **Curve** | 時間経過カーブで変化する周期・波形力 | 選択可能 |
| **Gravity** | Character の重力方向・GravityScale と連動する重力 | WorldSpace 固定 |
| **Wind** | レベルの WindDirectionalSource 連携（ボーン長カーブ付き） | WorldSpace 固定 |
| **ProceduralWind** <VersionBadge>v1.22+</VersionBadge> | 波・揺らぎ・突風を単体で作る風（詳しくは [Procedural Wind](/docs/features/procedural-wind)） | 選択可能 |

<details>
<summary>クラス階層・ソースコード</summary>

```text
FKawaiiPhysics_ExternalForce (基底)
├─ FKawaiiPhysics_ExternalForce_Basic (汎用方向力)
├─ FKawaiiPhysics_ExternalForce_Curve (時間変化カーブ力)
├─ FKawaiiPhysics_ExternalForce_Gravity (重力)
├─ FKawaiiPhysics_ExternalForce_Wind (風)
└─ FKawaiiPhysics_ExternalForce_ProceduralWind (プロシージャルな風、v1.22+)
```

[GitHub でソースを見る](https://github.com/pafuhana1213/KawaiiPhysics/tree/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/ExternalForces)

</details>

## 共通設定と座標系（ExternalForceSpace） {#external-force-space}

すべての標準外力プリセットで共通して使える設定です。

| パラメータ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `bIsEnabled` | `bool` | `true` | 外力の有効 / 無効 |
| `bDrawDebug` | `bool` | `false` | ビューポートへ力のベクトルをデバッグ描画 |
| `ApplyBoneFilter` | `TArray<FBoneReference>` | 空 | 外力を適用するボーンを指定（空の場合はすべて） |
| `IgnoreBoneFilter` | `TArray<FBoneReference>` | 空 | 外力を適用しないボーンを指定 |
| `ExternalForceSpace` | `EExternalForceSpace` | `WorldSpace` | 力のベクトルを解釈する座標系（ノードの `SimulationSpace` に変換して適用） |
| `RandomForceScaleRange` | `FFloatInterval` | `(1.0, 1.0)` | 力のスケールのランダム倍率範囲 |

- **`ComponentSpace`**：SkeletalMeshComponent の軸基準（キャラが回転すると力の向きも一緒に回る）
- **`WorldSpace`**：ワールド軸基準（キャラの向きに関係なく常に同じ方向へ適用・デフォルト）
- **`BoneSpace`**：各ボーン自身の軸基準（基準ボーンの個別指定は不可）

※ `Gravity` と `Wind` は常に `WorldSpace` 固定のため、`ExternalForceSpace` はありません。

<DocVideo
  src="/video/sample/external-force-space.mp4"
  poster="/video/sample/external-force-space.jpg"
  alt="回転台の上で走るキャラクター3体のうち、ComponentSpaceの髪は体と一緒に向きが回り、WorldSpaceの髪は常に画面の右へ流れる録画"
  caption="公式サンプル展示 4.6：左（ComponentSpace）は体の向きと一緒に回転、中央（WorldSpace）は常に右へ流れ、右（BoneSpace）は各ボーン軸基準で働きます。"
/>

<details>
<summary>C++ 例：ボーンフィルタ（ApplyBoneFilter / IgnoreBoneFilter）</summary>

```cpp
// 特定のボーンのみに外力を適用
ApplyBoneFilter.Add(FBoneReference("hair_01"));
ApplyBoneFilter.Add(FBoneReference("hair_02"));

// 特定のボーンを除外
IgnoreBoneFilter.Add(FBoneReference("hair_root"));
```

</details>

## Basic：基本的な方向力・間隔押し

一定方向への力、または `Interval` ごとの間欠的なひと押しを加えます。力の大きさは `ForceDir × RandomForceScaleRange のランダム倍率` です（`ForceDir` に大きさを含めても、向きだけにして `RandomForceScaleRange` で強さを決めても構いません）。

| パラメータ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `ForceDir` | `FVector` | `(0, 0, 0)` | 力の方向 |
| `ForceRateByBoneLengthRate` | `FRuntimeFloatCurve` | - | Root Bone からの長さ比（0〜1）に応じた力の倍率カーブ |
| `Interval` | `float` | `0.0` | 適用間隔（秒）。`0` で毎フレーム適用 |

<DocVideo
  src="/video/sample/external-force-basic.mp4"
  poster="/video/sample/external-force-basic.jpg"
  alt="垂れた鎖が1.5秒ごとにひと押しされて揺れ、押しの強さが毎回違うため揺れ幅も毎回変わる録画"
  caption="公式サンプル展示 4.3：Interval = 1.5 秒、RandomForceScaleRange = 50〜200 でランダムな強さのひと押しを加えています（展示 4.2 の SimpleExternalForce は一定の押し）。"
/>

### 根元から毛先への強弱カーブ（ForceRateByBoneLengthRate）

標準プリセット（Basic / Curve / Gravity / Wind など）で使えるカーブです。横軸が Root からの長さ割合（`0.0` = 根元、`1.0` = 末端）、縦軸が力の倍率です。

![同じBasicの力を加えた鎖2本のうち、カーブなしの鎖はまっすぐ斜めに傾き、根元0から先端1のカーブを設定した鎖は根元が垂れたまま先端だけが押されている画面](/img/sample/force-rate-by-bone-length.webp)

*公式サンプル展示 4.7：左はカーブなし（全ボーン 1）、右は根元 0 → 先端 1 のカーブで先端側だけが押されます。*

<details>
<summary>C++ 例：FKawaiiPhysics_ExternalForce_Basic とカーブ設定</summary>

```cpp
FKawaiiPhysics_ExternalForce_Basic BasicForce;
BasicForce.ForceDir = FVector(100, 0, 0);
BasicForce.Interval = 0.0f; // 毎フレーム適用

// 末端に行くほど力を強くする例
BasicForce.ForceRateByBoneLengthRate.GetRichCurve()->AddKey(0.0f, 0.5f);
BasicForce.ForceRateByBoneLengthRate.GetRichCurve()->AddKey(1.0f, 1.5f);
```

</details>

## Curve：カーブベースの力

時間経過に応じて X / Y / Z 各軸の力をカーブで変化させます。周期的な揺れやタイムライン的な演出に向いています。

| パラメータ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `ForceCurve` | `FRuntimeVectorCurve` | - | 時間に応じた外力ベクトルカーブ（横軸: 時間、縦軸: X/Y/Z） |
| `CurveEvaluateType` | `EExternalForceCurveEvaluateType` | `Single` | 評価方式：`Single`（単一点）/ `Average`（平均）/ `Max`（最大）/ `Min`（最小） |
| `SubstepCount` | `int32` | `10` | 経過時間の分割数（`Single` 以外で有効） |
| `TimeScale` | `float` | `1.0` | 時間のスケール係数 |
| `ForceRateByBoneLengthRate` | `FRuntimeFloatCurve` | - | ボーン長比による力の補正カーブ |

<DocVideo
  src="/video/sample/external-force-curve.mp4"
  poster="/video/sample/external-force-curve.jpg"
  alt="Curveの外力で、鎖が左右に周期的に振れる録画"
  caption="公式サンプル展示 4.4：Y 方向の力を 4 秒周期で 0 → 1 → 0 → -1 → 0 と変化させています。"
/>

<details>
<summary>C++ 例：FKawaiiPhysics_ExternalForce_Curve</summary>

```cpp
FKawaiiPhysics_ExternalForce_Curve CurveForce;
CurveForce.TimeScale = 2.0f; // 2 倍速で再生
CurveForce.CurveEvaluateType = EExternalForceCurveEvaluateType::Average;
```

</details>

## Gravity：重力（Character 重力連携）

UE 5.3 以降の Character の重力設定（カスタム重力方向・`GravityScale`）と自動連携できる重力プリセットです（常に `WorldSpace` 固定）。公式サンプル展示 4.8 では Character の `GravityScale` を `0.1`・`1`・`5` に変えた比較を確認できます。

| パラメータ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `ForceRateByBoneLengthRate` | `FRuntimeFloatCurve` | - | ボーン長比による力の補正カーブ |
| `bUseCharacterGravityDirection` | `bool` | `false` | Character の重力方向（`CustomGravityDirection`）を使用（UE 5.3+、`bUseOverrideGravityDirection` 有効時は無効） |
| `bUseCharacterGravityScale` | `bool` | `false` | Character Movement の重力（`GravityScale` 含む）を乗算（Owner が Character でない場合はワールドの重力を使用） |
| `bUseOverrideGravityDirection` | `bool` | `false` | 重力方向のオーバーライドを有効化（Character 側の重力方向より優先） |
| `OverrideGravityDirection` | `FVector` | `(0, 0, 0)` | 重力方向のオーバーライド値 |

### v1.22.0 での挙動変更 {#gravity-v122}

<VersionBadge>v1.22 変更点</VersionBadge>

:::warning 重力プリセットの仕様変更（v1.22.0〜）
- **`bUseCharacterGravityScale` の向き修正**：以前上向きにかかっていた不具合を修正し、v1.22.0 からは正しく下向きにかかります。旧挙動が必要な場合は一時的に CVar `a.AnimNode.KawaiiPhysics.Gravity.LegacyCharacterGravityScaleSign = 1` を設定してください（将来のバージョンで削除予定）。
- **非 Character Owner への対応**：`bUseCharacterGravityScale` 有効時、Owner が Character でない場合はワールドの重力が使われるようになりました（以前は大きさが掛かりませんでした）。
- **優先順位**：`bUseOverrideGravityDirection` が Character 側の重力方向より優先されるようになりました。
:::

<details>
<summary>C++ 例：Character 連携と重力方向オーバーライド</summary>

```cpp
// Character の重力設定を使用（UE 5.3+）
FKawaiiPhysics_ExternalForce_Gravity GravityForce;
GravityForce.bUseCharacterGravityDirection = true;
GravityForce.bUseCharacterGravityScale = true;

// 横向きの重力（宇宙ステーションなど）
FKawaiiPhysics_ExternalForce_Gravity SideGravity;
SideGravity.bUseOverrideGravityDirection = true;
SideGravity.OverrideGravityDirection = FVector(1, 0, 0);
```

</details>

## Wind：WindDirectionalSource 連携

レベルの **WindDirectionalSource** から風を受け取るプリセットです（常に `WorldSpace` 固定）。AnimNode 直接プロパティの `bEnableWind` と異なり、`ForceRateByBoneLengthRate` で毛先側だけ風を強めるといった制御ができます。

| パラメータ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `ForceRateByBoneLengthRate` | `FRuntimeFloatCurve` | - | ボーン長比による力の補正カーブ |
| `WindDirectionNoiseAngle` | `float` | `0.0` | 風向きに加えるランダム変動角度（度） |

1. レベルに **WindDirectionalSource** を配置し、風の強さと方向を設定します。
2. KawaiiPhysics ノードの `External Forces` に **Wind** プリセットを追加します。

<details>
<summary>C++ 例：FKawaiiPhysics_ExternalForce_Wind</summary>

```cpp
FKawaiiPhysics_ExternalForce_Wind WindForce;
WindForce.WindDirectionNoiseAngle = 15.0f; // 15 度のランダム変動
```

</details>

## カスタム外力（CustomExternalForces）

<VersionBadge variant="experimental">実験的機能</VersionBadge>

:::warning 実験的機能について
`CustomExternalForces` は実験的機能です。AnimNode をクリックするか、Animation Blueprint をコンパイルしないと正常に動作しない場合があります。
:::

Blueprint または C++ で `UKawaiiPhysics_CustomExternalForce` を継承すると、独自の外力ロジックを実装してノードの `CustomExternalForces` に追加できます。

1. `UKawaiiPhysics_CustomExternalForce` を継承した Blueprint（または C++）クラスを作成します。
2. **`PreApply`**（全ボーン処理前に 1 回呼び出し）と **`Apply`**（ボーンごとに呼び出し）をオーバーライドします。
3. KawaiiPhysics ノードの `CustomExternalForces` に追加します（共通パラメータ：`bIsEnabled` = `true`、`bDrawDebug` = `false`）。

<details>
<summary>C++ クラス定義と実装例（UKawaiiPhysics_CustomExternalForce）</summary>

```cpp
UCLASS(Abstract, Blueprintable, EditInlineNew, CollapseCategories)
class UKawaiiPhysics_CustomExternalForce : public UObject
```

```cpp
UCLASS()
class UMyCustomForce : public UKawaiiPhysics_CustomExternalForce
{
    GENERATED_BODY()

public:
    virtual void Apply_Implementation(FAnimNode_KawaiiPhysics& Node,
        int32 ModifyBoneIndex, const USkeletalMeshComponent* SkelComp,
        const FTransform& BoneTransform) override
    {
        // カスタムロジック
    }
};
```

</details>

## ランタイムでの追加・除去と関連ページ

プリセットは Blueprint / C++ からランタイムで追加・除去できます（`AddExternalForce` / `AddExternalForcesOnComponent`）。

- [ランタイム制御](/docs/advanced/runtime-control) — 動的な追加・削除の手順
- [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library#external-force-api) — 全関数のシグネチャ
- [風と外力](/docs/features/wind-and-forces) / [External Forces パラメータ](/docs/parameters/external-forces) / [AnimNotify](/docs/features/animnotify)
