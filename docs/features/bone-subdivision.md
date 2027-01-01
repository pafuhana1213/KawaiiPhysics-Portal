---
sidebar_position: 9
title: "Bone Subdivision（ボーン細分化）"
---

import DocVideo from '@site/src/components/DocVideo';

# Bone Subdivision（ボーン細分化）

:::tip バージョン情報
v1.21.0で追加
:::

**Bone Subdivision** は、実スケルトンを一切変更せずに、KawaiiPhysicsのシミュレーション内部だけで実ボーンの間に仮想的な「ボーン間ダミー」を挿入し、コリジョン判定の解像度を上げる機能です。

## 解決する課題

物理シミュレーション対象のボーン同士が離れていると、その**間**ではコリジョン判定が行われず、形状をすり抜けてしまうことがあります（典型例: 長いボーンで構成されたスカートが脚を貫通する）。

Bone Subdivisionは実ボーンの間にダミーボーンを挿入することで、コリジョンや拘束をより細かく効かせ、この貫通を防ぎます。

<DocVideo src="/video/sample/bone-subdivision.mp4" poster="/video/sample/bone-subdivision.jpg" alt="BoneSubdivisionCount 0の鎖は青い小球をすり抜け、2の鎖は小球に引っかかる録画" caption="公式サンプル展示5.3の実機録画を、球が見える距離まで寄せて撮影したものです。ボーンの間に置いた青い球に対し、Count 0（左）の鎖はそのまま通り抜けますが、Count 2（右）の鎖は挿入された仮想の点で球に当たり、球の横で折れ曲がります。右ではbBoneSubdivisionCollisionOnlyを有効にし、ダミーを当たり判定のみに使用しています。" />

:::note 内部的な動作
挿入されるダミーは実スケルトンには存在せず（`BoneIndex` が負）、最終出力時に自動で除外されます。結果は実ボーンにのみ反映されるため、リグやアニメーションには影響しません。挿入数はボーン間距離とコリジョン半径から自動補正され、セグメントが重ならないようにクランプされます。
:::

## 縦方向の細分化（Bone Subdivision）

`Bones > Bone Subdivision` カテゴリで設定します。いずれもデフォルトではAnimGraphのピンが非表示になっており、詳細パネルから設定します。

### BoneSubdivisionCount

**ダミー分割数** - 隣接するボーン間に挿入するダミーボーンの最小分割数です。コリジョン検出の精度を向上させます（`0` で無効）。

| プロパティ | 値 |
|-----------|-----|
| 型 | int32 |
| デフォルト | 0（無効） |
| 範囲 | 0〜10 |
| カテゴリ | Bones&#124;Bone Subdivision |

### bBoneSubdivisionCollisionOnly

**コリジョン専用** - 有効にすると、ボーン間ダミーの速度積分（重力・風など）をスキップし、実ボーン間の補間位置からコリジョンと拘束・制限にのみ参加します。軽量で、多くの貫通対策ではこれで十分です。ダミーの配置数には影響しません。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | true |
| 編集条件 | `BoneSubdivisionCount > 0` |
| カテゴリ | Bones&#124;Bone Subdivision |

- **true（コリジョン専用・デフォルト）**: 実ボーンのシミュレーション結果を補間してダミーを配置し、コリジョン・Bone Constraint・角度/平面制限に参加します。軽量です。
- **false（フル物理）**: ダミーも速度・重力・風・剛性を含むシミュレーションに参加します。最も自然ですが処理コストが高くなります。

:::warning v1.22での挙動の変更
v1.21.0では、コリジョン専用（`bBoneSubdivisionCollisionOnly` が有効）のSubdivisionを使うと、何にも当たっていない鎖でも揺れ方が変わっていました。Stiffnessの基準に、実ボーンの親ではなくボーン間ダミーの前のステップの位置を使っていたためです。v1.22でこの不具合を修正し、Stiffnessが設定どおりに効くようになりました。

`bBoneSubdivisionCollisionOnly` はデフォルトで有効のため、v1.21.0で `BoneSubdivisionCount` を1以上にしていたアセットは、v1.22で揺れ方が変わります。更新後に揺れ方を確認し、必要に応じてStiffnessなどを調整し直してください。
:::

### bBoneSubdivisionDensifyByRadius

**半径による密度補正** - 半径に応じてダミーを追加配置し、コリジョン球でボーン間をほぼ隙間なく覆います。`BoneSubdivisionCount` を最小値として、ボーン間が半径に対して離れている区間ほど多く配置します（近接区間は最小値のまま、1区間あたり最大50本）。

| プロパティ | 値 |
|-----------|-----|
| 型 | bool |
| デフォルト | false |
| 編集条件 | `BoneSubdivisionCount > 0` |
| カテゴリ | Bones&#124;Bone Subdivision |

:::warning
有効中に `Radius` / `RadiusCurve` を変更した場合、ダミー数の再計算には再初期化（Animation Blueprintの再コンパイルなど）が必要なことがあります。
:::

## 横方向の細分化（BoneConstraint Subdivision / Bridge）

縦方向だけでなく、隣接するボーンチェーン（列）の**間**を埋める機能です。スカートのように複数の縦チェーンが並ぶ構成で、列と列の隙間からの貫通を防ぎます。`BoneConstraintSubdivisionCount` と `BoneSubdivisionCount` を組み合わせると、布面に2Dグリッド状のコリジョン点が並びます。

横方向の拘束ペアそのものの設定方法は [Bone Constraint（ボーン間拘束）](/docs/features/bone-constraint) を参照してください。

![横方向の細分化（Bridge）の概念図](/img/generated/bridge-subdivision-concept.svg)

*BoneConstraint Subdivisionなし（左）では列の隙間からコリジョンがすり抜けて貫通します。あり（右）では横方向のBone Constraintに沿ってコリジョン点（bridge dummy）が挿入され、隙間を埋めて貫通を防ぎます。*

### BoneConstraintSubdivisionCount

**横方向分割数** - 横方向のBone Constraintに沿って挿入するコリジョン代理ダミー（bridge dummy）の分割数です。隣接チェーン間の隙間をコリジョン点で埋めて貫通を防ぎます（`0` で無効）。

| プロパティ | 値 |
|-----------|-----|
| 型 | int32 |
| デフォルト | 0（無効） |
| 範囲 | 0〜10 |
| カテゴリ | Bones&#124;Bone Subdivision |

端点コリジョンがすでに重なっている接続（間隔 ≤ 2×半径）には挿入されません。`BoneSubdivisionCount` とは独立して動作します。

### BoneConstraintSubdivisionFeedbackScale

**フィードバック強度** - bridge dummyが受けたコリジョンの押し出しを、両端の実ボーンへ伝える強さです（`0` で伝達なし、`1` で標準）。列の間に入り込んだコリジョンが実ボーンを押し出せるようになり、貫通を防ぐ中核として働きます。反発が強すぎる場合は値を下げてください。

| プロパティ | 値 |
|-----------|-----|
| 型 | float |
| デフォルト | 1.0 |
| 範囲 | 0.0〜2.0 |
| 編集条件 | `BoneConstraintSubdivisionCount > 0` |
| カテゴリ | Bones&#124;Bone Subdivision |

### bExcludeFromSubdivision（BoneConstraint側）

個々の `FModifyBoneConstraint` には `bExcludeFromSubdivision` フラグがあり、特定の拘束をbridge細分化の対象から除外できます。

## デバッグ表示

エディタのデバッグ描画では、ボーンの種類が色分けされます。

| 種類 | 色 |
|-----|-----|
| ボーン間ダミー（inter-bone dummy） | シアン |
| 末端ダミー（tip dummy） | 赤 |
| 実ボーン | 黄 |

## パフォーマンス上の注意

:::warning
ダミーボーンは増えるほどコリジョンや拘束の計算コストが上がります。生成数が多すぎる場合は警告ログが出力されます。しきい値は **Project Settings > Plugins > Kawaii Physics** の `Inter-Bone Dummy Warning Threshold`（デフォルト: 100）および `Bridge Dummy Warning Threshold`（デフォルト: 200）で調整でき、`0` で警告を無効化できます（詳細は [プロジェクト設定](/docs/advanced/project-settings#performance-warnings) を参照してください）。

まずは `BoneSubdivisionCount` を小さい値（1〜2）から試し、必要に応じて `bBoneSubdivisionDensifyByRadius` を有効化してください。
:::

## Blueprintからの制御

ランタイムで以下のBlueprint関数から設定を変更できます。

| 関数 | 説明 |
|------|------|
| `Set/Get Bone Subdivision Count` | 縦方向ダミー分割数（変更時に再初期化） |
| `Set/Get Bone Subdivision Collision Only` | コリジョン専用の切り替え |
| `Set/Get Bone Constraint Subdivision Count` | 横方向ダミー分割数（変更時に再初期化） |
| `Set/Get Bone Constraint Subdivision Feedback Scale` | フィードバック強度（即時反映） |

詳しくは [KawaiiPhysics Library](/docs/api/kawaiiphysics-library) を参照してください。

## 関連ページ

- [Bone Constraint（ボーン間拘束）](/docs/features/bone-constraint)
- [コリジョン設定](/docs/features/collision-setup)
- [Sync Bone](/docs/features/sync-bone)
- [リミットパラメータ](/docs/parameters/limits)
- [パフォーマンス最適化](/docs/advanced/performance)
- [プロジェクト設定](/docs/advanced/project-settings)
