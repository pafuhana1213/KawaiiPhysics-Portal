---
sidebar_position: 4
title: "カーブエディタ"
---

import RootToTip from '@site/static/img/generated/curve-root-to-tip.svg';
import HairExample from '@site/static/img/generated/curve-hair-example.svg';
import SkirtExample from '@site/static/img/generated/curve-skirt-example.svg';

<span id="カーブエディタ" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="curve-editor" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

# カーブエディタ

<span id="概要" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="overview" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

<FeatureLead audience="アーティスト・TA向け" sample="02_PhysicsSettings（展示 2.6）">
髪の根元と毛先、スカートの腰と裾のように、ボーンチェーンの位置に応じて各物理パラメータの倍率を滑らかに変化させます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '根元から毛先まで同じ硬さだと、棒のようにまっすぐ揺れてしなやかさが出ない',
      solution: 'Stiffness カーブで根元 1.0 → 先端 0.1 に下げ、根元のシルエットを保ちつつ毛先をしなやかに揺らせます',
    },
    {
      problem: 'スカートの裾だけ脚とのコリジョン余裕を広げたいのに、全体を太くすると腰まわりが不自然になる',
      solution: 'Radius カーブで腰 1.0 → 裾 3.0 に上げ、裾側だけ広いコリジョン半径を確保できます',
    },
  ]}
/>

<DocVideo
  src="/video/sample/curve-stiffness.mp4"
  poster="/video/sample/curve-stiffness.jpg"
  alt="Stiffness 0.2の鎖はまっすぐなまま斜めに揺れ、StiffnessCurveで先端の倍率を下げた鎖は先端側が大きくしなる録画"
  caption="公式サンプル展示 2.6：2本とも Stiffness = 0.2。左（カーブなし）はまっすぐ揺れ、右（根元 1 → 先端 0 のカーブ）は先端側ほど大きくしなります。"
/>

<span id="カーブの読み方" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="reading-curves" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

## カーブの読み方 {#reading-the-curve}

- **横軸（X）**：Root Bone からの**ボーン長比**（根元 `0` → 先端 `1`）。`X = 1` は配下の最長経路の末端（ダミーボーンを含む）で、短い枝の末端は `1` 未満になります。
- **縦軸（Y）**：**基準値に掛ける倍率**。各ボーンに適用される値は `基準値 × カーブの倍率` で決まります（実値を直接入力するわけではありません）。

<RootToTip style={{display: 'block', width: '100%', maxWidth: '420px', height: 'auto'}} />

<span id="使用例" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="設定例" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="setting-examples" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="尻尾" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="tail" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

## よくある使用例 {#examples}

以下は `X = 1` に達する末端を持つチェーンの模式図です（紫の点が根元、緑の点が先端を示します）。

<span id="髪の毛" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="髪の毛-先端ほど形に戻る力を弱める" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="hair-reduce-the-return-force-toward-the-tip" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

### 髪の毛：先端ほど元の形に戻る力を弱める {#hair}

根元側のシルエットを保ちつつ毛先をしなやかにしたい場合は、`Stiffness` の倍率を根元から先端へ下げます（Root Bone 自体は入力ポーズに追従します）。

<HairExample style={{display: 'block', width: '100%', maxWidth: '420px', height: 'auto'}} />

- **キーの例**：根元 `(0, 1.0)` → 先端 `(1, 0.1)`
- **計算例**：基準値 `0.5` の場合、根元は `0.5 × 1.0 = 0.5`、先端は `0.5 × 0.1 = 0.05` になります（図の点線は入力ポーズ、実線は変位後のイメージです）。

<span id="スカート" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="スカート-裾ほど衝突半径を大きくする" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="skirt-increase-the-collision-radius-toward-the-hem" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

### スカート：裾ほどコリジョン半径を大きくする {#skirt}

脚に対するコリジョン余裕を腰より裾で広く取りたい場合は、`Radius` の倍率を裾へ向かって上げます。

<SkirtExample style={{display: 'block', width: '100%', maxWidth: '420px', height: 'auto'}} />

- **キーの例**：腰 `(0, 1.0)` → 裾 `(1, 3.0)`
- **計算例**：基準値 `5 cm` の場合、半径は腰で `5 cm`、裾で `15 cm` になります（図の青い円がボーンのコリジョン半径、オレンジのカプセルが脚のコリジョンです）。**スカートの布自体を膨らませる設定ではありません。**

<span id="カーブの設定" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="setting-up-curves" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

## エディタでの設定手順 {#setting-up-a-curve}

1. AnimGraph で KawaiiPhysics ノードを選択します。
2. Details の `Physics Settings > Curves`（日本語 UI: **物理設定 > カーブ**）で対象のカーブを展開します。
3. カーブエディタでキーを追加し、位置（X）と倍率（Y）を編集します（中間キーや補間方法も変更できます）。
4. プレビューで動きを確認しながら、基準値とカーブを微調整します。

![Detailsの検索欄にStiffnessと入力した状態。Physics SettingsのStiffnessは0.2で、物理設定 > カーブのボーン長割合によるStiffness Rate補正に、左上の(0, 1)から右下の(1, 0)へ下がる直線のカーブが表示されている](/img/editor/stiffness-curve-details-ja.webp)

*公式サンプル展示 2.6 の Details。日本語 UI では `Stiffness Rate by Bone Length Rate` が **ボーン長割合によるStiffness Rate補正** と表示されます。*

<span id="カーブ-vs-固定値" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />
<span id="curve-vs-fixed-value" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

:::tip 調整の順番
まず固定値で全体の揺れ方を整えてから、根元と先端の差を出したい項目だけカーブを追加すると迷わず調整できます。
:::

<span id="対応パラメータ" style={{display: 'block', height: 0, scrollMarginTop: 'calc(var(--ifm-navbar-height) + 1rem)'}} />

## カーブ対応パラメータ（6項目） {#supported-parameters}

すべて同じ「ボーン長比 × 倍率」のルールで設定します。

| Details の表示名 | 対象パラメータ |
|---|---|
| `Damping Rate by Bone Length Rate` | 減衰（Damping） |
| `Stiffness Rate by Bone Length Rate` | 剛性（Stiffness） |
| `World Damping Location Rate by Bone Length Rate` | ワールド位置減衰 |
| `World Damping Rotation Rate by Bone Length Rate` | ワールド回転減衰 |
| `Radius Rate by Bone Length Rate` | コリジョン半径（Radius） |
| `LimitAngle Rate by Bone Length Rate` | 角度制限（Limit Angle） |

各カーブプロパティ（`DampingCurveData` ほか）の仕様は [物理パラメータ](/docs/parameters/physics) を参照してください。
