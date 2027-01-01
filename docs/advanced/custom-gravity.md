---
sidebar_position: 3
title: "カスタム重力"
description: "壁歩き・宇宙空間・水中浮力など、KawaiiPhysics で重力方向や強さをカスタマイズする手順と使い分け。"
---

# カスタム重力

<FeatureLead audience="アーティスト・TA・プログラマー向け">
重力ベクトルの向きや強さを自由に変えることで、壁歩き・無重力・水中浮力・部位ごとの異なる重力表現を実現します。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '壁歩きや惑星探索で重力の向きが変わっても、髪や服が常にワールド下向きへ垂れてしまう',
      solution: 'Character のカスタム重力に自動追従（Gravity プリセット）するか、ランタイムで重力方向を切り替えられます',
    },
    {
      problem: '宇宙空間の無重力や、水中でふわりと浮き上がる演出を作りたい',
      solution: 'Gravity を (0, 0, 0) や上向きベクトルに設定するだけで即座に再現できます',
    },
    {
      problem: '髪は普通に下へ垂らしつつ、羽やリボンだけ上向きに浮かせたい',
      solution: '部位ごとに KawaiiPhysics ノードを分けて、それぞれ別の Gravity を設定できます',
    },
  ]}
/>

![カスタム重力の方向別イメージ](/img/generated/custom-gravity-directions.svg)

*Gravity ベクトルの向きによる揺れ方の変化（通常・壁歩き・無重力・水中浮力）。*

## 2つの設定方法の使い分け

| やりたいこと | 使う機能 | 特徴 |
|---|---|---|
| 固定方向・無重力・浮力・自前の動的更新 | **AnimNode の `Gravity` プロパティ**（`Force` カテゴリ） | シンプルなベクトル指定。`SetGravity` で実行時変更可 |
| UE 5.3+ の Character カスタム重力・`GravityScale` に追従 | **`FKawaiiPhysics_ExternalForce_Gravity` プリセット**（`External Forces` 配列） | CharacterMovement の重力設定と自動連携 |

## 1. AnimNode の Gravity プロパティを使う

`Force` カテゴリの `Gravity`（`FVector`、単位 `cm/s²`）は **デフォルト `(0, 0, 0)`（無重力）** です。重力を効かせたい場合は明示的に設定します（通常の地球重力は `(0, 0, -980)`）。

- **`bUseWorldSpaceGravity`**（デフォルト `true`）：`true` でワールド座標系、`false` でコンポーネント座標系として解釈します。
- **`bUseDefaultGravityZProjectSetting`**：ON にするとプロジェクト設定の `DefaultGravityZ`（絶対値）が乗算されるため、`Gravity = (0, 0, -1.0)` のように方向ベクトルだけの指定で済みます。

### 実行時に重力方向を切り替える

壁歩きやエリア移動などでゲームプレイ中に重力を変える場合は、[UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library) の **`SetGravity`**（`BlueprintThreadSafe`）を呼び出します。AnimGraph の KawaiiPhysics ノードを `ConvertToKawaiiPhysics` で参照して新しい重力ベクトルを渡す手順は、[ランタイム制御](/docs/advanced/runtime-control) を参照してください。

<details>
<summary>C++ 例：Gravity の設定とランタイム変更（SetGravity）</summary>

```cpp
// 下向き（単位: cm/s²）
Node->Gravity = FVector(0, 0, -980.0f);

// 前方向
Node->Gravity = FVector(980.0f, 0, 0);

// 斜め下
Node->Gravity = FVector(0.5f, 0, -0.5f).GetSafeNormal() * 980.0f;

// 実行時にキャラクターの下方向へ合わせる（壁歩きなど）
FVector CharacterDown = -Character->GetActorUpVector();
KawaiiPhysics = UKawaiiPhysicsLibrary::SetGravity(KawaiiPhysics, CharacterDown * 980.0f);
```

</details>

## 2. Character の重力方向に自動追従する（Gravity プリセット）

UE 5.3 以降の `CharacterMovementComponent` が持つカスタム重力方向や `GravityScale` に自動追従させたい場合は、ノードの `External Forces` に **Gravity プリセット**（`FKawaiiPhysics_ExternalForce_Gravity`）を追加します。

- `bUseCharacterGravityDirection = true`：Character の重力方向へ追従
- `bUseCharacterGravityScale = true`：Character の `GravityScale` を反映

仕様や v1.22 での挙動変更は [外力プリセット（Gravity）](/docs/features/external-force-presets#gravity-v122) を参照してください。

<details>
<summary>C++ 例：FKawaiiPhysics_ExternalForce_Gravity</summary>

```cpp
FKawaiiPhysics_ExternalForce_Gravity GravityForce;
GravityForce.bUseCharacterGravityDirection = true;  // Character の重力方向に追従
GravityForce.bUseCharacterGravityScale = true;      // Character の GravityScale を使用
```

</details>

## シーン別の設定レシピ

| シーン | 設定の目安 |
|---|---|
| **壁歩きキャラクター** | 壁の法線の逆方向 `-WallNormal * 980` を `SetGravity` で更新（または Gravity プリセットで Character 追従） |
| **宇宙空間（無重力）** | `Gravity = (0, 0, 0)`（デフォルトのまま） |
| **水中（浮力）** | `Gravity = (0, 0, 300)` など上向きの弱い力を設定 |

<details>
<summary>C++ 例：壁歩き・無重力・水中浮力</summary>

```cpp
// 壁歩き：壁の法線と逆方向を重力に
void UpdateGravity(FVector WallNormal)
{
    KawaiiPhysics = UKawaiiPhysicsLibrary::SetGravity(KawaiiPhysics, -WallNormal * 980.0f);
}

// 宇宙空間（無重力）
Node->Gravity = FVector::ZeroVector;

// 水中（上向きの弱い力で浮力を表現）
Node->Gravity = FVector(0, 0, 300.0f);
```

</details>

## 部位ごとに異なる重力を適用する

同じキャラクター内で部位ごとに重力を変えたい場合は、KawaiiPhysics ノードを分けてそれぞれに `Gravity` を設定します。

```text
AnimGraph
├── KawaiiPhysics（髪：通常の重力）
│   Gravity = (0, 0, -980)
│
└── KawaiiPhysics（羽：上向きの浮力）
    Gravity = (0, 0, 200)
```
