---
title: "GetRuntimeNodeInfosOnComponent"
description: "実行中のKawaiiPhysicsノードからボーン位置・半径・コリジョン形状などの診断データを取得するAPIリファレンス。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# GetRuntimeNodeInfosOnComponent

<FeatureLead since="v1.22.0+" audience="Blueprint / C++ リファレンス">
実行中の KawaiiPhysics ノードから、直近の評価結果（ボーン位置・入力ポーズ・実効半径・コリジョン形状・拘束）を取得する診断 API のリファレンスです。エディタ上のアセット設定監査は <Link to="/docs/features/node-audit">Kawaii Node Audit</Link> をご覧ください。
</FeatureLead>

## やりたいこと別早見表 {#when-to-use}

髪が体へ食い込む際、入力姿勢・揺れ後の位置・実効半径・コリジョン形状の対応関係をデータとして取得し、調査や独自デバッグ描画・記録 UI に活用できます（食い込み原因の自動判定や描画自体は呼び出し側で実装します）。

| やりたいこと | 使う API | スレッド / ビルド制約 |
|---|---|---|
| ボーン位置・実効半径・コリジョン・拘束を一括取得する | [`GetRuntimeNodeInfosOnComponent`](#details-query) | **GameThread（Tick 完了後）** |
| 収集済み Simple World Collider 件数を取得する | [`GetSimpleWorldColliderCount` / `OnComponent`](#details-related-diagnostics) | 通常利用可 |
| Subsystem 側の収集件数・地面ソースなどを確認する | [`GetSimpleWorldCollisionDebugInfo`](#details-related-diagnostics) | **GameThread 専用・`DevelopmentOnly`** |
| Shared Publisher の Reader 数などを確認する <VersionBadge variant="experimental">実験的機能</VersionBadge> | [`GetSharedPublisherDebugInfo`](#details-related-diagnostics) | **GameThread 専用** |

<DocFigure src="/img/generated/artist-runtime-diagnostics-ja.svg" alt="入力ポーズの点線チェーンと評価後のオレンジ色チェーンを重ね、実効半径の円と青いコリジョンカプセルを比較する概念図" caption="診断データの読み方を示す概念図です。点線は入力位置、オレンジは評価後位置と実効半径、青はコリジョンを表します。実際の UE 画面や実測結果ではありません。" />

---

## GetRuntimeNodeInfosOnComponent の呼び出し {#details-query}

Blueprint の `Kawaii Physics` カテゴリにある関数へ、対象の `MeshComp`、`FilterTags`、`bFilterExactMatch` を渡します。出力は `OutInfos` と `OutError`、戻り値は一致したノード数です。

<details>
<summary>C++ シグネチャを見る</summary>

```cpp
static int32 GetRuntimeNodeInfosOnComponent(
    USkeletalMeshComponent* MeshComp,
    const FGameplayTagContainer& FilterTags,
    bool bFilterExactMatch,
    TArray<FKawaiiPhysicsRuntimeNodeInfo>& OutInfos,
    FString& OutError);
```

</details>

### 呼び出し手順と契約

1. **GameThread で対象 Component の Tick 完了後**に呼び出します（並列アニメーション評価中は不可）。同じ Actor の Tick に置いただけでは実行順が保証されないため、Tick グループ（例：`TG_PostPhysics`）や `AddTickPrerequisiteComponent` で順序を明示してください。
2. `FilterTags` が空なら全ノードが対象となり、本体の AnimInstance に加えて Linked AnimInstance・PostProcess も走査します。完全一致が必要な場合は `bFilterExactMatch = true` を指定します。
3. 戻り値を確認します（呼び出しごとに `OutInfos` と `OutError` はリセットされます）：
   - `-1`：エラー発生（`OutError` を確認）
   - `0`：一致するノードなし
   - 正の整数：取得した件数
4. 各要素の `bEvaluated == true` を確認してから位置情報を参照します（未評価時は `Bones` / `Limits` に有効な位置が入っていません）。なお、`bEvaluated` は直近の評価キャッシュ有無を示し、現在フレームで再評価されたことまでは保証しません。

---

## 取得できる情報 {#details-fields}

| 構造体 / 配列 | 主な内容 |
|---|---|
| `FKawaiiPhysicsRuntimeNodeInfo` | `AnimInstanceClassName`、`NodeIndex`、`RootBone`、`Tag`、`SimulationSpace`、`bEvaluated`、`SimulationToComponent` |
| `Bones` | ボーン名、配列内 Index / ParentIndex、物理計算後の `Location`、入力ポーズの `PoseLocation`、実効 `Radius`、`LengthRateFromRoot`、`bSkipSimulate` |
| `Limits` | 形状、定義元（生成元）、元配列名・Index、追従ボーン、有効状態、位置・回転・寸法 |
| `Constraints` | 接続するボーン Index・名前、AnimNode / DataAsset / AutoDummy の定義元（生成元） |

<details>
<summary>座標系・ダミーボーン・非均一スケールの仕様</summary>

- **座標系と単位**: 位置・寸法は **Component Space** 基準、単位は cm です。`Radius` には一時設定倍率も反映されます。
- **非均一スケール**: `bNonUniformScale = true` の場合、半径や寸法は近似値となるため厳密な形状判定には適しません。
- **ダミーボーンと添字**: ダミーボーンの `BoneName` は `None` で、`DummyType` に `Tip`（末端）・`InterBone`（実ボーン間）・`Bridge`（横拘束上）が入ります。`ParentIndex` や拘束の Index は `Bones` 配列の添字であり、Skeleton のボーン番号とは異なります。`bSkipSimulate` はチェーン根元など入力ポーズ固定のボーンを示します。

</details>

---

## コリジョンデータの制約 {#details-collision-limits}

- `Limits` の `SourceArrayName` と `SourceIndex` は元設定との照合に使用します。`bEnabled` は単なる設定フラグではなく、無効設定や寸法などを考慮した直近評価での実際の使用状態です。
- 形状ごとの識別パラメータ：Capsule は `Start`（`+Z` 側）/ `End`（`-Z` 側）、Tapered Capsule は `Radius0` / `Radius1`、Box は半サイズ `Extent`、Plane は `PlaneNormal`、内側 Sphere は `bInnerSphere`。

:::warning Convex 形状は `Limits` に含まれません
Simple World Collision の Convex 件数は `NumConvexLimits`、代替形状の設定は `ConvexFallbackShape` から取得します。`Limits` の描画結果に Convex が表示されなくても、Convex との衝突判定自体が無効なわけではありません。
:::

---

## 関連する診断 API {#details-related-diagnostics}

- **`GetSimpleWorldColliderCount` / `GetSimpleWorldColliderCountOnComponent`**：Sphere / Capsule / TaperedCapsule / Box に加えて地面 Box と Convex を含む件数を返します。`OnComponent` 版は一致ノードごとの件数を合算するため、複数ノードが同じ共有形状を参照している場合は一意なワールド形状数と一致しません。
- **`GetSimpleWorldCollisionDebugInfo`**：収集件数や地面ソースなど Subsystem 側の情報を取得する GameThread 専用・`DevelopmentOnly` API です。未初期化・機能 OFF・Shipping ビルド等でエントリがない場合は `false` を返します。
- **`GetSharedPublisherDebugInfo`**：GameThread 専用で Shared Publisher（v1.22 時点では実験的機能）の診断情報を取得します。エントリがない場合は `false` を返します。`NumReaders` は Simple World Collision の受信側ノード数であり、Procedural Wind の受信側ノードは含まれません。

Simple World Collision の収集仕様は [Simple World Collision](/docs/features/simple-world-collision) を参照してください。

## 関連するUE公式ドキュメント {#ue-docs}

- [Animation Blueprintのノード](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-blueprint-nodes-in-unreal-engine) — AnimGraph のノード追加・接続・Details 編集を確認できます（UE 5.7）。[UE 5.8版（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-nodes-in-unreal-engine)も参照できます。

<span id="artist-preparation" hidden />
<span id="details-artist-preparation-notes" hidden />
<span id="artist-operation" hidden />
<span id="details-artist-operation-notes" hidden />
<span id="artist-results" hidden />
<span id="details-artist-results-notes" hidden />
<span id="technical-reference" hidden />
<span id="details-technical-reference" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"artist-preparation": "/docs/api/runtime-diagnostics#details-query", "details-artist-preparation-notes": "/docs/api/runtime-diagnostics#details-query", "artist-operation": "/docs/api/runtime-diagnostics#details-query", "details-artist-operation-notes": "/docs/api/runtime-diagnostics#details-query", "artist-results": "/docs/api/runtime-diagnostics#details-fields", "details-artist-results-notes": "/docs/api/runtime-diagnostics#details-fields", "technical-reference": "/docs/api/runtime-diagnostics#details-query", "details-technical-reference": "/docs/api/runtime-diagnostics#details-query"}} to="/docs/api/runtime-diagnostics#details-query" label="関連する仕様・操作へ" />
