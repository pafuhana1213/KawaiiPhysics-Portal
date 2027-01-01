---
sidebar_position: 4
title: "ランタイム制御"
description: "ゲーム実行中にBlueprint・C++・AnimNotifyからKawaiiPhysicsのAlpha、外力、パラメータ、TimeScale、リセットを動的制御するガイド。"
---

# ランタイム制御

<FeatureLead since="v1.17+（v1.22でAPI刷新）" audience="TA・プログラマー向け" sample="06_Runtime（展示 6.9）">
`UKawaiiPhysicsLibrary` を使って、ゲーム実行中に物理の ON/OFF（Alpha）・外力・パラメータ・TimeScale・リセットをスレッドセーフに制御できます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: 'カットシーンや特定アクション中だけ物理を止めたり、ダメージ時に衝撃で髪を吹き飛ばしたい',
      solution: 'Component 単位の一括 API（SetAlphaOnComponent / AddExternalForcesOnComponent）で、GameplayTag 指定の対象だけ即座に制御できます',
    },
    {
      problem: 'スロー演出でアニメーションを遅くしたとき、揺れだけが通常速度のまま浮いてしまう',
      solution: 'v1.22+ の TimeScale をアニメーション速度に合わせることで、自然なスロー表現に揃えられます',
    },
    {
      problem: 'ワープやリスポーンの瞬間に髪や服が大きく暴れてしまう',
      solution: 'ResetDynamics と Warm Up を組み合わせることで、落ち着いた初期状態からシームレスに再開できます',
    },
  ]}
/>

![ランタイム制御の流れ](/img/generated/runtime-control-flow.svg)

*ノード参照または Component を起点に、パラメータ変更・Alpha・外力・リセットを呼び出す全体像です。*

## どの制御方法を選ぶか

`UKawaiiPhysicsLibrary` の関数は `BlueprintThreadSafe` のため、AnimGraph のノード関数やワーカースレッドからも安全に呼べます。

| やりたいこと | おすすめの手段 |
|---|---|
| Component 全体の物理を ON/OFF・外力追加（GameplayTag で絞り込み可） | `*OnComponent` 系関数（`SetAlphaOnComponent` / `AddExternalForcesOnComponent`） |
| 特定ノードの重力・風・Damping・リセットを細かく制御 | `FKawaiiPhysicsReference`（ノード参照）経由の Setter / `ResetDynamics` |
| モーションのタイミングや区間に紐づけたい | [AnimNotify / AnimNotifyState](/docs/features/animnotify) |
| ベース設定を変えずに一時的に揺れ方を変えたい | [Settings Multiplier](/docs/features/settings-multipliers) / [一時効果 API](/docs/api/transient-effects) |

---

## 1. 有効・無効の切り替え（Alpha 制御） {#alpha}

ノード単体の bool 有効/無効プロパティはないため、**Alpha（`0.0` = 物理 OFF / `1.0` = 物理 ON）** で制御するのが推奨です。`FilterTags` で特定の [KawaiiPhysicsTag](/docs/parameters/external-forces) だけに絞れます。

<Tabs>
<TabItem value="bp" label="Blueprint">

1. 対象の `SkeletalMeshComponent` を用意します。
2. **`Set Alpha on Component`**（v1.22+）を呼び出し、`Alpha` に `0.0`〜`1.0` を渡します。
3. 特定部位だけ変えたい場合は `Filter Tags` に `KawaiiPhysics.Hair` などを指定します。

</TabItem>
<TabItem value="cpp" label="C++">

```cpp
#include "KawaiiPhysicsLibrary.h"

FGameplayTagContainer FilterTags;
FilterTags.AddTag(FGameplayTag::RequestGameplayTag(TEXT("KawaiiPhysics.Hair")));

// 0.0 で物理OFF（元アニメーション）、1.0 で物理ON
UKawaiiPhysicsLibrary::SetAlphaOnComponent(
    GetMesh(),
    0.0f,
    FilterTags,
    /*bFilterExactMatch=*/ false
);
```

</TabItem>
</Tabs>

:::note v1.22.0 での名前変更（非推奨 API について）
v1.22.0 で `SetAlphaToComponent` / `GetAlphaFromComponent` は非推奨になり、**`SetAlphaOnComponent`** / **`GetAlphaOnComponent`** に統一されました。旧名も互換性のため動作しますが、新規実装では `*OnComponent` を使用してください。
:::

- **アニメーション中の自動制御**：[AnimNotifyState: Set Alpha](#animnotifystate-setalpha) を利用できます。
- **デバッグ用途の一括停止**：コンソール変数 `a.AnimNode.KawaiiPhysics.Enable 0` で全ノードを停止できます（[コンソール変数](/docs/advanced/console-variables)）。

---

## 2. 外力の動的適用

外力は `FInstancedStruct`（[外力プリセット](/docs/features/external-force-presets)）として追加します。爆発・被弾の衝撃には **`bIsOneShot = true`**、エリア内の風や上昇気流のような継続的な力には `bIsOneShot = false` を使い、不要になったら `RemoveExternalForcesOnComponent` で除去します。

<DocVideo
  src="/video/sample/external-force-volume.mp4"
  poster="/video/sample/external-force-volume.jpg"
  alt="台に乗って左右に動くキャラクターが、ピンクの枠に入ると髪が上へ吹き上がり、枠から出ると元に戻る録画"
  caption="公式サンプル展示 6.9：枠に入ると AddExternalForcesOnComponent で上向きの外力（Basic × 100）を追加し、出ると RemoveExternalForcesOnComponent で除去します。"
/>

<Tabs>
<TabItem value="bp" label="Blueprint">

**Component へ一括追加（ゲームスレッドから簡単）**

1. `Make Instanced Struct` で外力プリセット（例：`KawaiiPhysics_ExternalForce_Basic`）を作成します。
2. **`Add External Forces on Component`** に `Mesh Comp`、`External Forces`、`Owner`（通常は `Self`）、`Filter Tags` を渡します。
3. 継続的な外力を解除するときは、同じ `Owner` を渡して **`Remove External Forces on Component`** を呼びます。

</TabItem>
<TabItem value="cpp" label="C++">

```cpp
// Component 単位で一括追加・除去（v1.22+ 推奨名）
UKawaiiPhysicsLibrary::AddExternalForcesOnComponent(
    GetMesh(),
    ExternalForces, // TArray<FInstancedStruct>
    this,           // Owner（除去時のキー）
    FilterTags,
    /*bFilterExactMatch=*/ false,
    /*bIsOneShot=*/ false
);

// 不要になったら Owner 単位で除去
UKawaiiPhysicsLibrary::RemoveExternalForcesOnComponent(
    GetMesh(),
    this,
    FilterTags,
    /*bFilterExactMatch=*/ false
);
```

</TabItem>
</Tabs>

:::note v1.22.0 での名前変更
`AddExternalForcesToComponent` / `RemoveExternalForcesFromComponent` は非推奨になり、**`AddExternalForcesOnComponent`** / **`RemoveExternalForcesOnComponent`** に置き換わりました。単一ノード向けの `AddExternalForce` も非推奨となり、`ExecResult` ピン付きの `AddExternalForceWithExecResult` が推奨です（旧名も互換性のため動作します）。
:::

---

## 3. ノード参照の取得とパラメータ変更

重力・風・`PhysicsSettings` などの個別パラメータを変更するには、まず `FKawaiiPhysicsReference`（ノード参照）を取得します。各 Setter は同じ `FKawaiiPhysicsReference` を返すため、チェーンして連続設定できます。

<Tabs>
<TabItem value="bp" label="Blueprint">

1. AnimGraph の KawaiiPhysics ノードに **Anim Node Function**（例：`On Update`）をバインドします。
2. 関数内で **`Convert to Kawaii Physics`**（または Pure 版）を使い、`FAnimNodeReference` を `FKawaiiPhysicsReference` に変換します。
3. `Set Gravity` や `Set Physics Settings` などをチェーンしてつなぎます。

*Component / AnimInstance から一括収集したい場合は `Collect Kawaii Physics Nodes From Component` / `Collect Kawaii Physics Nodes From Anim Instance` も利用できます。*

</TabItem>
<TabItem value="cpp" label="C++">

```cpp
// AnimNodeReference からノード参照を取得
EAnimNodeReferenceConversionResult Result;
FKawaiiPhysicsReference KawaiiPhysics =
    UKawaiiPhysicsLibrary::ConvertToKawaiiPhysics(Node, Result);

// 重力・風・物理設定をチェーンして動的変更
KawaiiPhysics = UKawaiiPhysicsLibrary::SetGravity(KawaiiPhysics, FVector(0, 0, -980.0f));
KawaiiPhysics = UKawaiiPhysicsLibrary::SetWindScale(KawaiiPhysics, 2.0f);
KawaiiPhysics = UKawaiiPhysicsLibrary::SetEnableWind(KawaiiPhysics, true);

FKawaiiPhysicsSettings Settings = UKawaiiPhysicsLibrary::GetPhysicsSettings(KawaiiPhysics);
Settings.Damping = 0.2f;
Settings.Stiffness = 0.1f;
KawaiiPhysics = UKawaiiPhysicsLibrary::SetPhysicsSettings(KawaiiPhysics, Settings);
```

</TabItem>
</Tabs>

:::note 変更が反映されない場合
`SetPhysicsSettings` などの動的変更は、ノードの `bUpdatePhysicsSettingsInGame`（デフォルト `true`）が有効な場合に毎フレーム反映されます。無効化するとわずかに軽量化できますが、実行中の変更が反映されなくなります。
:::

<details>
<summary>主なパラメータ系関数一覧（全一覧は UKawaiiPhysicsLibrary へ）</summary>

| 関数 | 内容 |
|---|---|
| `SetGravity` / `GetGravity` | 重力ベクトル |
| `SetEnableWind` / `SetWindScale` | 風の有効化・スケール |
| `SetPhysicsSettings` / `GetPhysicsSettings` | Damping / Stiffness / Radius などの一括設定 |
| `SetDummyBoneLength` | 末端ダミーボーン長（再初期化を自動予約） |
| `SetBoneSubdivisionCount` | ボーン分割数（再初期化を自動予約） |
| `SetTeleportDistanceThreshold` / `SetTeleportRotationThreshold` | テレポート判定しきい値 |
| `SetAllowWorldCollision` | ワールドコリジョンの有効化 |
| `SetLimitsDataAsset` | コリジョン Data Asset の差し替え |

全関数は [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library) を参照してください。

</details>

---

## 4. 物理の時間を遅く・速くする（TimeScale） {#timescale}

<VersionBadge>v1.22+</VersionBadge>

スロー演出などでアニメーションだけを遅くするとき、ノードの [TimeScale](/docs/parameters/physics#timescale) を同じ倍率に揃えると、揺れの速度も自然に一致します。

| 方法 | 向いている場面 | 手順の概要 |
|---|---|---|
| **AnimBP ピン接続** | AnimBP 内で毎フレーム決める値 | Details で `TimeScale` ピン表示を ON にし変数をつなぐ（範囲外は `0.01〜10` に自動クランプ） |
| **ノードプロパティ API** | ゲームイベントから特定ノードだけ切替 | 専用 Setter はないため `SetNodeFloatProperty` で `"TimeScale"` を指定 |
| **Sequencer** | カットシーンのスローに合わせる | Actor BP に **Expose to Cinematics** な float 変数を作り、AnimBP で読んで `TimeScale` ピンへ接続 |

<Tabs>
<TabItem value="bp" label="Blueprint（ノードプロパティ API）">

`Set Node Float Property` に `Property Name = "TimeScale"`、`Value = 0.25` を渡して設定します（`Get Node Float Property` は設定値をそのまま返しますが、実際の計算では `0.01〜10` にクランプされます）。

</TabItem>
<TabItem value="cpp" label="C++（ノードプロパティ API）">

```cpp
EKawaiiPhysicsAccessResult Result;
KawaiiPhysics = UKawaiiPhysicsLibrary::SetNodeFloatProperty(
    Result, KawaiiPhysics, TEXT("TimeScale"), 0.25f
);
```

</TabItem>
</Tabs>

- **`CustomTimeDilation` との違い**：Actor の `CustomTimeDilation` は AnimBP 自体の再生も遅くするため、すでに遅くしたアニメーションが二重に遅くなります。揺れだけを合わせたいときは `TimeScale` を使ってください。
- **物理を止めたいとき**：`TimeScale` は `0` にできません（下限 `0.01`）。物理効果を消したい場合は [Alpha](#alpha) を `0` にしてください（元ポーズへ戻す動作になります）。
- **プリセット対象外**：`TimeScale` は `RuntimeOnly` 分類のため、[プリセット](/docs/features/settings-presets#runtime-only)を適用しても実行中の値は上書きされません。また、[Sequencer の Settings Multiplier トラック](/docs/features/sequencer)も `TimeScale` は変更しません。

属性アクセスの条件は [ノード属性とプリセット API](/docs/api/runtime-properties#details-property-access) を参照してください。

---

## 5. リセット（ResetDynamics）

テレポート・リスポーン・大きなアニメーション遷移時に物理状態を初期状態へ戻します。

<Tabs>
<TabItem value="bp" label="Blueprint">

Anim Node Function 内などで `Convert to Kawaii Physics (Pure)` を呼び、成功したら **`Reset Dynamics`** を実行します。

</TabItem>
<TabItem value="cpp" label="C++">

```cpp
bool bOk = false;
FKawaiiPhysicsReference Ref;
UKawaiiPhysicsLibrary::ConvertToKawaiiPhysicsPure(Node, Ref, bOk);
if (bOk)
{
    UKawaiiPhysicsLibrary::ResetDynamics(Ref);
}
```

</TabItem>
</Tabs>

:::note リセット時の Warm Up
ノードの `bUseWarmUpWhenResetDynamics`（デフォルト `true`）が有効で `WarmUpFrames` が 1 以上の場合、`bNeedWarmUp` が `false` でもリセット時に `WarmUpFrames` 分の空回しが行われ、落ち着いた状態から再開します。
:::

---

## 6. イベント連携

### AnimNotify / AnimNotifyState {#animnotify}

<VersionBadge>v1.17+ / v1.20+ / v1.22+</VersionBadge>

アニメーションタイムライン上から直接制御したい場合は、専用の AnimNotify / AnimNotifyState を使います（詳細は [AnimNotify](/docs/features/animnotify)）。

| クラス | 種類 | 内容 |
|---|---|---|
| `AnimNotify_KawaiiPhysicsAddExternalForce` | AnimNotify | その瞬間に外力を 1 回適用（OneShot） |
| `AnimNotifyState_KawaiiPhysicsAddExternalForce` | AnimNotifyState | 区間中、外力を継続適用（Begin で追加・End で除去） |
| `AnimNotifyState_KawaiiPhysicsSetAlpha` | AnimNotifyState | 区間中、物理のブレンド率（Alpha）を制御 |

### AnimNotifyState: Set Alpha {#animnotifystate-setalpha}

アニメーション中に物理のブレンド率をカーブまたは固定値で制御する AnimNotifyState です（内部的に Component の Alpha を設定します）。

```text
アニメーションタイムライン:
[=======================================]
     [--Set Alpha: 0.0 -> 1.0--]
     ↑                        ↑
     開始（物理OFF）          終了（物理ON）
```

特定モーション中だけ物理を無効化したいときや、カットシーンの前後で滑らかにブレンドしたいときに便利です。

<details>
<summary>C++ 例：ゲームプレイイベント（被弾など）から衝撃を与える</summary>

```cpp
// ダメージを受けたとき、衝撃を外力プリセットとして適用
void AMyCharacter::OnDamageReceived(float Damage, FVector HitDirection)
{
    // FKawaiiPhysics_ExternalForce_Basic を構築して FInstancedStruct 化し、
    // AddExternalForcesOnComponent(..., /*bIsOneShot=*/ true) で適用します。
}
```

詳しくは [UKawaiiPhysicsLibrary リファレンス](/docs/api/kawaiiphysics-library) を参照してください。

</details>
