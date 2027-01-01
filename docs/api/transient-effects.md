---
title: "UKawaiiPhysicsLibrary — 一時効果・風"
---

import DocFigure from '@site/src/components/DocFigure';

# UKawaiiPhysicsLibrary — 一時効果・風

:::tip バージョン情報
v1.22.0で追加
:::

一時設定倍率、突風、風パラメータ、Shared PublisherをBlueprint・C++から制御します。演出の設定は[Settings Multiplier](/docs/features/settings-multipliers)と[Procedural Wind](/docs/features/procedural-wind)を参照してください。

## Blueprintから開始・停止 {#settings-blueprint}

| 対象 | 開始 | 停止 |
|---|---|---|
| ノード参照 | `StartPhysicsSettingsMultiplier` | `StopPhysicsSettingsMultiplier` |
| Component | `StartPhysicsSettingsMultiplierOnComponent` | `StopPhysicsSettingsMultiplierOnComponent` |

Startの `OutHandle` を保存しておき、同じ対象とハンドルを指定してStopを呼び出します。Component版は本体のAnimInstanceに加えてLinked AnimInstanceとPostProcessのノードも収集します。`FilterTags` が空の場合は全ノードが対象となり、`bFilterExactMatch = false` の場合は親タグでの一致を許可します。戻り値はリクエストをキューへ登録したノード数です。

`Duration` はBlend In / Blend Outを含む合計時間です。正の値で台形エンベロープになり、`0` は無効（何も実行しない）、負の値ではStopが呼ばれるまで保持されます。`BlendInTime + BlendOutTime` が `Duration` を超える場合は、合計が `Duration` に収まるように両者を同じ比率で短縮します。なお、負の `Duration` を指定した場合、Start側の `BlendOutTime` は無視され、Stop時に指定した値が解除フェードに使用されます。

`Duration` と `BlendInTime` / `BlendOutTime` は、ノードの物理時間（アニメーションの `DeltaTime` × ノードの [TimeScale](/docs/parameters/physics#timescale)）で進行します。URO / LODでアニメーション評価が止まったり、`TimeScale` が `1` 未満だったりすると、実時間としては長く延びます。

Stopを呼び出すと、現在の適用率から `0` へ線形フェードアウトします。`Blend Out` が `0` の場合は即時解除されます。未評価の同一ハンドルに対してStopを呼んだ場合は、解除フェード時間が上書きされます。

実効倍率は `Lerp(1, Scale, EnvelopeAlpha)` で計算します。

## C++継続更新とスレッド条件 {#settings-cpp-driven}

`GenerateTransientHandle`、`PushPhysicsSettingsMultiplier`、`PushPhysicsSettingsMultiplierOnComponent` はC++専用でBlueprintには公開されていません。事前生成した同じハンドルで継続的に更新し、終了時はStopを呼び出します。未設定ハンドルのPushは無効（何も実行せず）となり、ノード参照版の `ExecResult` は `NotValid` を返します。

同一ハンドルでPushを呼び出すと既存エントリが更新され、Stop後のフェード中であっても外部駆動状態へ戻ります。通常のオーバーロードは時間経過で自動終了しませんが、Component版のリース（lease）付きオーバーロードは、指定した評価回数だけ更新が届かない場合に自動でフェードアウトします。URO / LODによる停止中に同一ハンドルでPushを繰り返した場合は、未評価キューに最新値のみが保持されます。

AnimGraphの `BlueprintThreadSafe` 文脈でComponentを収集する場合は呼び出し元自身だけを対象にしてください。他オブジェクトの収集は、そのオブジェクトが評価中でないGameThreadで行います。Blueprintで無期限保持する場合は負の `Duration` でStartを呼び出しますが、任意AlphaのPush更新はBlueprintには公開されていません。

AnimNotifyやSequencerからの利用方法は[アニメーションNotify](/docs/features/animnotify#settings-multiplier-notifies)と[Kawaii Physics Settings Multiplier](/docs/features/sequencer)を、ノード属性APIの共通仕様は[UKawaiiPhysicsLibrary](/docs/api/runtime-properties)を参照してください。

## APIと適用範囲 {#wind-programmer-details}

### 突風・一時外力API {#wind-突風一時外力api}

ゲーム中のイベントに合わせて短時間だけ風を追加する場合は、`UKawaiiPhysicsLibrary` のハンドル付きAPIを使用します。保存済みの `External Forces` 配列を増やす操作ではなく、ランタイム専用の一時外力として適用されます。

| API | 用途 |
|-----|------|
| `StartProceduralWindGust` | 単一ノードへの突風開始と `OutHandle` の取得 |
| `StartProceduralWindGustOnComponent` | Component内の対象ノードへの突風開始（Linked / PostProcessを含み、タグ絞り込み可能） |
| `AddTransientExternalForce` / `AddTransientExternalForceOnComponent` | 外力構造体と `LifetimeSeconds` の指定による汎用一時外力の追加 |
| `StopTransientExternalForce` / `StopTransientExternalForceOnComponent` | 保存したハンドルを指定した一時外力の早期停止 |

突風の `Strength` はピーク強度、`Duration` は立ち上がり・維持・減衰を含む期間です。維持時間は `max(0, Duration - RiseTime - DecayTime)` から決まります。`GustDirection` が非ゼロならワールド空間の方向を使い、ゼロなら既存のProcedural Windから方向・空間・ボーンフィルタ等を引き継ぎます。ノード単位APIの `ExternalForceIndex = -1` は最初の有効なProcedural Windを継承元にします。

`RiseTime + DecayTime` が `Duration` を超える場合は、合計が `Duration` に収まるように両方を同じ比率で短縮し、維持時間は `0` になります。`Duration` には正の有限値を指定してください。`0` 以下や有限でない値では突風は開始されず、ノード単位APIは `NotValid`、Component APIは `0`、共有突風APIは `false` を返し、ハンドルは未設定のままになります。

突風の `Duration` と汎用一時外力の `LifetimeSeconds` は、ノードの物理時間で進行します。ノードの [TimeScale](/docs/parameters/physics#timescale) が `0.5` であれば、実時間では2倍の長さになります。ただし、継承元の風がShared Publisherの風を使用している間は、突風もそのPublisher側の風時間に従って進行し、ノードの `TimeScale` には従いません。Publisherの風が無効になるか、継承元の風時間が巻き戻った場合は、以降はノード自身の物理時間で進行して終了します。

`bRealTimeEnvelope` のデフォルトは `true` で、Procedural Wind側の `TimeScale`（風時間の倍率）を無視して進行します（ノードの `TimeScale` には従います）。`false` にすると、継承したProcedural Windの `TimeScale` の影響も受けます。いずれの設定でもアニメーション評価に依存するため、URO / LODで評価が停止すると実時間としての継続期間は延びます。

停止時の `BlendOutTime` は突風と同じ時間基準で進行し、Procedural Windを現在値から線形フェードアウトさせます。`0` や有限でない値を指定した場合は即時除去されます。すでに停止フェード中の突風へ再度Stopを呼んでも、終了までの時間は延びません。なお、汎用一時外力にはフェードアウト処理がなく、寿命を短縮する動作になります。

一時外力は**ノードあたり8件まで**で、上限を超過すると最も古い項目から破棄されます。ノード再初期化やBlueprint再コンパイルでも失われます。`IsTransientHandleSet` はIDが設定済みかのみを判定するため、外力が現在も有効に存在しているかの判定には使えません。失効したハンドルでStopを呼んだ場合は何も行いません。

外力の `Initialize(Context)` は、初回使用の直前に評価中のワーカースレッドで呼ばれます。`ExternalOwner` やカーブアセットなど、有効な（非nullの）`UObject` 参照を含む外力は安全のため拒否されるため、すべての外力を一時外力として利用できるわけではありません。

Component APIの戻り値は要求をキューへ登録したノード数です。空の `FilterTags` は全ノード対象になります。AnimGraphの評価文脈から呼ぶ場合は呼び出し元のComponentに限定し、別オブジェクトへの操作は対象が評価中でないGameThreadで行ってください。詳細は[UKawaiiPhysicsLibrary](/docs/api/runtime-properties)を参照してください。アニメーションに合わせて発生させる方法は[AnimNotify / NotifyState](/docs/features/animnotify#settings-multiplier-notifies)で説明しています。

### 風プリセット・動的パラメータの詳細 {#wind-風プリセット動的パラメータの詳細}

**KawaiiPhysics Wind Preset Data Asset** は風の調整値を保存するアセットです。[UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets)がノード設定全体を扱うのに対し、こちらはProcedural Wind専用です。`Presets` 配列の各要素に `PresetName`、`PresetTag`、および風の各調整値を設定します。タグの照合は完全一致です。

`ApplyProceduralWindPreset` はノード参照と外力インデックスへ、`ApplyProceduralWindPresetOnComponent` はタグで選んだComponent内の風へ適用要求を送ります。変更は次の `PreApply` で反映されます。Data Assetは事前ロードしておき、シミュレーション中の編集や再ロードは避けてください。

`ToDynamicParams()` が更新するのは次の11項目です。

- `ConstantForce`
- `SwayForce`、`SwayPeriod`
- `RippleForce`、`RipplePeriod`、`RippleTipPhaseDelay`
- `StrengthCycleRange`、`StrengthCyclePeriod`
- `RandomForce`、`RandomForcePeriod`
- `WindDirectionNoiseAngle`

`WindDirection`、有効状態、位相オフセット、`TimeScale`、`WindDirectionNoisePeriod` はこのプリセット適用では変更されません。また、風の新規要素自体を追加するAPIではありません。

Data Asset未指定または `Presets` が空の場合は、組み込みタグ `KawaiiPhysics.WindPreset.Breeze` / `Strong` / `Storm` を使用できます。要素のあるData Assetを指定した場合はその中のみを検索し、一致しなくても組み込みタグへはフォールバックしません。無効なタグも失敗扱いになります。

個別の値を変更する場合は `FKawaiiProceduralWindDynamicParams` と `SetProceduralWindParameters` / `SetProceduralWindParametersOnComponent` を使用します。対応する `bOverride...` が `true` の項目のみが更新されます。たとえば定常風だけを変更したい場合は、`bOverrideConstantForce` と `ConstantForce` を設定し、他の `bOverride...` は `false` にします。

`GetProceduralWindParameters` は未反映の同フレーム内リクエストも合成した値を返し、すべての `bOverride...` フラグが `true` の状態で出力されます。この戻り値を一部編集してSetへ渡す方法と、変更したい項目だけを有効にした新しい構造体を渡す方法を使い分けられます。波形とプリセットの比較には[Wind Scope](/docs/features/wind-scope)も活用できます。

## ランタイム制御 {#publisher-runtime-control}

:::warning 実験的機能
Kawaii Physics Shared Publisherはv1.22時点では実験的機能（Experimental）です。今後のバージョンで、ここで説明するAPIを含めて設定や挙動が変更される可能性があります。
:::

`UKawaiiPhysicsLibrary` では、Shared Publisher向けに `SetSharedPublisherEnabled`、`SetSimpleWorldCollisionSettingsOnSharedPublisher`、`SetProceduralWindParametersOnSharedPublisher`、`StartProceduralWindGustOnSharedPublisher`、`StopProceduralWindGustOnSharedPublisher`、`GetSharedPublisherDebugInfo` を提供しています。Actorと共有タグで対象を指定し、戻り値で成否を確認してください。共有タグはPublisherの `Shared Group Tag` と完全一致で照合され、親タグでは一致しません。

変更要求は即時に全ノードへ反映されるのではなく、Publisherの次回更新時に処理されます。有効状態（Enabled）とコリジョン設定の実行時上書きは再初期化でノード側の設定へ戻りますが、風パラメータの更新はShared Windの設定へ反映されるため再初期化後も保持されます。

Publisherは風の13パラメータと突風状態も共有します。共有パラメータの更新には `SetProceduralWindParametersOnSharedPublisher`、共有突風の開始・停止には `StartProceduralWindGustOnSharedPublisher` / `StopProceduralWindGustOnSharedPublisher` を使用します。これらは各ノードへ一時外力を追加するハンドル付きAPIとは別の仕組みです。共有突風は最大8件まで加算され、上限を超えると最も古い突風から破棄されます。停止APIを呼び出すと、その時点で動作中の共有突風すべてが停止します。対象範囲や保持期間の詳細は[Kawaii Physics Shared Publisher](/docs/features/shared-publisher)を参照してください。

関連するプロパティ制御APIは[UKawaiiPhysicsLibrary](/docs/api/runtime-properties)、診断情報の取得は[GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics)を参照してください。

## 関連ページ

- [v1.22の新機能一覧](/docs/preview)
- [外力プリセット](/docs/features/external-force-presets)

## 関連するUE公式ドキュメント {#ue-docs}

- [Gameplay Tags（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-gameplay-tags-in-unreal-engine) — タグ辞書への登録と階層を確認できます。KawaiiPhysics固有の一致条件は各リファレンスを参照してください。 (UE 5.8; English)
- [アニメーション通知](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-notifies-in-unreal-engine) — Notifyトラックへの追加、NotifyStateの区間、発火条件を確認できます。 (UE 5.8)
- [Data Assets（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — データをアセットとして保存する仕組みと、既存クラスのData Assetインスタンスの作成を確認できます。 (UE 5.8; English)
