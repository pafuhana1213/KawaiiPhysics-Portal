---
sidebar_position: 2
title: "物理パラメータ"
---

import DocVideo from '@site/src/components/DocVideo';

# 物理パラメータ

<!-- AUTO-GENERATED: このページはソースコードから自動生成されます -->

物理シミュレーションの基本動作を制御するパラメータです。

[ソースを見る](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h)

:::tip このページについて
ここは**物理パラメータの網羅的なリファレンス**です。揺れ方の調整手順は [揺れ方の調整](/docs/features/physics-setup)、概念の全体像は [基本概念](/docs/getting-started/basic-concepts)、その他の用途別の使い方は [ボーンチェーン設定](/docs/features/bone-chain) / [カーブによる調整](/docs/features/curve-editor) / [ボーン細分化](/docs/features/bone-subdivision) を参照してください。
:::

## FKawaiiPhysicsSettings

物理制御の基本設定を定義する構造体です。`PhysicsSettings` プロパティとしてノードに設定します。`Damping`（揺れやすさ）と `Stiffness`（戻りやすさ）が物理挙動の中心で、この2つのバランスで全体の「柔らかさ」が決まります。各メンバーは後述の[カーブ](#カーブによる制御)でボーン長比に応じて補正できます。

```cpp
USTRUCT(BlueprintType)
struct KAWAIIPHYSICS_API FKawaiiPhysicsSettings
{
    float Damping = 0.1f;               // 減衰度
    float Stiffness = 0.05f;            // 剛性度
    float WorldDampingLocation = 0.8f;  // 移動の反映抑制
    float WorldDampingRotation = 0.8f;  // 回転の反映抑制
    float Radius = 3.0f;                // コリジョン半径
    EKawaiiPhysicsLimitAngleMode LimitAngleMode = EKawaiiPhysicsLimitAngleMode::Cone; // 角度制限の形状
    float LimitAngle = 0.0f;            // 回転制限角度（Cone）
    FKawaiiPhysicsPerAxisLimitAngle PerAxisLimitAngle; // 軸ごとの回転制限（Per Axis）
};
```

### Damping

**減衰度** - 揺れの強さを制御します。値が**小さいほど**加速度が物理挙動に強く反映され、よく揺れます。大きくすると動きが鈍く・重くなります。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 0.1 |
| 範囲 | 0.0 以上 |
| カテゴリ | KawaiiPhysics |

### Stiffness

**剛性度** - 値が**大きいほど**元の形状（アニメーションのポーズ）を強く維持し、すぐ元に戻ろうとします。小さくするとより自由に揺れます。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 0.05 |
| 範囲 | 0.0 以上 |
| カテゴリ | KawaiiPhysics |

### WorldDampingLocation

**コンポーネント移動の反映抑制** - ワールド座標系における Skeletal Mesh Component の**移動量**を、どれだけ揺れに反映するかを制御します。

- `0` = 移動量をフル反映（最大に揺れる）
- `1` = コンポーネントに完全追従（揺れに反映しない）
- 実際の反映率 = `1 - WorldDampingLocation`

値ごとの揺れ方は [揺れ方の調整](/docs/features/physics-setup#world-damping) の録画で確認できます。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 0.8 |
| 範囲 | 0.0 以上 |
| カテゴリ | KawaiiPhysics |

### WorldDampingRotation

**コンポーネント回転の反映抑制** - 上記の回転版です。Skeletal Mesh Component の**回転量**について同様に制御します（実際の反映率 = `1 - WorldDampingRotation`）。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 0.8 |
| 範囲 | 0.0 以上 |
| カテゴリ | KawaiiPhysics |

:::note
`WorldDampingLocation` / `WorldDampingRotation` は名前が "Damping（抑制）" のため直感に反しますが、**値が大きいほど揺れは小さく**なります（`1` でコンポーネントに完全追従＝揺れなし）。キャラクターの移動・回転でなびかせたい場合は小さめの値に設定してください。
:::

### Radius

**各ボーンのコリジョン半径** - 各ボーンが持つ衝突判定用の球の半径です。各種コリジョン（SphericalLimit など）との押し出し計算に使われます。エディタ上の表示名は **Collision Radius** です。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 3.0 |
| 範囲 | 0.0 以上 |
| 表示名 | Collision Radius |
| カテゴリ | KawaiiPhysics |

### LimitAngleMode {#limitanglemode}

:::warning 未正式リリース
この機能はまだ正式リリースされていません。KawaiiPhysics v1.22でリリース予定です。開発中のため仕様が変更される場合があります。
:::

**角度制限の形状** - 曲がる角度をどの形で制限するかを選びます。エディタ上の表示名は **角度制限モード** です。

| プロパティ | 値 |
|-----------|-----|
| 型 | EKawaiiPhysicsLimitAngleMode |
| デフォルト | Cone |
| カテゴリ | KawaiiPhysics |

| 値 | 説明 | 使うプロパティ |
|-----|------|---------------|
| Cone | ポーズ方向を中心とする円錐で制限します。全方向に同じ角度まで曲がります | `LimitAngle` |
| Per Axis | 親ボーンのローカル軸ごとに制限します。ヒンジや片側だけの曲げを作れます | `PerAxisLimitAngle` |

### LimitAngle

**回転制限角度** - 入力アニメーションの親から子への方向と、シミュレーション中の同じ方向との角度差の上限（度）。正の値を大きくすると許容角度が広がり、`0` で角度制限を無効にします。適切に設定すると、荒ぶり（過度な振動）を抑制できます。`LimitAngleMode` が `Cone` のときに使います。値ごとの揺れ方は [揺れ方の調整](/docs/features/physics-setup#角度制限--曲がる範囲を決める) の録画で確認できます。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 0.0（無制限） |
| 範囲 | 0.0 以上 |
| カテゴリ | KawaiiPhysics |

### PerAxisLimitAngle {#peraxislimitangle}

:::warning 未正式リリース
この機能はまだ正式リリースされていません。KawaiiPhysics v1.22でリリース予定です。開発中のため仕様が変更される場合があります。
:::

**軸ごとの回転制限** - 親ボーンのローカル軸 X / Y / Z それぞれに、許容する回転の範囲を指定します。`LimitAngleMode` が `Per Axis` のときに使います。エディタ上の表示名は **軸ごとの角度制限** です。

<DocVideo src="/video/sample/per-axis-limit-angle.mp4" poster="/video/sample/per-axis-limit-angle.jpg" alt="向きが回転する同じ外力で、Cone 60の鎖は前後左右に回り、ヒンジの鎖は左右にだけ揺れ、片側の鎖は右へ振れて真下で止まる録画" caption="開発版サンプル展示2.11の実機録画。土台は固定で、3本とも向きが一周する同じ外力（Curve、3秒で一周、強さ50）で押しています。左のCone 60は前後左右に回ります。中央はYをロックしてZを±60にしたヒンジで、左右にだけ揺れます。右はYをロックしてZを0〜60にしており、右へ振れたあと真下で止まります。" />

| プロパティ | 値 |
|-----------|-----|
| 型 | FKawaiiPhysicsPerAxisLimitAngle |
| メンバー | X / Y / Z（各 FKawaiiPhysicsAxisAngleRange） |
| カテゴリ | KawaiiPhysics |

各軸の `FKawaiiPhysicsAxisAngleRange` は次の値を持ちます。

| メンバー | 型 | デフォルト | 範囲 | 説明 |
|---------|-----|-----------|------|------|
| Min | float | -30.0 | -180 〜 0 | 負方向の許容角度（度） |
| Max | float | 30.0 | 0 〜 180 | 正方向の許容角度（度） |

Details の各軸の行にある **ロック** と **フリー** のボタンで、よく使う値をまとめて設定できます。

| 設定 | Min / Max | 動作 |
|------|-----------|------|
| ロック | 0 / 0 | その軸まわりには曲がりません |
| フリー | -180 / 180 | その軸まわりは制限しません |
| 片側 | 0 / 正の値、または負の値 / 0 | 一方の向きにだけ曲がります |

![Per Axisの角度制限を設定したDetailsパネル。Xはツイスト軸として無効、YはMin 0、Max 0、ZはMin -60、Max 60で、各軸にロックとフリーのボタンがある](/img/editor/per-axis-limit-angle-details-ja.webp)

*展示2.11の中央の鎖のDetails。`BoneForwardAxis` が `X_Positive` なので、Xはツイスト軸として無効です。*

:::warning `0` の意味が Cone と逆です
`LimitAngle` の `0` は「制限なし」ですが、`PerAxisLimitAngle` の `0` は「その方向をロック」です。Cone から切り替えるときは注意してください。
:::

#### 使える軸

`BoneForwardAxis` と同じ軸はツイストにあたります。KawaiiPhysics はボーンをツイストさせないので、この軸の値は使われません。残りの2軸で曲がる範囲が決まります。

| BoneForwardAxis | 使われない軸 | 使われる軸 |
|-----------------|-------------|-----------|
| X_Positive / X_Negative | X | Y、Z |
| Y_Positive / Y_Negative | Y | X、Z |
| Z_Positive / Z_Negative | Z | X、Y |

2軸の値が等しいときの範囲は `Cone` と同じ円になり、異なるときは楕円状につながります。範囲を超えたボーンは、境界上の最も近い位置へ戻します。

#### 軸の向きの確認

角度はポーズの方向を基準に測ります。各軸が実際にどの方向の曲げに対応するかは、スケルトンのボーンの向きで決まります。AnimBP のプレビューには制限の境界、回転軸、正負の端が表示されるので、ここで向きを確認してください。

`BoneForwardAxis` が実際のボーンの向きと45度を超えてずれていると、軸の対応が意図と変わります。この場合はプレビューに警告が表示されます。Rootボーン直下のボーンとダミーボーンは、この判定の対象外です。

#### カーブと倍率

`LimitAngleCurveData` と `LimitAngle` の倍率（[Settings Multiplier](/docs/features/settings-multipliers#details-fields)）は、各軸の `Min` と `Max` に掛かります。倍率を `0` にすると全軸がロックされます。

## シミュレーション設定

### SimulationSpace

**シミュレーション空間** - 物理制御を行う座標系を指定します。

| プロパティ | 値 |
|-----------|-----|
| 型 | EKawaiiPhysicsSimulationSpace |
| デフォルト | ComponentSpace |

| 値 | 説明 |
|-----|------|
| ComponentSpace | コンポーネント空間でシミュレーション |
| WorldSpace | ワールド空間でシミュレーション。Rootボーンの急激な移動・回転の影響を回避可能 |
| BaseBoneSpace | 指定したボーン空間でシミュレーション |

![SimulationSpaceの比較](/img/generated/simulation-space-comparison.svg)

*各SimulationSpaceの違いを示す概念図*

:::note
ComponentSpace以外を使用すると微小のパフォーマンス低下が発生しますが、急激なRootボーンの移動・回転の影響を回避できます。
:::

### SimulationBaseBone

**シミュレーション基準ボーン** - BaseBone座標系時の基準となるボーン。

| プロパティ | 値 |
|-----------|-----|
| 型 | FBoneReference |
| カテゴリ | Physics Settings |

:::note
SimulationSpaceがBaseBoneSpaceの場合のみ有効です。
:::

### TargetFramerate

**ターゲットフレームレート** - 物理シミュレーションのターゲットとなるフレームレート。

| プロパティ | 値 |
|-----------|-----|
| 型 | int32 |
| デフォルト | 60 |
| カテゴリ | Physics Settings |

### TimeScale {#timescale}

:::warning 未正式リリース
この機能はまだ正式リリースされていません。KawaiiPhysics v1.22でリリース予定です。開発中のため仕様が変更される場合があります。
:::

**物理の時間の倍率** - このノードの物理の時間だけを、ワールドや Actor の時間とは別に遅く・速くします。`0.5` で半分の速さ、`2` で倍速です。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 1.0 |
| 範囲 | 0.01 - 10（スライダーは 0.01 - 2） |
| ピン | 既定で非表示（Details で表示できます） |
| Blueprint | BlueprintReadWrite |
| カテゴリ | Physics Settings |

#### 使いどころ

アニメーションだけを遅くした演出（スロー版のアニメーションや、シーケンスの `RateScale`）では、KawaiiPhysics は実時間で揺れるため、揺れだけが速く見えます。`TimeScale` をアニメーションの速さに合わせると、揺れも同じ速さになります。

<DocVideo src="/video/sample/time-scale.mp4" poster="/video/sample/time-scale.jpg" alt="2体とも走りアニメーションを0.25倍速で再生し、TimeScale 0.25のツインテールはアニメーションと同じゆっくりした速さで揺れ、1のツインテールは実時間の速さで細かく揺れる録画" caption="開発版サンプル展示2.12の実機録画。2体とも走りアニメーションを0.25倍速（RateScale 0.25の A_KPS_Run_RateScale_0_25）で再生しています。左のTimeScale 0.25は揺れもアニメーションと同じ速さになり、右の1（既定値）はツインテールだけが実時間の速さで揺れます。" />

Actor の `CustomTimeDilation` で合わせる方法もありますが、AnimBP の再生も一緒に遅くなるため、既に遅くしたアニメーションがさらに遅くなります。

| 方法（走りアニメを 0.25 倍速で再生している場合） | アニメーションの速さ | 揺れの速さ |
|------|------|------|
| 何もしない | 0.25 倍 | 1 倍（揺れだけ速い） |
| Actor の `CustomTimeDilation` を 0.25 にする | 0.0625 倍（さらに遅くなる） | 0.25 倍 |
| ノードの `TimeScale` を 0.25 にする | 0.25 倍 | 0.25 倍 |

#### 効く範囲

フレームの dt に一度だけ `TimeScale` を掛けるため、dt を使う処理はすべて同じ速さで進みます。

- サブステップの時間の蓄積、重力と積分
- 外力（[外部力プリセット](/docs/features/external-force-presets)、ProceduralWind。`bRealTimeEnvelope` の突風も含む）
- 一時外力の寿命、突風の `Duration`、物理設定の一時倍率（[一時効果のAPI](/docs/api/transient-effects)）

例外は [Shared Publisher](/docs/features/shared-publisher) から配る Shared の ProceduralWind です。風の位相を Publisher と揃えるため、位相はワールドのゲーム時刻で進みます。

ワールドや Actor の時間、アニメーションの再生速度、Cloth や RBAN など、ほかのシステムの時間は変わりません。

:::note 外力の TimeScale とは別の値です
`FKawaiiPhysics_ExternalForce_Curve` や ProceduralWind にも `TimeScale` という項目がありますが、これらはその外力のカーブや風の進み方だけを変える値です。ノードの `TimeScale` は、それらを含むノードの物理全体の時間に掛かります。
:::

#### 0 にできない理由

範囲の下限は `0.01` で、`0`（停止）は使えません。ピンや Blueprint から範囲外の値が来た場合も 0.01〜10 に丸め、NaN や無限大は `1` として扱います。

物理の時間を止めても、アニメーションのポーズや Component は動き続けます。そのため停止中は揺れものが頭や体の動きに付いてこず、再開した瞬間に、止めていた間の動きがまとめて揺れになります。

物理の効果を消したい場合は、`Alpha` を使ってください。ただし `Alpha` を `0` にすると、揺れの効果を消してアニメーションのポーズに戻ります。今の揺れた形のまま止まるわけではありません。

#### 固定サブステップとの関係

[Fixed Substepping](/docs/advanced/fixed-substepping) が有効なとき（既定）は、`TimeScale` を変えても「同じ動きをゆっくり（速く）再生した」結果になります。無効にした legacy モードでは、1フレーム1ステップのまま dt だけが変わるため、そうはなりません。

`TimeScale` が 1 より大きいと、1フレームに必要なステップ数が増えます。この数が `MaxSubsteps` を超えた分の時間は捨てられ、物理は指定より遅く進みます。開発ビルドでは、この場合にノードごとに1回だけ警告ログを出します。倍速以上にするときは、`MaxSubsteps` を上げるか、`TimeScale` を下げてください。

#### 変更の方法

ピンをつないで AnimBP の変数から渡すか、ノードプロパティ API（`SetNodeFloatProperty` など）で書き換えます。演出に合わせて切り替える手順は [ランタイム制御](/docs/advanced/runtime-control#timescale) を参照してください。

`TimeScale` は揺れの調整値ではなく実行時の状態なので、[プリセット](/docs/features/settings-presets#runtime-only)のコピー・適用・差分比較の対象外です。

### TeleportDistanceThreshold

**テレポート距離しきい値** - 1フレームにおけるSkeletalMeshComponentの移動量が設定値を超えた場合、その移動量を物理制御に反映しません。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 300.0 |

### TeleportRotationThreshold

**テレポート回転しきい値** - 1フレームにおけるSkeletalMeshComponentの回転量（度）が設定値を超えた場合、その回転量を物理制御に反映しません。`0` でこの判定を無効にします。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 10.0 |

:::note 判定に使う移動量（v1.22予定）
2つのしきい値は、直前のフレームからの Component の移動量・回転量と比べます。物理のステップが走らないフレームがあっても（`TimeScale` が小さいときや、フレームレートが `TargetFramerate` より高いとき）、その間に溜まった移動量では判定しません。

v1.21 の固定サブステップでは、溜まった移動量と比べていたため、ふつうの旋回でもテレポートと判定されることがありました。
:::

瞬間移動したときの揺れ方は [揺れ方の調整](/docs/features/physics-setup#teleport) の録画で確認できます。

### PlanarConstraint

**平面制約** - 親ボーンの位置を通り、親ボーンの指定した軸に垂直な平面上に各ボーンを固定します。軸の向きには、親ボーンの入力ポーズの回転を使います。

| プロパティ | 値 |
|-----------|-----|
| 型 | EPlanarConstraint |
| デフォルト | None |

| 値 | 説明 |
|-----|------|
| None | 平面制約なし |
| X | 親ボーンのX軸に垂直な平面に固定 |
| Y | 親ボーンのY軸に垂直な平面に固定 |
| Z | 親ボーンのZ軸に垂直な平面に固定 |

![PlanarConstraintの効果](/img/generated/planar-constraint-effect.svg)

*各軸での平面制約の効果*

### SkelCompMoveScale

**コンポーネント移動スケール** - SkeletalMeshComponentの移動量を物理挙動に反映する際に適用されるスケール。コンポーネント空間の軸ごとに指定し、`0` にした軸の移動は無視します。

| プロパティ | 値 |
|-----------|-----|
| 型 | FVector |
| デフォルト | (1, 1, 1) |

軸ごとの違いは [揺れ方の調整](/docs/features/physics-setup#world-damping) の録画で確認できます。

## ボーン設定

### RootBone

**制御ルートボーン** - 指定ボーンとそれ以下のボーンを制御対象にします。

| プロパティ | 値 |
|-----------|-----|
| 型 | FBoneReference |
| カテゴリ | Bones |

### ExcludeBones

**除外ボーン** - 指定したボーンとそれ以下のボーンを制御対象から除去します。

| プロパティ | 値 |
|-----------|-----|
| 型 | TArray\<FBoneReference\> |
| カテゴリ | Bones |

### AdditionalRootBones

**追加ルートボーン** - 指定ボーンとそれ以下のボーンを制御対象に追加します（複数追加用）。

| プロパティ | 値 |
|-----------|-----|
| 型 | TArray\<FKawaiiPhysicsRootBoneSetting\> |
| カテゴリ | Bones |

各要素には以下のプロパティがあります：
- `RootBone`: 制御対象のルートボーン
- `OverrideExcludeBones`: このルートボーン専用の除外ボーンリスト
- `bUseOverrideExcludeBones`: 除外ボーンオーバーライドの有効化

### DummyBoneLength

**ダミーボーン長** - 0より大きい場合は、制御ボーンの末端にダミーボーンを追加します。ダミーボーンを追加することで、末端のボーンの物理制御を改善します。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 0.0 |
| 範囲 | 0.0 以上 |

<DocVideo src="/video/sample/dummy-bone-length.mp4" poster="/video/sample/dummy-bone-length.jpg" alt="同じ動きで左右に振られる3本の鎖のうち、DummyBoneLength 0の鎖は一番下のリンクが真下を向いたまま、5の鎖は一番下のリンクが大きく振れ、50の鎖はゆったり付いていく録画" caption="開発版サンプル展示1.2の実機録画。3本の鎖を同じ動きで左右に往復させ、DummyBoneLengthだけを変えています。一番下のリンクを見てください。左の0では真下を向いたまま、中央の5では大きく振れ、右の50ではゆったり付いていきます。鎖本体の動きは3本とも同じです。" />

### BoneForwardAxis

**ボーン前方向** - ボーンの前方向。物理制御やダミーボーンの配置位置に影響します。

| プロパティ | 値 |
|-----------|-----|
| 型 | EBoneForwardAxis |
| デフォルト | X_Positive |

| 値 | 説明 |
|-----|------|
| X_Positive | +X方向 |
| X_Negative | -X方向 |
| Y_Positive | +Y方向 |
| Y_Negative | -Y方向 |
| Z_Positive | +Z方向 |
| Z_Negative | -Z方向 |

## ボーン細分化（Bone Subdivision）

実スケルトンを変更せずに、シミュレーション内部で実ボーンの間に仮想ダミーを挿入し、コリジョン判定の解像度を上げる設定です。詳しくは [Bone Subdivision](/docs/features/bone-subdivision) を参照してください。

### BoneSubdivisionCount

**ダミー分割数** - 隣接するボーン間に挿入するダミーボーンの最小分割数。コリジョン検出の精度を向上させます（例: スカートの足貫通防止）。0で無効。

| プロパティ | 値 |
|-----------|-----|
| 型 | int32 |
| デフォルト | 0 |
| 範囲 | 0 - 10 |
| カテゴリ | Bones&#124;Bone Subdivision |

### bBoneSubdivisionCollisionOnly

**コリジョン専用** - ボーン間ダミーの速度積分（重力・風など）をスキップし、実ボーン間の補間位置からコリジョン・制約にのみ参加させます（軽量）。配置数には影響しません。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | true |
| 編集条件 | `BoneSubdivisionCount > 0` |
| カテゴリ | Bones&#124;Bone Subdivision |

:::warning v1.22での挙動の変更
v1.22で、衝突専用のSubdivision（`BoneSubdivisionCount` > 0 かつ `bBoneSubdivisionCollisionOnly` が有効）を使うと、何にも当たっていない鎖でも揺れ方が変わる不具合を直しました。Stiffnessが設定どおりに効くようになります。v1.21.0でSubdivisionを使っていたアセットは、揺れ方が変わります。`bBoneSubdivisionCollisionOnly` は既定で有効です。
:::

### bBoneSubdivisionDensifyByRadius

**半径による密度補正** - 半径に応じてダミーを追加配置し、コリジョン球でボーン間を概ね隙間なく被覆します。`BoneSubdivisionCount` を最小として、離れた区間ほど多く配置します（1区間あたり最大50本）。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | false |
| 編集条件 | `BoneSubdivisionCount > 0` |
| カテゴリ | Bones&#124;Bone Subdivision |

### BoneConstraintSubdivisionCount

**横方向分割数** - 横方向のBoneConstraintに沿って挿入するコリジョン代理ダミー（bridge dummy）の分割数。隣接チェーン（列）間の隙間を埋めて貫通を防ぎます。0で無効。`BoneSubdivisionCount` とは独立。

| プロパティ | 値 |
|-----------|-----|
| 型 | int32 |
| デフォルト | 0 |
| 範囲 | 0 - 10 |
| カテゴリ | Bones&#124;Bone Subdivision |

### BoneConstraintSubdivisionFeedbackScale

**フィードバック強度** - bridge dummy が受けたコリジョンの押し出しを端点ボーンに伝える強さ（0=伝えない、1=標準）。剛性が強すぎる場合は下げます。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 1.0 |
| 範囲 | 0.0 - 2.0 |
| 編集条件 | `BoneConstraintSubdivisionCount > 0` |
| カテゴリ | Bones&#124;Bone Subdivision |

## ウォームアップ設定

### WarmUpFrames

**ウォームアップフレーム数** - 物理の空回し回数。物理処理が落ち着いてから開始・表示したい際に使用します。

| プロパティ | 値 |
|-----------|-----|
| 型 | int32 |
| デフォルト | 0 |
| 範囲 | 0 以上 |

### bNeedWarmUp

**ウォームアップ有効化** - 次の評価でウォームアップを行うフラグ。`WarmUpFrames` が1以上なら空回しを行い、実行後は自動で `false` に戻ります。`ResetDynamics` のときの空回しは、このフラグではなく `bUseWarmUpWhenResetDynamics` で決まります。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | false |

### bUseWarmUpWhenResetDynamics

**リセット時ウォームアップ** - ResetDynamics時に物理の空回しを行うフラグ。`bNeedWarmUp` が `false` でも、`WarmUpFrames` が1以上なら空回しを行います。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | true |

## カーブによる制御

以下のパラメータはカーブで制御可能です。RootBoneから対象ボーンまでの長さを、RootBone配下の最長経路の長さ（ダミーボーンを含む）で割ったボーン長比（0.0〜1.0）でカーブを評価し、基準値へ乗算します。短い枝の末端は `1` 未満です。カーブのY値は実値ではなく倍率です（例: 基準値 `0.05` × カーブの倍率 `0.5` = 適用値 `0.025`）。

| カーブ | 説明 |
|-------|------|
| DampingCurveData | Dampingパラメータを補正 |
| StiffnessCurveData | Stiffnessパラメータを補正 |
| WorldDampingLocationCurveData | WorldDampingLocationパラメータを補正 |
| WorldDampingRotationCurveData | WorldDampingRotationパラメータを補正 |
| RadiusCurveData | Radiusパラメータを補正 |
| LimitAngleCurveData | LimitAngleパラメータを補正 |

:::tip
カーブを使用することで、根元は硬く先端は柔らかくといった設定が可能です。
:::

## 高度な設定

### bUpdatePhysicsSettingsInGame

**ゲーム中パラメータ更新** - 各ボーンの物理パラメータを毎フレーム更新するフラグ。無効にするとパフォーマンスが僅かに改善しますが、実行中に物理パラメータを変更することが不可能になります。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | true |

### ResetBoneTransformWhenBoneNotFound

**ボーン未検出時リセット** - 制御対象のボーンが見つからない場合にTransformをリセットするフラグ。基本的には無効を推奨。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | false |
