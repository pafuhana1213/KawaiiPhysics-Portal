---
title: "Feature Samples"
description: "KawaiiPhysics公式サンプルの7テーマ展示一覧と操作ガイド。調整したい動きに合わせて対応する展示を探せます。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# Feature Samples

<FeatureLead since="v1.22+" audience="アーティスト・TA向け" sample="L_KPS_AllExamples">
公式サンプルの展示を7つのテーマに整理し、単機能ごとの比較と専用 Animation Blueprint をエディタから直接見比べられるようにしています。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '完成済みのキャラクター AnimBP だけでは、どのパラメータが動きに効いているのか切り分けにくい',
      solution: '1項目ずつ比較できる展示と専用 AnimBP を並べてあり、設定値と結果の差をひと目で確認できます',
    },
    {
      problem: '揺れ・貫通・風・ランタイム制御のうち、自分の課題に合う機能がどれか探すのに時間がかかる',
      solution: '7テーマ構成と悩み別ガイドから、目的の展示と関連ドキュメントへ最短でたどり着けます',
    },
    {
      problem: 'エディタ上で展示を見ながら、対応する AnimBP や解説ページを毎回手動で探すのが手間',
      solution: 'PIE 中のショートカット（B / H キー）や看板のボタンから、AnimBP とドキュメントを1クリックで開けます',
    },
  ]}
/>

## 悩み別：最初に見るテーマ {#artist-start}

| 調整したいこと | 最初に見るテーマ | 見比べるポイント |
|---|---|---|
| 止まっても髪の揺れが収まらない | `02_PhysicsSettings` | 毛先が落ち着くまでの時間（Damping / Stiffness の個別比較） |
| 髪や服が体へ貫通する | `03_Collision` | 同じモーションでのコリジョン形状の位置と、体との距離 |
| 風が一様で単調に見える | `04_Forces`（展示 4.9〜4.14） | 根元と毛先の時間差、強弱の変化、突風の効果 |
| 動作中だけ揺れを変えたい | `06_RuntimeControl` | 効果の入り方、持続時間、元に戻るまでの挙動 |

完成形の組み合わせを見たい場合は、`07_Showcase` の部位別 AnimBP を確認してから単機能展示へ戻ると、各設定の役割を整理しやすくなります（7テーマには既存機能も含まれます）。

<DocFigure
  src="/img/sample-level.png"
  alt="DampingとStiffnessの値別展示、コリジョン形状、World CollisionのOFFとONが並ぶ旧サンプルの実画面"
  caption="旧バージョンのサンプル画面例（v1.22.0 の7テーマ構成以前）。Damping / Stiffness の列は1項目ずつの比較、右パネルは World Collision の OFF / ON 比較です。"
/>

## 展示の開き方と操作 {#details-levels}

| 用途 | コンテンツの場所 |
|---|---|
| テーマ別の展示 | `Content/KawaiiPhysicsSample/Examples/` |
| 全テーマを一箇所で確認 | `Content/KawaiiPhysicsSample/L_KPS_AllExamples` |

`L_KPS_AllExamples` には7テーマすべての展示が並べて配置されています。見たいテーマが決まっている場合は、`Examples/` 内の該当レベルと AnimBP を直接開くこともできます。

### PIE 中のキー操作と看板ボタン {#details-navigation}

レベルを開いて **Play（PIE）** を開始し、ビューポート内をクリックするとキーボード操作が有効になります。

| PIE 中のキー | 動作 |
|---|---|
| `Z` / `X` | 同じテーマ内の前 / 次の展示へ移動 |
| `PageUp` / `PageDown` | 前 / 次のテーマへ移動 |
| `H` | 現在の展示に対応するドキュメントページをブラウザで開く |
| `B` | 現在の展示の Animation Blueprint をエディタで開く |

エディタ上では、各展示の看板 Actor の Details にある **Open Docs** / **Open AnimBP** ボタンからも開けます。看板の説明文はエディタの表示言語が日本語なら日本語、それ以外は英語で表示されます。

## 7テーマ一覧と関連ドキュメント {#details-topics}

| テーマ | 主な展示 | 関連ドキュメント |
|---|---|---|
| `01_BoneChain` | Root Bone、Dummy、除外、追加ルート、複数ノードとタグ | [ボーンチェーン設定](/docs/features/bone-chain) |
| `02_PhysicsSettings` | Damping、Stiffness、World Damping、Limit Angle、カーブ、テレポート、ウォームアップ、SkelCompMoveScale、Per Axis LimitAngle、TimeScale | [揺れ方の調整](/docs/features/physics-setup) |
| `03_Collision` | 球、カプセル、テーパードカプセル、ボックス、平面、Limits Data Asset、Physics Asset、World Collision、Simple World Collision（自動収集・形状・Skeletal Mesh・収集半径） | [コリジョン設定](/docs/features/collision-setup) / [Tapered Capsule](/docs/features/collision-setup#tapered-capsule) / [Simple World Collision](/docs/features/simple-world-collision) |
| `04_Forces` | 重力、Simple External Force、外力プリセット、AnimNotify、座標系、ボーン長倍率、Character Gravity、風（Wind Directional Source、Procedural Wind、風プリセット、突風 Notify、Shared Publisher） | [風と外力](/docs/features/wind-and-forces) / [Procedural Wind](/docs/features/procedural-wind) / [Shared Publisher](/docs/features/shared-publisher) |
| `05_Advanced` | ボーン拘束、細分化、Sync Bone、プリセット、共有コリジョン | [Bone Constraint](/docs/features/bone-constraint) / [Bone Subdivision](/docs/features/bone-subdivision) / [Sync Bone](/docs/features/sync-bone) / [プリセット](/docs/features/settings-presets) / [共有コリジョン](/docs/features/shared-collision) |
| `06_RuntimeControl` | Blueprint の Alpha・倍率・突風、NotifyState、Sequencer、PostProcess AnimBP、AnimNode Function、外力ボリューム | [Settings Multiplier](/docs/features/settings-multipliers) / [AnimNotify](/docs/features/animnotify#settings-multiplier-notifies) / [Sequencer](/docs/features/sequencer) / [ランタイム API](/docs/api/runtime-properties) |
| `07_Showcase` | TA式 鷺宮カノの完成形を部位ごとに紹介 | 各展示の Animation Blueprint を参照 |

### 03（コリジョン）と 04（外力）の展示番号 {#details-numbers}

展示数が多い `03_Collision` と `04_Forces` の番号対応一覧です。アセット名の番号は2桁（例: `ABP_02_01_Damping_Default`、`ABP_04_03_BasicExternalForce`、`ABP_07_Kano`）になっており、名前順で展示順に並びます。

| 番号 | 03_Collision の展示内容 |
|---|---|
| 3.1〜3.8 | 球、カプセル、Capsule と Tapered Capsule の比較、ボックス、平面、Limits Data Asset、Physics Asset、World Collision |
| 3.9 | Simple World Collision の Off / On |
| 3.10 | Simple World Collision が集める形状 |
| 3.11 | Skeletal Mesh Collision（None / BoundingBox / PhysicsAsset） |
| 3.12 | Gather Radius（収集範囲） |

| 番号 | 04_Forces の展示内容 |
|---|---|
| 4.1 | Gravity の Off / On |
| 4.2 | Simple External Force |
| 4.3 | 外力プリセット Basic |
| 4.4 | 外力プリセット Curve |
| 4.5 | AnimNotify / AnimNotifyState |
| 4.6 | 外力の座標系（Bone / Component / World） |
| 4.7 | ボーン長による倍率（カーブあり / なし） |
| 4.8 | キャラクターの重力（Character Gravity） |
| 4.9 | Wind（Wind Directional Source） |
| 4.10 | Procedural Wind |
| 4.11 | Procedural Wind の成分（Constant / Ripple / Sway） |
| 4.12 | 風プリセット Data Asset |
| 4.13 | 突風 Notify（Trigger Gust） |
| 4.14 | Shared Publisher（Publisher / Consumer。v1.22 では実験的機能） |

<details>
<summary>v1.21.0 のサンプルからの変更点</summary>

v1.22.0 で従来のサンプルレベル `L_KawaiiPhysicsSample` と `Samples/` フォルダを廃止し、7テーマ構成へ刷新しました。本ドキュメントの録画・スクリーンショットの一部には、v1.22.0 より前の展示を使用したものが含まれます。

</details>

## サンプルの展示例 {#check-result}

<DocFigure
  src="/img/features/sample-v117.png"
  alt="AnimNotifyとVolume、AnimNode・DataAsset・PhysicsAssetのコリジョン元、外力の空間、スカートの比較が並ぶ旧サンプル画像"
  caption="v1.17 当時の旧サンプル画面です。右上はコリジョン定義元、左下は外力の座標系、右下はスカートの当たり方の比較です（画面内の Sequencer は旧展示で、v1.22.0 の Settings Multiplier トラックではありません）。"
/>

## キャラクターと画像の利用条件 {#credits}

- **Grayちゃん**: 配布元 URL（公開 README 記載）: `http://rarihoma.xvs.jp/products/graychan`
- **TA式 鷺宮カノ**: [株式会社TA](https://xta.co.jp/) 提供。Copyright (c) 2025 株式会社TA All rights reserved。[利用規約](https://uzurig.com/ja/terms_of_use_jp/)

プラグイン本体のライセンスと、同梱キャラクターの利用条件は別々に確認してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [Animation Blueprintのノード](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-blueprint-nodes-in-unreal-engine) — AnimGraph のノード追加・接続・Details 編集（UE 5.7。必要に応じて [UE 5.8 英語版](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-nodes-in-unreal-engine) も参照してください）

<span id="prerequisites" hidden />
<span id="first-pass" hidden />
<span id="troubleshooting" hidden />
<span id="details-credits" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"prerequisites": "/docs/getting-started/feature-samples#details-levels", "first-pass": "/docs/getting-started/feature-samples#details-navigation", "troubleshooting": "/docs/getting-started/feature-samples#details-navigation", "details-credits": "/docs/getting-started/feature-samples#credits"}} to="/docs/getting-started/feature-samples#details-levels" label="関連する仕様・操作へ" />
