---
sidebar_position: 3
title: "風と外力"
description: "Wind Directional Source との風連携、SimpleExternalForce、重力（Gravity）の設定と使い分けガイド。"
---

# 風と外力

<FeatureLead audience="アーティスト・TA向け" sample="04_Forces（展示 4.1・4.2・4.9）">
レベルに置いた風（Wind Directional Source）、一定の押し出し（SimpleExternalForce）、重力（Gravity）を組み合わせて、髪や服に自然な外力を加えます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'ステージの草木（SpeedTree）や Cloth と同じ風向きで髪や服をなびかせたい',
      solution: 'bEnableWind を ON にするだけで、レベルの Wind Directional Source と連動します',
    },
    {
      problem: '一定の重力や風圧を手早く足したい',
      solution: 'Force カテゴリの Gravity や SimpleExternalForce にベクトルを入れるだけで即座に効きます',
    },
    {
      problem: '周期的な強弱・突風・毛先だけ強く揺らす演出を作りたい',
      solution: '外力プリセットや Procedural Wind（v1.22+）を追加でき、すべての外力は自動で加算合成されます',
    },
  ]}
/>

## 外力機能の使い分け

| やりたいこと | 使う機能 | 備考 |
|---|---|---|
| レベルの風（Cloth / SpeedTree）と合わせる | `bEnableWind`（このページ） | 手軽。ボーン長カーブが必要なら [Wind プリセット](/docs/features/external-force-presets) |
| 自然な波・揺らぎ・短い突風を作る | [Procedural Wind](/docs/features/procedural-wind) <VersionBadge>v1.22+</VersionBadge> | レベルのアクタ不要で周期・波・突風を演出 |
| 一定の向きに押し続ける | `SimpleExternalForce`（このページ） | 時間変化・間隔押しは [Basic / Curve プリセット](/docs/features/external-force-presets) |
| 重力を掛ける | `Gravity`（このページ） | Character の重力追従・壁歩きは [カスタム重力](/docs/advanced/custom-gravity) |

## Wind Directional Source（レベルの風と連携） {#wind-directional-source}

Unreal Engine 標準の **Wind Directional Source** の強さと方向をそのまま受け取れます。Cloth や SpeedTree と同じ風源を共有できるため、シーン全体の見た目を揃えやすくなります。

1. レベルに **Wind Directional Source** を配置します。
2. KawaiiPhysics ノードの `Force` カテゴリで `bEnableWind` を **ON** にします。
3. `WindScale` で風の効き具合を調整します。
4. 必要に応じて `WindDirectionNoiseAngle`（v1.21+）で風向きに揺らぎを加えます。

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `bEnableWind` | `bool` | `false` | Wind Directional Source の影響を有効化 |
| `WindScale` | `float` | `1.0` | 風の影響度（`bEnableWind` 有効時） |
| `WindDirectionNoiseAngle` | `float` | `0.0` | 風向きに加えるノイズ角度（度、`bEnableWind` 有効時） |

![Wind ノイズ OFF](/img/features/wind-noise-off.webp)

*`WindDirectionNoiseAngle = 0`（ノイズなし）の状態。公式サンプル展示 4.9 では、レベルシーケンスで Wind Directional Source の `Speed` を変化させて風の強弱を確認できます。*

:::tip より細かな風の演出をしたい場合
根元〜毛先で効き方を変えたい場合は `External Forces` の `Wind` プリセット（[外力プリセット](/docs/features/external-force-presets)）を、周期的な波や突風を単体で作りたい場合は [Procedural Wind](/docs/features/procedural-wind) を利用してください。
:::

## SimpleExternalForce（直接プロパティ） {#simpleexternalforce直接プロパティ}

`Force > External Force` カテゴリの `SimpleExternalForce`（`FVector`）に値を入れると、その方向へ一定に押し続ける力として働きます。`bUseWorldSpaceSimpleExternalForce`（デフォルト `true`）でワールド座標系とコンポーネント座標系を切り替えられます。

![SimpleExternalForceを(0, 15, 0)にした鎖が、右へ押されて傾いたまま止まっている画面](/img/sample/simple-external-force.webp)

*公式サンプル展示 4.2：`SimpleExternalForce = (0, 15, 0)` で一定方向へ押され続け、傾いた形で安定します。*

間隔を空けて押す・時間で強さを変える・爆発やジャンプ風圧などの演出をしたい場合は [外力プリセット](/docs/features/external-force-presets)（Basic / Curve など）を使用します。

<details>
<summary>内部計算と C++ アクセス例（SimpleExternalForce）</summary>

毎ステップ、位置に `SimpleExternalForce * DeltaTime` を加算します。Verlet 積分のため加えた変位が次ステップの速度にも残り、一定の向きへ押し続ける力になります。

```cpp
Node->SimpleExternalForce = FVector(100, 0, 0); // X 方向への一定の力
Node->bUseWorldSpaceSimpleExternalForce = true;
```

</details>

## 重力 {#重力}

`Force` カテゴリの `Gravity`（`FVector`）でボーンに重力を適用します。<strong>デフォルトは <code>(0, 0, 0)</code>（無重力）</strong>なので、重力を効かせたいときは明示的に値を設定します。

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `Gravity` | `FVector` | `(0, 0, 0)` | 重力ベクトル（例：下向きは `(0, 0, -980)`） |
| `bUseDefaultGravityZProjectSetting` | `bool` | `false` | プロジェクト設定の `DefaultGravityZ` を乗算 |
| `bUseWorldSpaceGravity` | `bool` | `true` | 重力をワールド座標系で解釈（`false` でコンポーネント座標系） |
| `bUseLegacyGravity` | `bool` | `false` | v1.19 以前の挙動に合わせる互換設定（AdvancedDisplay、新規は `false` のまま） |

![横向きに伸ばした鎖2本のうち、Gravity 0の鎖は水平のまま、Gravity (0, 0, -2940)の鎖は斜め下に垂れている画面](/img/sample/gravity.webp)

*公式サンプル展示 4.1：左は Gravity `0`（水平のまま）、右は `(0, 0, -2940)` で斜め下に垂れます（デフォルト `Stiffness = 0.05` では `-980` の垂れが小さいため3倍にしています）。*

壁歩きや無重力・浮力、Character の重力方向追従などの応用は [カスタム重力](/docs/advanced/custom-gravity) を参照してください。

### Use Legacy Gravity {#legacy-gravity}

<VersionBadge>v1.22 で AdvancedDisplay へ移動</VersionBadge>

`bUseLegacyGravity` は v1.19 以前で調整したアセットの見た目を維持するための互換設定です。新規セットアップではデフォルトの **`false`** のまま使用してください（公式サンプルにこの項目の展示はありません）。

<details>
<summary>Gravity の計算方式の違いと C++ 設定例</summary>

- `false`（デフォルト）：速度に `Gravity * dt` を加算する AnimDynamics 互換方式
- `true`（旧互換）：位置に `0.5 * Gravity * dt^2` を加算する v1.19 以前の方式

```cpp
// 下向きの重力
Node->Gravity = FVector(0, 0, -980.0f);
```

</details>

## 力の合成とランタイム制御

設定した複数の外力はすべて加算されてボーンへ適用されます。

```text
最終的な力 = Gravity + Wind + SimpleExternalForce + 各 ExternalForce プリセット
```

![力の合成](/img/generated/external-forces-composition.svg)

*Gravity・Wind・ExternalForce が合成されて物理ボーンへ適用される流れ。*

ゲーム中の動的な変更には [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library)（`BlueprintThreadSafe`）や、一時的な衝撃用の `AddExternalForcesToComponent(..., bIsOneShot = true)` を使用します。詳しくは [ランタイム制御](/docs/advanced/runtime-control) を参照してください。

<details>
<summary>C++ からのランタイム制御例（SetWindScale / SetGravity）</summary>

```cpp
// 風のスケールをサイン波で変化させる（ノード参照経由）
float WindStrength = 1.0f + FMath::Sin(GetWorld()->GetTimeSeconds()) * 0.5f;
KawaiiPhysics = UKawaiiPhysicsLibrary::SetWindScale(KawaiiPhysics, WindStrength);

// 重力方向を変更
KawaiiPhysics = UKawaiiPhysicsLibrary::SetGravity(KawaiiPhysics, FVector(0, 0, -980.0f));
```

</details>
