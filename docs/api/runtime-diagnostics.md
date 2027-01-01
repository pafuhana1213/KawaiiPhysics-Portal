---
title: "GetRuntimeNodeInfosOnComponent"
---

import LegacyReference from '@site/src/components/LegacyReference';

import DocFigure from '@site/src/components/DocFigure';

# GetRuntimeNodeInfosOnComponent

:::tip バージョン情報
v1.22.0で追加
:::

## 概要 {#when-to-use}

髪が体へ食い込むとき、画面上の見た目だけでは、入力の姿勢・揺れた後の位置・コリジョン半径のどこを見直すべきか判断しにくいことがあります。設定を変更して再生するだけでは、動いているボーンと設定したコリジョン形状の対応関係も追いにくくなります。

Runtime診断では、直近の計算結果からボーン位置・半径・コリジョン形状の情報を取得できます。元の位置と揺れた後の位置を比較し、想定と異なる値を調査する材料として活用できます（食い込みの原因を自動で判定する機能ではありません）。

このAPIは診断データのみを返すため、図のようなデバッグ描画や記録UIが必要な場合は呼び出し側で実装してください。

<DocFigure src="/img/generated/artist-runtime-diagnostics-ja.svg" alt="入力ポーズの点線チェーンと評価後のオレンジ色チェーンを重ね、実効半径の円と青いコリジョンカプセルを比較する概念図" caption="診断データの読み方を示す概念図です。点線は入力位置、オレンジは評価後位置と実効半径、青はコリジョンを表します。実際のUE画面や実測結果ではありません。" />

## GetRuntimeNodeInfosOnComponentの呼び出し {#details-query}

Blueprintの `Kawaii Physics` カテゴリにある関数へ、対象の `MeshComp`、`FilterTags`、`bFilterExactMatch` を渡します。出力は `OutInfos` と `OutError`、戻り値は一致したノード数です。C++の宣言は次のとおりです。

```cpp
static int32 GetRuntimeNodeInfosOnComponent(
    USkeletalMeshComponent* MeshComp,
    const FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch,
    TArray<FKawaiiPhysicsRuntimeNodeInfo>& OutInfos,
    FString& OutError);
```

1. **GameThreadで対象ComponentのTick完了後**に呼び出してください。並列アニメーション評価中には呼び出さないでください。同じActorのTick内に配置しただけではComponentのTickより後に実行される保証はないため、Tickグループ（例: `TG_PostPhysics`）やTickの依存関係（`AddTickPrerequisiteComponent`）で実行順序を明示してください。
2. `FilterTags` が空の場合はすべてのKawaiiPhysicsノードが対象となり、本体のAnimInstanceに加えてLinked AnimInstanceおよびPostProcessも走査します。タグの完全一致が必要な場合は `bFilterExactMatch = true` を指定してください。
3. 戻り値が `-1` の場合は `OutError` を確認してください。`0` は一致するノードがない状態、正の整数は取得した配列の件数を示します。呼び出しごとに `OutInfos` と `OutError` はリセットされます。
4. 各要素の `bEvaluated` が `true` であることを確認してから位置情報を参照してください。未評価の状態では `Bones` / `Limits` の位置に有効な値は入っていません。

`bEvaluated` は直近の評価で生成された変換キャッシュの有無を示すフラグであり、現在のフレームで新たに評価されたことを保証するものではありません。

## 取得できる情報 {#details-fields}

| 結果 | 主な内容 |
|---|---|
| `FKawaiiPhysicsRuntimeNodeInfo` | `AnimInstanceClassName`、`NodeIndex`、`RootBone`、`Tag`、`SimulationSpace`、`bEvaluated`、`SimulationToComponent` |
| `Bones` | ボーン名、配列内Index / ParentIndex、物理計算後の `Location`、入力ポーズの `PoseLocation`、実効 `Radius`、`LengthRateFromRoot`、`bSkipSimulate` |
| `Limits` | 形状、定義元（生成元）、元配列名・Index、追従ボーン、有効状態、位置・回転・寸法 |
| `Constraints` | 接続するボーンIndex・名前、AnimNode / DataAsset / AutoDummyの定義元（生成元） |

位置と寸法は**Component Space**基準で、距離単位はcmです。半径には一時設定倍率も反映されます。なお、`bNonUniformScale = true` の場合、半径や寸法は近似値となるため厳密な形状判定には適しません。

ダミーボーンの `BoneName` は `None` で、`DummyType` に `Tip`（末端）、`InterBone`（実ボーン間）、`Bridge`（横拘束上）が入ります。`ParentIndex` や拘束のIndexは `Bones` 配列の添字を参照しており、Skeletonのボーン番号とは異なります。`bSkipSimulate` はチェーン根元など、入力ポーズに固定されるボーンを示します。

## コリジョンデータの制約 {#details-collision-limits}

`Limits` の `SourceArrayName` と `SourceIndex` は元設定との照合に使用します。`bEnabled` は単なる設定フラグではなく、無効設定や寸法などを考慮した直近評価での実際の使用状態です。形状ごとのパラメータとして、Capsuleは `Start` が+Z側・`End` が-Z側、Tapered Capsuleは `Radius0` / `Radius1`、Boxは半サイズ `Extent`、Planeは `PlaneNormal`、内側Sphereは `bInnerSphere` で識別します。

**Convex形状は `Limits` に含まれません。** Simple World CollisionのConvex件数は `NumConvexLimits`、代替形状の設定は `ConvexFallbackShape` から取得できます。そのため、`Limits` の描画結果にConvexが表示されなくても、Convexとの衝突判定自体が無効になっているわけではありません。

## 関連する診断API {#details-related-diagnostics}

- `GetSimpleWorldColliderCount` と `GetSimpleWorldColliderCountOnComponent` は、Sphere / Capsule / TaperedCapsule / Box に加えて地面BoxとConvexを含む件数を返します。後者は一致したノードごとの件数を合算するため、複数ノードが同じ共有形状を参照している場合は一意なワールド形状数とは一致しません。
- `GetSimpleWorldCollisionDebugInfo` は、収集件数や地面ソースなどSubsystem側の情報を取得するGameThread専用・`DevelopmentOnly` のAPIです。ノード未初期化・機能OFF・Shippingビルド等で対象エントリが存在しない場合は `false` を返します。
- `GetSharedPublisherDebugInfo` もGameThread専用で、Shared Publisherの診断情報を取得します。未初期化やShippingビルド等で対象エントリが存在しない場合は `false` を返します。`NumReaders` はSimple World Collisionの受信側ノード数であり、Procedural Windの風を受け取る受信側ノードは含まれません。Shared Publisherはv1.22時点では実験的機能（Experimental）です。

Simple World Collisionの収集の仕組みは[Simple World Collision](/docs/features/simple-world-collision)を、アセット設定の一覧監査は[Kawaii Node Audit](/docs/features/node-audit)を参照してください。Kawaii Node Auditがエディタ上のアセット設定を監査するのに対し、本ページのAPIは実行時の評価結果を扱います。

## 関連するUE公式ドキュメント {#ue-docs}

- [Animation Blueprintのノード](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-blueprint-nodes-in-unreal-engine) — AnimGraphのノード追加・接続・Details編集を確認できます。 (UE 5.7)
  [UE 5.8版（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-nodes-in-unreal-engine)も参照できます。日本語ページの表示版は5.7です。

<span id="artist-preparation" hidden />
<span id="details-artist-preparation-notes" hidden />
<span id="artist-operation" hidden />
<span id="details-artist-operation-notes" hidden />
<span id="artist-results" hidden />
<span id="details-artist-results-notes" hidden />
<span id="technical-reference" hidden />
<span id="details-technical-reference" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-preparation": "/docs/api/runtime-diagnostics#details-query", "details-artist-preparation-notes": "/docs/api/runtime-diagnostics#details-query", "artist-operation": "/docs/api/runtime-diagnostics#details-query", "details-artist-operation-notes": "/docs/api/runtime-diagnostics#details-query", "artist-results": "/docs/api/runtime-diagnostics#details-fields", "details-artist-results-notes": "/docs/api/runtime-diagnostics#details-fields", "technical-reference": "/docs/api/runtime-diagnostics#details-query", "details-technical-reference": "/docs/api/runtime-diagnostics#details-query"}} to="/docs/api/runtime-diagnostics#details-query" label="関連する仕様・操作へ" />
