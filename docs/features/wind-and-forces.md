---
sidebar_position: 3
title: "風と外力"
---

import DocVideo from '@site/src/components/DocVideo';

# 風と外力

KawaiiPhysicsでの風と外力の設定方法を説明します。

KawaiiPhysics の外力には、AnimNode の直接プロパティ（`Force` カテゴリ）で設定する方式と、より柔軟な [外力プリセット](/docs/features/external-force-presets)（`ExternalForces` 配列）の2系統があります。また、v1.22以降では周期的な強弱や突風を扱える [Procedural Wind](/docs/features/procedural-wind) も利用できます。本ページでは前者を中心に、それぞれの使い分けを説明します。

## 風システム

Unreal Engine の **Wind Directional Source** と連携できます。

### 有効化

ノードの `Force` カテゴリにある `bEnableWind` を有効にすると、レベルに配置した Wind Directional Source の影響を受けます。

| プロパティ | 型 | デフォルト | 説明 |
|-----------|-----|-----------|------|
| bEnableWind | bool | false | 風（Wind Directional Source）の影響の有効化 |
| WindScale | float | 1.0 | 風の影響度（`bEnableWind` 有効時） |
| WindDirectionNoiseAngle | float | 0.0 | 風向きに与えるノイズ角度（度、`bEnableWind` 有効時） |

### Wind Directional Source対応 {#wind-directional-source}

:::tip バージョン情報
v1.17.0で追加（`WindDirectionNoiseAngle` は v1.21.0 で追加）
:::

**設定方法:**

1. レベルに Wind Directional Source を配置します。
2. KawaiiPhysics ノードで `bEnableWind` を有効にします。
3. `WindScale` で影響度を調整します。
4. 必要に応じて `WindDirectionNoiseAngle` で風向きに揺らぎを加えます。

Wind Directional Source の強度と方向が KawaiiPhysics の物理ボーンに反映されます。Cloth や SpeedTree と同じ Wind Directional Source を共有できるため、見た目をそろえやすくなります。

公式サンプルの展示4.9では、風上に風向きの矢印を置き、レベルシーケンスで Wind Directional Source の `Speed` を時間とともに変えて、風の強さの揺らぎを見せています。

![Wind ノイズ OFF](/img/features/wind-noise-off.webp)

*`WindDirectionNoiseAngle = 0`（ノイズなし）の場合です。*

:::note プリセット版の Wind と Procedural Wind
`ExternalForces` 配列に追加できる `FKawaiiPhysics_ExternalForce_Wind` プリセットでも風を扱えます。プリセット版はボーン長比による補正カーブ（`ForceRateByBoneLengthRate`）を持ち、より細かい制御が可能です。詳細は [外力プリセット](/docs/features/external-force-presets) を参照してください。さらに、v1.22以降では周期的な揺れや突風を単体で表現できる [Procedural Wind](/docs/features/procedural-wind) も用意されています。
:::

## カスタム外力

任意の方向に力を適用するには、以下の方法があります。

### SimpleExternalForce（直接プロパティ）

`Force > External Force` カテゴリの `SimpleExternalForce`（FVector）に値を入れると、その方向へボーンを押します。毎ステップ、位置に `SimpleExternalForce * DeltaTime` を加えます。Verlet積分のため、加えた変位は次のステップの速度にも残り、一定の向きに押し続ける力として働きます。`bUseWorldSpaceSimpleExternalForce`（デフォルト true）でワールド座標系とコンポーネント座標系を切り替えられます。

![SimpleExternalForceを(0, 15, 0)にした鎖が、右へ押されて傾いたまま止まっている画面](/img/sample/simple-external-force.webp)

*公式サンプル展示4.2の実機画面です。`SimpleExternalForce = (0, 15, 0)` で一定の向きに押され続け、傾いた形で止まっています。間隔をあけて押す、時間で変えるなど、変化のある力を加えたい場合は、外力プリセットを使います。*

```cpp
// AnimNode のプロパティ（C++ からのアクセス例）
Node->SimpleExternalForce = FVector(100, 0, 0);  // X方向への一定の力
Node->bUseWorldSpaceSimpleExternalForce = true;
```

### 外力プリセット（推奨）

向きや時間変化、ボーンごとの補正が必要な場合は [外力プリセット](/docs/features/external-force-presets) を使います。Basic（方向力）/ Curve（時間変化）/ Gravity / Wind などが用意され、C++ で独自プリセットも追加できます。

### 使用例

- ジャンプ時の風圧表現
- 爆発による吹き飛ばし（`FKawaiiPhysics_ExternalForce_Basic` を OneShot 適用）
- 水中での抵抗

## 重力

### デフォルト重力

`Force` カテゴリの `Gravity`（FVector）でボーンに重力を適用します。デフォルトは `(0, 0, 0)`（無重力）です。

| プロパティ | 型 | デフォルト | 説明 |
|-----------|-----|-----------|------|
| Gravity | FVector | (0, 0, 0) | 重力ベクトル |
| bUseLegacyGravity | bool | false | 旧版（v1.19以前）の重力の挙動に合わせる互換設定（AdvancedDisplay、新規セットアップでは false のまま使用） |
| bUseDefaultGravityZProjectSetting | bool | false | プロジェクト設定の DefaultGravityZ の乗算 |
| bUseWorldSpaceGravity | bool | true | 重力をワールド座標系で扱う設定 |

```cpp
// 下向きの重力
Node->Gravity = FVector(0, 0, -980.0f);
```

![横向きに伸ばした鎖2本のうち、Gravity 0の鎖は水平のまま、Gravity (0, 0, -2940)の鎖は斜め下に垂れている画面](/img/sample/gravity.webp)

*公式サンプル展示4.1の実機画面です。2本とも横向きに伸びた鎖です。左のGravity 0（デフォルト）では、鎖はStiffnessで形を保って水平のままです。右の(0, 0, -2940)では、鎖が斜め下に垂れます。デフォルトのStiffness 0.05では-980だと垂れ方が小さいため、展示では3倍の値にしています。*

### Use Legacy Gravity {#legacy-gravity}

`bUseLegacyGravity` は、旧版（v1.19以前）の重力の挙動に合わせるための互換設定です。新規のセットアップでは `false` のまま使用します。v1.22からDetailsの詳細項目（AdvancedDisplay）へ移動しました。

デフォルトの `false` は速度に `Gravity * dt` を加算するAnimDynamics互換の方式で、`true` は位置に `0.5 * Gravity * dt^2` を加算する旧方式です。同じ重力値でも垂れ方が変わるため、v1.19以前で調整したアセットの見た目を維持したい場合にのみ `true` を設定してください。なお、この設定の展示は公式サンプルには含まれていません。

### カスタム重力

重力方向を自由に変える、あるいは Character の重力方向に追従させるなどの高度な制御は、[カスタム重力](/docs/advanced/custom-gravity) と `FKawaiiPhysics_ExternalForce_Gravity` プリセットを参照してください。

## 力の合成

複数の力は加算されて適用されます。

```
最終的な力 = Gravity + Wind + SimpleExternalForce + 各 ExternalForce プリセット
```

![力の合成](/img/generated/external-forces-composition.svg)

*Gravity、Wind、ExternalForceが合成されて物理ボーンに適用される様子です。*

## 動的な制御

ゲーム中に力をリアルタイムで変更するには [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library) を使います（`BlueprintThreadSafe`）。

```cpp
// 風のスケールをサイン波で変化させる（ノード参照経由）
float WindStrength = 1.0f + FMath::Sin(GetWorld()->GetTimeSeconds()) * 0.5f;
KawaiiPhysics = UKawaiiPhysicsLibrary::SetWindScale(KawaiiPhysics, WindStrength);

// 重力方向を変更
KawaiiPhysics = UKawaiiPhysicsLibrary::SetGravity(KawaiiPhysics, FVector(0, 0, -980.0f));
```

衝撃などの一時的な力は、外力プリセットを `AddExternalForcesToComponent(..., bIsOneShot = true)` で追加します。

詳しくは [ランタイム制御](/docs/advanced/runtime-control) を参照してください。
