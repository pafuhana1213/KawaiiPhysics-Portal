---
title: "Feature Samples"
description: "KawaiiPhysics公式サンプルの7テーマ展示一覧と操作ガイド。調整したい動きに合わせて対応する展示を探せます。"
---

import LegacyReference from '@site/src/components/LegacyReference';

import DocFigure from '@site/src/components/DocFigure';

# Feature Samples

:::tip バージョン情報
このページの展示は、v1.22.0以降の公式サンプルに含まれています。
:::

「髪の揺れが収まらない」「服が体へめり込む」「風の変化が単調に見える」といった課題を調整するとき、完成済みのAnimation Blueprint（AnimBP）だけでは、どの設定が効いているのかを切り分けて確認しにくいことがあります。

公式サンプルでは展示を7テーマに整理しており、各展示の専用AnimBPをエディタから直接開けます。調整したい動きに対応する展示を選んで設定と結果を見比べることで、自分のキャラクターへ反映する際の参考にできます。

## テーマ一覧 {#artist-start}

| 調整したいこと | 最初に見るテーマ | 見比べるポイント |
|---|---|---|
| 止まっても髪の揺れが収まらない | `02_PhysicsSettings` | 毛先が落ち着くまでの時間（DampingとStiffnessを個別に比較） |
| 髪や服が体へ貫通する | `03_Collision` | 同じモーションでのコリジョン形状の位置と、体との距離 |
| 風が一様で単調に見える | `04_Forces`（展示4.9〜4.14） | 根元と毛先の時間差、強弱の変化、突風の効果 |
| 動作中だけ揺れを変えたい | `06_RuntimeControl` | 効果の入り方、持続時間、元に戻るまでの挙動 |

完成形を確認したい場合は、`07_Showcase` の部位別AnimBPを見たあとで単機能の展示へ戻ると、各設定の役割を整理しやすくなります。7テーマには既存機能も含まれており、すべてがv1.22.0の新機能というわけではありません。

<DocFigure src="/img/sample-level.png" alt="DampingとStiffnessの値別展示、コリジョン形状、World CollisionのOFFとONが並ぶ旧サンプルの実画面" caption="旧バージョンのサンプル画面です（v1.22.0の7テーマ構成ではありません）。Damping / Stiffnessの列は1項目ずつの比較、World CollisionのパネルはOFF / ONの比較例です。" />

### テーマと関連ページ {#details-topics}

| テーマ | 主な展示 | 関連ドキュメント |
|---|---|---|
| `01_BoneChain` | Root Bone、Dummy、除外、追加ルート、複数ノードとタグ | [ボーンチェーン設定](/docs/features/bone-chain) |
| `02_PhysicsSettings` | Damping、Stiffness、World Damping、Limit Angle、カーブ、テレポート、ウォームアップ、SkelCompMoveScale、Per Axis LimitAngle、TimeScale | [揺れ方の調整](/docs/features/physics-setup) |
| `03_Collision` | 球、カプセル、テーパードカプセル、ボックス、平面、Limits Data Asset、Physics Asset、ワールドコリジョン、Simple World Collision（自動収集、対応形状、スケルタルメッシュのコリジョン、収集半径） | [コリジョン設定](/docs/features/collision-setup)、[Tapered Capsule Collision](/docs/features/collision-setup#tapered-capsule)、[Simple World Collision](/docs/features/simple-world-collision) |
| `04_Forces` | 重力、Simple External Force、外力プリセット、AnimNotify、座標系、ボーン長による倍率、キャラクターの重力、風（Wind Directional Source、Procedural Windの成分、風プリセットData Asset、突風Notify、Shared Publisher） | [風と外力](/docs/features/wind-and-forces)、[Procedural Wind](/docs/features/procedural-wind)、[Kawaii Physics Shared Publisher](/docs/features/shared-publisher) |
| `05_Advanced` | ボーン拘束、細分化、Sync Bone、プリセット、共有コリジョン | [共有コリジョン](/docs/features/shared-collision)、[UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets) |
| `06_RuntimeControl` | BlueprintのAlpha・倍率・突風、NotifyState、Sequencer、PostProcess AnimBP、AnimNode Function、外力ボリューム | [Settings Multiplier](/docs/features/settings-multipliers)、[AnimNotify / AnimNotifyState](/docs/features/animnotify#settings-multiplier-notifies)、[Kawaii Physics Settings Multiplier](/docs/features/sequencer)、[UKawaiiPhysicsLibrary](/docs/api/runtime-properties) |
| `07_Showcase` | TA式 鷺宮カノの完成形を部位ごとに紹介 | 各展示のAnimation Blueprintを参照 |

### 03と04の展示番号 {#details-numbers}

コリジョンと外力のテーマは展示数が多いため、番号と内容の対応を以下にまとめます。

| 番号 | 展示 |
|---|---|
| 3.1〜3.8 | 球、カプセル、CapsuleとTapered Capsuleの比較、ボックス、平面、Limits Data Asset、Physics Asset、World Collision |
| 3.9 | Simple World CollisionのOff / On |
| 3.10 | Simple World Collisionが集める形状 |
| 3.11 | Skeletal Mesh CollisionのNone / BoundingBox / PhysicsAsset |
| 3.12 | Gather Radius（収集範囲） |

| 番号 | 展示 |
|---|---|
| 4.1 | GravityのOff / On |
| 4.2 | Simple External Force |
| 4.3 | 外力プリセット Basic |
| 4.4 | 外力プリセット Curve |
| 4.5 | AnimNotify / AnimNotifyState |
| 4.6 | 外力の座標系（Bone / Component / World） |
| 4.7 | ボーン長による倍率（カーブあり / なし） |
| 4.8 | キャラクターの重力（Character Gravity） |
| 4.9 | Wind（Wind Directional Source） |
| 4.10 | Procedural Wind |
| 4.11 | Procedural Windの成分（Constant / Ripple / Sway） |
| 4.12 | 風プリセット Data Asset |
| 4.13 | 突風Notify（Trigger Gust） |
| 4.14 | Shared Publisher（Publisher / Consumer。v1.22では実験的機能） |

アセット名の番号は2桁です（例: `ABP_02_01_Damping_Default`、`ABP_04_03_BasicExternalForce`、`ABP_07_Kano`）。名前順に並べると展示の順になります。

:::note v1.21.0のサンプルからの変更
v1.22.0で従来のサンプルレベル `L_KawaiiPhysicsSample` と `Samples/` フォルダを廃止し、7テーマの展示に刷新しました。このサイトの録画やスクリーンショットの一部は、v1.22.0より前の展示を使用しています。
:::

## レベル一覧 {#details-levels}

| 用途 | コンテンツの場所 |
|---|---|
| テーマ別の展示 | `Content/KawaiiPhysicsSample/Examples/` |
| 全テーマを一箇所で確認 | `Content/KawaiiPhysicsSample/L_KPS_AllExamples` |

全テーマのレベル（`L_KPS_AllExamples`）には、各テーマ別のレベルがすべて並べて配置されています。確認したい項目が決まっている場合は、該当テーマのレベルとAnimation Blueprintを直接開いて確認してください。

## 展示の操作 {#details-navigation}

`Content/KawaiiPhysicsSample/L_KPS_AllExamples` またはテーマ別レベルを開き、Play（PIE）を開始してビューポート内をクリックすると、キーボード操作が有効になります。

| PIE中のキー | 動作 |
|---|---|
| Z / X | 同じテーマ内の前 / 次の展示へ移動 |
| PageUp / PageDown | 前 / 次のテーマへ移動 |
| H | 現在の展示に対応するドキュメントページをブラウザで開く |
| B | 現在の展示のAnimation Blueprintをエディタで開く |

エディタ上では、看板ActorのDetailsにある **Open Docs** / **Open AnimBP** ボタンからも開けます。看板の説明文は、エディタの表示言語が日本語の場合は日本語、それ以外の場合は英語で表示されます。**Open Docs** は各展示に対応する機能解説ページへリンクしているため、展示ごとに異なるページが開きます。

## サンプルの展示例 {#check-result}

<DocFigure src="/img/features/sample-v117.png" alt="AnimNotifyとVolume、AnimNode・DataAsset・PhysicsAssetのコリジョン元、外力の空間、スカートの比較が並ぶ旧サンプル画像" caption="v1.17当時の旧サンプル画面です。右上はコリジョンの定義元、左下は外力の座標系、右下はスカートの当たり方の比較です（画面内のSequencerは旧展示であり、v1.22.0のSettings Multiplierトラックではありません）。" />

## キャラクターと画像の利用条件 {#credits}

- **Grayちゃん**: 配布元URL（公開README記載）: `http://rarihoma.xvs.jp/products/graychan`
- **TA式 鷺宮カノ**: [株式会社TA](https://xta.co.jp/)提供。Copyright (c) 2025 株式会社TA All rights reserved。[利用規約](https://uzurig.com/ja/terms_of_use_jp/)

プラグイン本体のライセンスと、同梱キャラクターの利用条件は別々に確認してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [Animation Blueprintのノード](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-blueprint-nodes-in-unreal-engine) — AnimGraphのノード追加・接続・Details編集を確認できます（UE 5.7）。日本語版ドキュメントの対応バージョンはUE 5.7のため、必要に応じて [UE 5.8版（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-nodes-in-unreal-engine) も参照してください。

<span id="prerequisites" hidden />
<span id="first-pass" hidden />
<span id="troubleshooting" hidden />
<span id="details-credits" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"prerequisites": "/docs/getting-started/feature-samples#details-levels", "first-pass": "/docs/getting-started/feature-samples#details-navigation", "troubleshooting": "/docs/getting-started/feature-samples#details-navigation", "details-credits": "/docs/getting-started/feature-samples#credits"}} to="/docs/getting-started/feature-samples#details-levels" label="関連する仕様・操作へ" />
