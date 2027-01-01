---
title: "UKawaiiPhysicsLibrary — 一時効果・風"
description: "v1.22.0で追加された一時設定倍率（Settings Multiplier）、突風・一時外力、風プリセット/動的パラメータ、およびShared Publisherのランタイム制御APIリファレンス。"
---

# UKawaiiPhysicsLibrary — 一時効果・風

<FeatureLead since="v1.22.0+" audience="Blueprint / C++ リファレンス">
一時設定倍率、突風・汎用一時外力、風プリセット / 動的パラメータ、および Shared Publisher を Blueprint・C++ から制御する API 仕様です。演出の組み立て方は <Link to="/docs/features/settings-multipliers">Settings Multiplier</Link> と <Link to="/docs/features/procedural-wind">Procedural Wind</Link> をご覧ください。
</FeatureLead>

## やりたいこと別早見表

| やりたいこと | 主な API | 詳細 |
|---|---|---|
| 一時的な設定倍率を開始・停止する（Blueprint） | `StartPhysicsSettingsMultiplier*` / `StopPhysicsSettingsMultiplier*` | [Blueprint から開始・停止](#settings-blueprint) |
| 毎フレーム任意の倍率を継続駆動する（C++ 専用） | `GenerateTransientHandle` / `PushPhysicsSettingsMultiplier*` | [C++ 継続更新とスレッド条件](#settings-cpp-driven) |
| 短時間の突風・汎用一時外力を追加・停止する | `StartProceduralWindGust*` / `AddTransientExternalForce*` / `StopTransientExternalForce*` | [突風・一時外力 API](#wind-突風一時外力api) |
| 風プリセットの適用・個別パラメータの動的変更を行う | `ApplyProceduralWindPreset*` / `SetProceduralWindParameters*` / `GetProceduralWindParameters` | [風プリセット・動的パラメータの詳細](#wind-風プリセット動的パラメータの詳細) |
| Shared Publisher 経由で複数ノードへ一括反映する <VersionBadge variant="experimental">実験的機能</VersionBadge> | `*OnSharedPublisher` / `SetSharedPublisherEnabled` / `GetSharedPublisherDebugInfo` | [Shared Publisher ランタイム制御](#publisher-runtime-control) |

---

## Settings Multiplier：Blueprint から開始・停止 {#settings-blueprint}

| 対象 | 開始 | 停止 |
|---|---|---|
| ノード参照 | `StartPhysicsSettingsMultiplier` | `StopPhysicsSettingsMultiplier` |
| Component | `StartPhysicsSettingsMultiplierOnComponent` | `StopPhysicsSettingsMultiplierOnComponent` |

Start の `OutHandle` を保存しておき、同じ対象とハンドルを指定して Stop を呼び出します。Component 版は本体の AnimInstance に加えて Linked AnimInstance と PostProcess のノードも収集します。`FilterTags` が空の場合は全ノードが対象となり、`bFilterExactMatch = false` の場合は親タグでの一致を許可します。戻り値はリクエストをキューへ登録したノード数です。実効倍率は `Lerp(1, Scale, EnvelopeAlpha)` で計算します。

<details>
<summary>Duration・フェード短縮・時間基準・Stop 時の詳細仕様</summary>

- **Duration とエンベロープ**: `Duration` は Blend In / Blend Out を含む合計時間です。正の値で台形エンベロープになり、`0` は無効（何も実行しない）、負の値では Stop が呼ばれるまで保持されます。`BlendInTime + BlendOutTime` が `Duration` を超える場合は、合計が `Duration` に収まるよう両者を同率で短縮します。負の `Duration` では Start 側の `BlendOutTime` は無視され、Stop 時の値が解除フェードに使われます。
- **時間基準**: `Duration` と `BlendInTime` / `BlendOutTime` はノードの物理時間（アニメーションの `DeltaTime` × ノードの [TimeScale](/docs/parameters/physics#timescale)）で進行します。URO / LOD で評価が止まったり `TimeScale < 1` の場合は実時間として延びます。
- **Stop の挙動**: 現在の適用率から `0` へ線形フェードアウトします（`Blend Out = 0` で即時解除）。未評価の同一ハンドルに対して Stop を呼んだ場合は解除フェード時間が上書きされます。

</details>

## Settings Multiplier：C++ 継続更新とスレッド条件 {#settings-cpp-driven}

`GenerateTransientHandle`、`PushPhysicsSettingsMultiplier`、`PushPhysicsSettingsMultiplierOnComponent` は **C++ 専用**（Blueprint 非公開）です。事前生成した同じハンドルで継続更新し、終了時は Stop を呼び出します。未設定ハンドルの Push は無効となり、ノード参照版の `ExecResult` は `NotValid` を返します。

<details>
<summary>Push の更新挙動・リース・スレッド条件の詳細</summary>

- **更新と自動解除（リース）**: 同一ハンドルで Push を呼ぶと既存エントリが更新され、Stop 後のフェード中でも外部駆動状態へ戻ります。通常オーバーロードは自動終了しませんが、Component 版のリース（lease）付きオーバーロードは指定評価回数だけ更新が届かない場合に自動でフェードアウトします。URO / LOD 停止中に同一ハンドルで Push を繰り返した場合は未評価キューに最新値のみ保持されます。
- **スレッド条件**: AnimGraph の `BlueprintThreadSafe` 文脈で Component を収集する場合は呼び出し元自身のみを対象にしてください。他オブジェクトの収集は対象が評価中でない GameThread で行います。Blueprint で無期限保持する場合は負の `Duration` で Start を呼びます（任意 Alpha の Push 更新は Blueprint 非公開）。
- **連携機能**: AnimNotify / Sequencer からは [アニメーション Notify](/docs/features/animnotify#settings-multiplier-notifies) と [Sequencer トラック](/docs/features/sequencer)、ノード属性 API の共通仕様は [ノード属性とプリセット](/docs/api/runtime-properties) を参照してください。

</details>

---

## 風・一時外力 API {#wind-programmer-details}

### 突風・一時外力 API {#wind-突風一時外力api}

ゲーム中のイベントに合わせて短時間だけ風や外力を追加するハンドル付き API です。保存済みの `External Forces` 配列を増やさず、ランタイム専用の一時外力として適用します。

| API | 用途 |
|---|---|
| `StartProceduralWindGust` | 単一ノードへの突風開始と `OutHandle` の取得 |
| `StartProceduralWindGustOnComponent` | Component 内の対象ノードへの突風開始（Linked / PostProcess を含み、タグ絞り込み可能） |
| `AddTransientExternalForce` / `AddTransientExternalForceOnComponent` | 外力構造体と `LifetimeSeconds` の指定による汎用一時外力の追加 |
| `StopTransientExternalForce` / `StopTransientExternalForceOnComponent` | 保存したハンドルを指定した一時外力の早期停止 |

<details>
<summary>突風パラメータ・時間基準・上限（8件）・UObject 参照制限の詳細</summary>

- **突風の波形と継承**: `Strength` はピーク強度、`Duration` は立ち上がり・維持・減衰を含む期間（維持時間 = `max(0, Duration - RiseTime - DecayTime)`）。`RiseTime + DecayTime > Duration` の場合は合計が `Duration` に収まるよう同率短縮し維持時間は `0` になります。`Duration` は正の有限値が必要で、`0` 以下や非有限値では開始されず、ノード版 `NotValid` / Component 版 `0` / 共有突風 `false` を返しハンドルは未設定のままです。`GustDirection` が非ゼロならワールド方向、ゼロなら既存 Procedural Wind から方向・空間・ボーンフィルタ等を引き継ぎます（ノード版の `ExternalForceIndex = -1` は最初の有効な Procedural Wind を継承元にする）。
- **時間基準と `bRealTimeEnvelope`**: 突風の `Duration` と汎用一時外力の `LifetimeSeconds` はノードの物理時間で進行します（ノード `TimeScale = 0.5` で実時間 2 倍）。ただし継承元の風が Shared Publisher を使用している間は Publisher 側の風時間に従い、ノード `TimeScale` には従いません（Publisher 無効化や風時間巻き戻し時はノード自身の物理時間へ切替）。`bRealTimeEnvelope`（デフォルト `true`）は Procedural Wind 側の `TimeScale` を無視して進行します（`false` で風側 `TimeScale` も受ける）。いずれも評価依存のため URO / LOD 停止中は実時間が延びます。
- **停止・フェード**: 停止時の `BlendOutTime` は突風と同じ時間基準で現在値から線形フェードアウトします（`0` または非有限値で即時除去）。停止フェード中の再 Stop で終了時間は延びません。汎用一時外力にはフェードアウトがなく寿命を短縮する動作になります。
- **上限と失効**: 一時外力は**ノードあたり最大 8 件**（超過時は最古から破棄）。ノード再初期化や Blueprint 再コンパイルでも失われます。`IsTransientHandleSet` は ID 設定済みかのみを判定し、生存判定には使えません。失効済みハンドルでの Stop は無操作です。
- **初期化と UObject 制限**: 外力の `Initialize(Context)` は初回使用直前にワーカースレッドで呼ばれます。`ExternalOwner` やカーブアセットなど非 null の `UObject` 参照を含む外力は安全のため拒否されます。
- **戻り値・スレッド**: Component API の戻り値は要求をキュー登録したノード数（空の `FilterTags` は全ノード対象）。AnimGraph 評価文脈からは呼び出し元 Component に限定し、別オブジェクトは非評価時の GameThread から操作してください（[ノード属性とプリセット](/docs/api/runtime-properties) / [AnimNotify](/docs/features/animnotify#settings-multiplier-notifies)）。

</details>

### 風プリセット・動的パラメータの詳細 {#wind-風プリセット動的パラメータの詳細}

**KawaiiPhysics Wind Preset Data Asset** は Procedural Wind 専用の調整値アセットです（ノード設定全体を扱う [UKawaiiPhysicsPresetDataAsset](/docs/features/settings-presets) とは別用途）。`Presets` 配列の各要素に `PresetName`、`PresetTag`、風の調整値を設定します。タグ照合は**完全一致**です。

| API | 用途・反映タイミング |
|---|---|
| `ApplyProceduralWindPreset` / `ApplyProceduralWindPresetOnComponent` | 単一ノード（外力インデックス指定）または Component 内の風へプリセットを適用。次の `PreApply` で反映 |
| `SetProceduralWindParameters` / `SetProceduralWindParametersOnComponent` | `FKawaiiProceduralWindDynamicParams` で `bOverride... = true` の項目だけ個別更新 |
| `GetProceduralWindParameters` | 未反映の同フレーム内リクエストも合成した値を返す（全 `bOverride... = true` で出力） |

<details>
<summary>プリセットで更新される 11 項目・組み込みタグ・変更されない項目</summary>

- **Data Asset の事前ロード**: Data Asset は事前ロードしておき、シミュレーション中の編集や再ロードは避けてください。
- **`ToDynamicParams()` が更新する 11 項目**: `ConstantForce`、`SwayForce`、`SwayPeriod`、`RippleForce`、`RipplePeriod`、`RippleTipPhaseDelay`、`StrengthCycleRange`、`StrengthCyclePeriod`、`RandomForce`、`RandomForcePeriod`、`WindDirectionNoiseAngle`。
- **更新されない項目**: `WindDirection`、有効状態、位相オフセット、`TimeScale`、`WindDirectionNoisePeriod` は変更されません。風の新規要素を追加する API でもありません。
- **組み込みタグ**: Data Asset 未指定または `Presets` が空の場合に限り、組み込みタグ `KawaiiPhysics.WindPreset.Breeze` / `Strong` / `Storm` を使用できます。要素のある Data Asset を指定した場合はその中のみを検索し、不一致でも組み込みタグへフォールバックしません（無効タグも失敗）。
- **動的パラメータの使い分け**: `GetProceduralWindParameters` の戻り値を一部編集して Set へ渡す方法と、変更したい項目だけ `bOverride... = true` にした新しい構造体を渡す方法を使い分けられます。波形の比較には [Wind Scope](/docs/features/wind-scope) も活用できます。

</details>

---

## Shared Publisher ランタイム制御 {#publisher-runtime-control}

:::warning 実験的機能
Kawaii Physics Shared Publisher は v1.22 時点では実験的機能（Experimental）です。今後のバージョンで API を含め設定や挙動が変更される可能性があります。
:::

Actor と共有タグで対象を指定し、戻り値で成否を確認します。共有タグは Publisher の `Shared Group Tag` と**完全一致**で照合され、親タグでは一致しません。対象範囲や保持期間の詳細は [Kawaii Physics Shared Publisher](/docs/features/shared-publisher) を参照してください。

| API | 用途 | 再初期化後の保持 |
|---|---|---|
| `SetSharedPublisherEnabled` | Publisher の有効 / 無効を切替 | ノード設定へ戻る |
| `SetSimpleWorldCollisionSettingsOnSharedPublisher` | 共有 Simple World Collision 設定の上書き | ノード設定へ戻る |
| `SetProceduralWindParametersOnSharedPublisher` | 共有風の 13 パラメータを更新 | **保持される**（Shared Wind 設定へ反映） |
| `StartProceduralWindGustOnSharedPublisher` / `StopProceduralWindGustOnSharedPublisher` | 共有突風の開始（最大 8 件加算、超過時は最古から破棄）/ 動作中の全共有突風を停止 | — |
| `GetSharedPublisherDebugInfo` | Publisher の診断情報を取得（GameThread 専用） | — |

変更要求は即時に全ノードへ反映されず、Publisher の次回更新時に処理されます。共有突風 API は各ノードへ一時外力を追加するハンドル付き API とは別の仕組みです。

関連リファレンス：[ノード属性とプリセット](/docs/api/runtime-properties) / [GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics)

## 関連ページ

- [v1.22 の新機能一覧](/docs/preview)
- [外力プリセット](/docs/features/external-force-presets)

## 関連するUE公式ドキュメント {#ue-docs}

- [Gameplay Tags（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-gameplay-tags-in-unreal-engine) — タグ辞書への登録と階層を確認できます（UE 5.8; English）。
- [アニメーション通知](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/animation-notifies-in-unreal-engine) — Notify トラックへの追加、NotifyState の区間、発火条件を確認できます（UE 5.8）。
- [Data Assets（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/data-assets-in-unreal-engine) — データをアセットとして保存する仕組みとインスタンス作成を確認できます（UE 5.8; English）。
