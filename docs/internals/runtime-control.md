---
sidebar_position: 13
title: "ランタイム制御と要求キュー"
description: "UKawaiiPhysicsLibrary の API 構造、ノード参照の解決、Worker 評価との競合回避、要求キュー、ハンドル、再初期化要求、ランタイム情報を説明します。"
---

import DocFigure from '@site/src/components/DocFigure';

# ランタイム制御と要求キュー

:::tip バージョン情報
このページは v1.22.0 で追加された機能を含みます。v1.21 との違いは [UKawaiiPhysicsLibrary](/docs/api/runtime-properties#details-changes) を参照してください。
:::

このページでは、ノードの特定方法、経路ごとの同期の有無、要求が `TransientForceStore` へ取り込まれるまでの流れ、再初期化要求、ランタイム情報の読み出しを説明します。取り込まれた一時外力が `Simulate` の中でどう適用されるかは[外力](/docs/internals/external-forces)を、設定倍率の駆動モデルは[アニメーション連携](/docs/internals/animation-control)を参照してください。

## このページの要点

**概要**

`UKawaiiPhysicsLibrary` は、Blueprint、C++、Thread Safe な AnimBP 関数から KawaiiPhysics ノードを操作するための API 群です。設定の読み書き、一時外力や設定倍率の要求、診断用のランタイム情報の取得を提供します。

**設計**

ノードの評価は Worker で走るため、API はノードのメンバーへ直接書くものと、キューへ要求を積むものに分かれています。直接書く経路は同期を持たず、安全な呼び出しタイミング（コンテキスト）を呼び出し側が保証します。キューの経路では要求を Mutex の内側の Pending 配列へ積み、評価の中で Worker が取り込みます。実行中の項目はノードの `TransientForceStore` が持ち、Worker だけが触ります。

**理解のポイント**

- API は機能よりも書き込み経路で見ると整理できます。経路ごとに、書き込み先、同期の有無、反映のタイミングが異なります。
- キューへ積んだ要求は、評価の中で取り込まれるまで反映されません。評価が走らない間は項目の時間が進まず、要求は上限の範囲でキューに残ります。
- キューにも実行中の配列にも上限があり、超えると古い項目が破棄されます。ハンドルは値だけを持つため、項目が消えた後の停止要求は何もしません。
- 値を書くだけでは反映されない設定があります。再初期化要求で内部状態を作り直しますが、Data Asset の再取り込みとボーン参照の解決は含みません。

<DocFigure src="/img/generated/internals-write-routes-ja.svg" alt="ノードへの直接書き込み、再初期化要求、要求キュー、外力ごとの Pending、Entry の Pending を、書き込み先、同期、反映時点で比較する図" caption="5つの書き込み経路を上から下に並べ、各行で書き込み先、同期方法、反映時点を左から右へ比較します。" maxWidth={960} />

## 関連ファイル

| ファイル | 役割 |
|---|---|
| [`Public/KawaiiPhysicsLibrary.h`](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/KawaiiPhysicsLibrary.h) | API の宣言。単純な Getter / Setter と名前指定アクセスの本体はヘッダ内にある |
| [`Private/KawaiiPhysicsLibrary.cpp`](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Private/KawaiiPhysicsLibrary.cpp) | ノードの収集、一時効果の要求、ランタイム情報の組み立て、CustomThunk |
| [`Public/AnimNode_KawaiiPhysics.h`](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/AnimNode_KawaiiPhysics.h) | 要求の構造体、`FKawaiiPhysicsTransientForceQueue`、`FKawaiiPhysicsTransientForceStore`、上限の定数 |
| [`Private/AnimNode_KawaiiPhysics.cpp`](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Private/AnimNode_KawaiiPhysics.cpp) | 要求の受付（`Request...`）、`ResetTransientRuntimeState`、再初期化の処理 |
| [`Private/AnimNode_KawaiiPhysicsSimulation.cpp`](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Private/AnimNode_KawaiiPhysicsSimulation.cpp) | 要求の取り込み（`ConsumeAndRemoveExpiredTransientExternalForces`、`ConsumeAndAdvancePhysicsSettingsMultipliers`） |
| [`Public/KawaiiPhysicsTypes.h`](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/KawaiiPhysicsTypes.h) | `FKawaiiPhysicsTransientHandle`、`FKawaiiPhysicsSettingsMultiplier` |
| [`Public/KawaiiPhysicsRuntimeInfoTypes.h`](https://github.com/pafuhana1213/KawaiiPhysics/blob/master/Plugins/KawaiiPhysics/Source/KawaiiPhysics/Public/KawaiiPhysicsRuntimeInfoTypes.h) | `GetRuntimeNodeInfosOnComponent` が返す構造体 |

## API の分類

`UKawaiiPhysicsLibrary` の関数は、機能よりも書き込み経路で見ると整理できます。表の「経路」は後述の[書き込みの経路と同期](#write-paths)に対応します。

| カテゴリ | 主な API | 経路 |
|---|---|---|
| ノード参照の取得 | `ConvertToKawaiiPhysics`、`ConvertToKawaiiPhysicsPure`、`CollectKawaiiPhysicsNodesFromAnimInstance`、`CollectKawaiiPhysicsNodesFromComponent`、`ConvertToKawaiiPhysicsSharedPublisher`、`CollectKawaiiPhysicsSharedPublisherNodes`、`CollectKawaiiPhysicsSharedPublisherNodesOnComponent` | 読み取り |
| 個別プロパティ | `SetPhysicsSettings`、`SetGravity`、`SetDummyBoneLength`、`SetRootBoneName`、`SetExcludeBoneNames`、`SetLimitsDataAsset`、`SetSharedCollisionSource`、`SetUseSimpleWorldCollision` など（対応する Get） | 直接。項目により再初期化要求 |
| 名前指定のプロパティ | `SetNodeBoolProperty` ほか型別の Set / Get、`SetNodeWildcardProperty`、`GetNodeWildcardProperty`、C++ の `SetNodePropertyValueFromString`、`GetNodePropertyValueAsString` | 直接。項目により再初期化要求 |
| プリセット | `ApplyPresetDataAsset` | 直接と再初期化要求 |
| 外力の配列 | `AddExternalForceWithExecResult`、`AddExternalForcesOnComponent`、`RemoveExternalForcesOnComponent`、`FindExternalForceIndicesByStruct`、`SetExternalForceFloatProperty` ほか型別の Set / Get | 直接 |
| 一時外力と突風 | `AddTransientExternalForce`、`StartProceduralWindGust`、`StopTransientExternalForce`（それぞれ `OnComponent` 版あり） | 要求キュー |
| 設定倍率 | `StartPhysicsSettingsMultiplier`、`StopPhysicsSettingsMultiplier`（`OnComponent` 版あり）、C++ の `PushPhysicsSettingsMultiplier`、`PushPhysicsSettingsMultiplierOnComponent`、`GenerateTransientHandle`、`IsTransientHandleSet` | 要求キュー |
| Procedural Wind の値 | `SetProceduralWindParameters`、`GetProceduralWindParameters`、`SetProceduralWindParametersOnComponent`、`ApplyProceduralWindPreset`、`ApplyProceduralWindPresetOnComponent` | 外力ごとの Pending |
| Alpha | `SetAlphaOnComponent`、`GetAlphaOnComponent` | 直接 |
| Shared Publisher | `SetSharedPublisherEnabled`、`SetSimpleWorldCollisionSettingsOnSharedPublisher`、`GetSimpleWorldCollisionSettingsOnSharedPublisher`、`StartProceduralWindGustOnSharedPublisher`、`StopProceduralWindGustOnSharedPublisher`、`SetProceduralWindParametersOnSharedPublisher` | Entry の Pending |
| 診断 | `GetRuntimeNodeInfosOnComponent`、`GetSimpleWorldColliderCount`、`GetSimpleWorldColliderCountOnComponent`、`GetSimpleWorldCollisionDebugInfo`、`GetSharedPublisherDebugInfo`、コンソールコマンド `p.KawaiiPhysics.DumpNodes` | 読み取り |

`AddExternalForce`、`AddExternalForcesToComponent`、`RemoveExternalForcesFromComponent`、`SetAlphaToComponent`、`GetAlphaFromComponent` は非推奨で、上の表の関数へ委譲しているか、`AddExternalForce` のように内部実装として残っています。

## ノードの特定

`FKawaiiPhysicsReference` は `FAnimNodeReference` の派生で、`FInternalNodeType = FAnimNode_KawaiiPhysics` を宣言しているだけの構造体です。参照の作り方は2つあります。

`ConvertToKawaiiPhysics` は、AnimGraph のノード参照を `FAnimNodeReference::ConvertToType` で型変換します。Pure 版は同じ処理の結果を `bool` で返します。

`CollectKawaiiPhysicsNodes` は `UAnimInstance` と `USkeletalMeshComponent` の2つのオーバーロードを持つ C++ 関数で、Blueprint には `...FromAnimInstance` と `...FromComponent` が公開されています。AnimInstance 版は `IAnimClassInterface::GetAnimNodeProperties()` を走査し、`IsChildOf(FAnimNode_KawaiiPhysics)` を満たすプロパティから `FAnimNodeReference(AnimInstance, Index)` を作ります。Component 版は `GetAnimInstance()`、`GetLinkedAnimInstances()`、`GetPostProcessInstance()` の順で AnimInstance 版を呼びます。どちらも結果を `Nodes` へ追記します。引数の `nullptr` は `ensure` で検出され、`false` が返ります。

`OnComponent` 系の API と Notify は呼び出しのたびにこの走査を行い、結果をキャッシュしません。`GetRuntimeNodeInfosOnComponent` だけは AnimInstance のクラス名とノード番号を記録するため、同じ走査を独自に持っています。

`FilterTags` が空なら全件が対象です。KawaiiPhysics ノードは `KawaiiPhysicsTag` を `UBlueprintGameplayTagLibrary::MatchesAnyTags` で照合します。Shared Publisher の収集はノードの `SharedGroupTag` を `FilterTags.HasTagExact` または `FilterTags.HasTag` で照合します。

## 書き込みの経路と同期 {#write-paths}

Library の大半の関数は `KawaiiPhysics.CallAnimNodeFunction<FAnimNode_KawaiiPhysics>` のラムダでノードへアクセスします。`CallAnimNodeFunction` はノードに対して関数を即時実行するだけで、評価との同期は行いません。`meta=(BlueprintThreadSafe)` も AnimGraph の Thread Safe な文脈から呼べることを示す指定で、実行時の排他は伴いません。

このため、ノードのメンバーを読み書きする API の呼び出し元は、次のどちらかに限られます。

- 対象ノード自身の AnimGraph の Thread Safe な文脈
- 対象ノードが評価されていないタイミングの Game Thread

収集系の API にも同じ考え方の契約があり、Thread Safe な文脈から収集できる対象は、呼び出しノード自身の AnimInstance または Component だけです。これらはコード上で強制されません。Game Thread の判定を持つのは、Shared Publisher 系の解決（`ResolveLiveSharedPublisherEntry`）、`GetSharedPublisherDebugInfo`、`DumpKawaiiPhysicsNodes` と、`GetSimpleWorldCollisionDebugInfo` の呼び出し先である Subsystem の `BuildSimpleWorldCollisionDebugInfo` だけです。Subsystem 側は `ensure(IsInGameThread())` で判定し、Shipping ビルドでは常に `false` を返します。

同期を伴う経路は、用途ごとに別の Mutex を持ちます。

| 経路 | 書き込み先 | 同期 | 反映のタイミング |
|---|---|---|---|
| 直接 | ノードの UPROPERTY | なし（呼び出し側の契約） | 読み手が次に参照したとき |
| 再初期化要求 | `bModifyBonesNeedsReinit`、`bSharedCollisionNeedsReinit` | なし（`bool` の書き込み） | 次の `EvaluateSkeletalControl_AnyThread` |
| 要求キュー | `FKawaiiPhysicsTransientForceQueue` の Pending 配列 | `Queue->Mutex` | 受付の後、取り込み関数の `Swap` に到達した評価 |
| 外力ごとの Pending | `FKawaiiProceduralWindRuntimeState` の `PendingParams`、`PendingGusts` | `RuntimeState->Mutex` | 次の `PreApply` |
| Entry の Pending | `FKawaiiPhysicsSharedPublisherEntry` の `PendingGusts` など | `GustMutex` | Publisher の次の更新 |

要求キューの経路でも、ノード参照の解決はキューの外で行います。ラムダの中で触るのは `Request...` 関数だけで、配列へのアクセスは Mutex の内側に閉じています。`SetProceduralWindParameters` は `ExternalForces` のインデックス確認と要素の取得をロックの外で行い、値の受け渡しだけが `RuntimeState->Mutex` で保護されます。

### 要求キューの構造

<DocFigure src="/img/generated/internals-queue-swap-ja.svg" alt="6本の Pending 配列と Consuming 配列の Mutex 内での Swap、ロック外の Store への反映、上限による破棄、Reset による容量保持を示す図" caption="番号順に受付、種類ごとの Swap、Store への反映、Reset をたどり、橙の枠で受付時と実行中の配列の上限を確認します。" maxWidth={960} />

`FKawaiiPhysicsTransientForceQueue` は `FCriticalSection Mutex` と、要求の種類ごとの Pending 配列6本を持ちます。配列は一時外力の `PendingForces`、`PendingGusts`、`PendingStops` と、設定倍率の `PendingSettingsMultipliers`、`PendingSettingsMultiplierPushes`、`PendingSettingsMultiplierStops` です。

`FAnimNode_KawaiiPhysics` のメンバーは `FKawaiiPhysicsTransientForceStore TransientForceStore` です。`Items` と `SettingsMultiplierItems` は Worker だけが触る実行中の状態で、`Consuming...` の6本は Pending 配列と容量を交換するための配列です。`Queue` は `TSharedPtr<FKawaiiPhysicsTransientForceQueue, ESPMode::ThreadSafe>` で持ちます。

取り込みでは、ロックの中で Pending と Consuming を `Swap` するだけで、要素の処理はロックの外で行います。処理後に `Consuming...` を `Reset` すると要素は破棄され、確保済みのメモリは残ります。次の評価でこの空の配列が Pending 側へ渡るため、定常状態では再確保が起きません。`KawaiiPhysics.TransientForce.QueueBufferReuse` は、数フレームの後に保持バイト数が一定になることを確認しています。

`TransientForceStore` は UPROPERTY ではありません。GC の追跡対象にならないため、キューへ入れる外力は `KawaiiPhysics::CanQueueTransientExternalForce` で検査します。条件は、`FInstancedStruct` が有効、`FKawaiiPhysics_ExternalForce` の派生、有効な（非 null の）UObject 参照を含まないことです。参照の検出（`StructMemoryHasLiveObjectReference`）は構造体、`FInstancedStruct` の中身、配列、Set、Map を再帰的に見ます。Soft / Weak / Lazy 参照は対象外で、`TScriptInterface` は対象です。`RequestTransientExternalForce` 自体は検査を行わないため、C++ から直接呼ぶ場合は参照の生存を呼び出し側が保証します。

一時外力の `Initialize(Context)` は、取り込みのときではなく、`SimulateModifyBones` の中で最初の `PreApply` の直前に1回呼ばれます。`RequestTransientExternalForce` は受付のときに `ResetRuntimeInitialized` で初期化済みの印を消すので、別のノードで使った外力を渡しても初期化し直します。WorldSpace の Teleport などで `SimulateModifyBones` が外力の処理まで進まない評価では、`Initialize` は次に `PreApply` が走る評価まで遅れます。

### ノードのコピー

Store のコピーコンストラクタはデフォルトコンストラクタへ委譲するため、コピー先は新しいキューを持つ空の Store になります。代入演算子は何もしません。これは、キュー内の要求が二重に消費されるのを防ぐためです。`Queue` は `TSharedPtr` ですが、ノード間で共有されることはありません。`KawaiiPhysics.TransientForce.StoreCopyIsIndependent` と `QueueBufferReuse` がこの性質を確認しています。

## 取り込みの流れ

評価の中で取り込み関数が2回呼ばれます。どちらも `RootBone` の検証より後にあります。

1. `ConsumeAndAdvancePhysicsSettingsMultipliers(DeltaTime)` は `UpdatePhysicsSettingsOfModifyBones` の前に呼ばれます。詳細は[設定倍率の取り込み](/docs/internals/animation-control#consume)を参照してください。
2. `ConsumeAndRemoveExpiredTransientExternalForces(DeltaTime)` は `UpdateSkelCompMove` の後、`WarmUp` と `SimulateModifyBones` の前に呼ばれます。1評価に1回だけ取り込むことで、WarmUp の反復や Teleport による `Simulate` のスキップの影響を受けないようにしています。

一時外力の取り込みは次の順で進みます。

1. `Items` の `RemainingLifetime` から `InFrameDeltaTime` を引き、0 以下の項目を削除します。一時突風の項目は、まだ評価されていない間と、中の突風が吹いている間は減らしません。
2. ロックの中で3本の配列を `Swap` します。
3. `ConsumingForces` を `Items` へ移します。このとき `bIsOneShot` を `false` に戻し、寿命は Store 側で管理します。
4. `ConsumingGusts` を `BuildTransientGustForce` で `FKawaiiPhysics_ExternalForce_ProceduralWind` の項目へ展開します。
5. `ConsumingStops` を処理します。同じ評価で積まれた開始要求にも停止が届きます。
6. `MaxTransientExternalForces` を超えた分を先頭から削除し、`Consuming...` を `Reset` します。

要求段階の突風はパラメータだけで、`FInstancedStruct` は Worker が作ります。`InheritForceIndex` に有効な ProceduralWind の添字があればそれを方向やフィルタの継承元にし、なければ `bIsEnabled` が `true` の最初の ProceduralWind を使います。`OnComponent` 版は `TransientGustInheritAllWinds`（`-2`）を渡し、有効な ProceduralWind ごとに1項目へ展開します。有効な ProceduralWind がなければ、継承元なしの突風を1項目作ります。有限でない値を含む要求は、`RequestTransientGust` がキューへ積みません。

突風の長さは項目の寿命でなく、内部の突風クロックで決まります。継承元があれば継承元の風のクロック、なければ項目自身のクロックです（[Procedural Wind](/docs/internals/procedural-wind#gust) を参照）。`PreApply` を一度経由し、中の突風（`RuntimeState->Gusts`）が空になった評価で `RemainingLifetime` を `TransientGustLifetimeMargin`（`0.2` 秒）に設定し、そこから物理経過時間で減算して削除します。

停止要求は、`BlendOutTime` が `KINDA_SMALL_NUMBER` 以下または非有限値であれば対象の項目を即時削除します。それ以外の場合、ProceduralWind では `RequestGustStop` を呼び出し、次の `PreApply` で現在の値からのフェードアウトへ切り替えます。寿命は書き換えないため、フェードアウトが完了すると前述と同じ規則で項目が削除されます。開始要求と同じ評価で取り込んだ停止要求は開始直後に処理されるため、立ち上がりのある突風は発生しません。汎用の外力はフェードせず、残り寿命を `min(残り寿命, BlendOutTime)` に短縮するだけです。

## ハンドル

`FKawaiiPhysicsTransientHandle` は `int64 Id` だけを持つ構造体で、`Id == 0` が未設定を表します。発行元の `GenerateTransientHandleId` は `static std::atomic<int64>` の `fetch_add(1, memory_order_relaxed)` で、値は 1 から始まり、プロセス全体で一意です。ID 自体はメモリ同期を担わず、実データは Mutex で保護されるため relaxed で十分です。

`OnComponent` 版は1つのハンドルを全ノードで共有します。`OutHandle` は呼び出しの最初に `0` へ戻され、1ノード以上へ積めたときだけ設定されます。`QueueTransientExternalForceToNodes` も同じ規則です。

ハンドルはノード側の状態を持たない値です。`IsTransientHandleSet` は `Id != 0` だけを返します。上限超過やノードの再初期化で項目が消えた後も値は残り、停止要求は一致する項目がないため何もしません。一時外力と設定倍率は同じ発行元を使いますが、停止要求は別の配列（`PendingStops` と `PendingSettingsMultiplierStops`）へ入るため、種類をまたいで効くことはありません。

`GenerateTransientHandle` は C++ 専用で、`BlueprintPure` にしていません。Pure ノードにするとピンが参照されるたびに別のハンドルが発行されてしまい、Stop や同一項目の更新が成立しなくなるためです。

## 上限と破棄の方針

`MaxTransientExternalForces` と `MaxPhysicsSettingsMultipliers` はどちらも `8` です。実行中の配列だけでなく Pending 配列にも上限があります。これは、評価が走らないノードへ要求が連続して積まれても、配列が際限なく増加するのを防ぐためです。

| 配列 | 上限 | 満杯または重複のときの動作 |
|---|---|---|
| `PendingForces` + `PendingGusts` | 合計 8 | `DropOldestPendingTransientForceIfFull` が、追加する種類の最古を破棄する。その種類がなければ、もう一方の最古を破棄する |
| `PendingStops` | 8 | 同じハンドルは `BlendOutTime` の短い方を残す（どちらかが有限でなければ 0）。別のハンドルなら最古を破棄する |
| `PendingSettingsMultipliers` | 8 | 最古を破棄する |
| `PendingSettingsMultiplierPushes` | 8 | 同じハンドルは最新の要求で上書きする。別のハンドルなら最古を破棄する |
| `PendingSettingsMultiplierStops` | 8 | 同じハンドルは `BlendOutTime` を上書きする。別のハンドルなら最古を破棄する |
| `Items` | 8 | 取り込みの最後に先頭から削除する。Verbose ログ |
| `SettingsMultiplierItems` | 8 | 取り込みの最後に先頭から削除する。無限 Hold の項目は非 Shipping で Warning ログ、他は Verbose ログ |

`Items` と `SettingsMultiplierItems` の「最古」は配列の先頭です。既存の項目を置き換える要求は配列の位置を変えません。`TransientGustInheritAllWinds` の展開が上限を超えると先頭側の項目が消えるため、共通ハンドルは残った項目だけを指します。`KawaiiPhysics.TransientForce.SpreadAcrossAuthoredWinds` がこの動作を固定しています。

無限 Hold の Warning は、`WarnedInfiniteHoldSettingsMultiplierEvictionHandleIds` でハンドルごとに1回へ抑えます。この集合が `MaxWarnedInfiniteHoldSettingsMultiplierEvictionHandleIds`（`64`）に達すると丸ごとリセットします。

## 再初期化要求

ノードの設定には、値を書くだけでは反映されず、内部状態の作り直しが必要なものがあります。再初期化要求には3種類あります。

| 要求 | 実体 | 処理の位置 |
|---|---|---|
| `RequestModifyBonesReinit` | `bModifyBonesNeedsReinit = true` | `ShouldReinitModifyBones` が `true` なら `ModifyBones` を空にし、同じ評価の `InitModifyBones` で作り直す |
| `RequestSharedCollisionReinit` | `bSharedCollisionNeedsReinit = true` | `EvaluateSkeletalControl_AnyThread` の冒頭。旧 Slot の期限切れ処理と共有配列の破棄を、無効なルートボーンによる早期 return より前に行う |
| `RequestSimpleWorldCollisionReinit` | 関数内で状態を戻し、`CachedSimpleWorldEntry` から離脱して手放す | 呼び出した時点。機能が有効なら次の評価で `InitializeSimpleWorldCollision` が走る |

`ShouldReinitModifyBones` は `bModifyBonesNeedsReinit` に加えて、`LastInitialized...` と現在値の差も見ます。対象は Subdivision の各数、`bBoneSubdivisionDensifyByRadius`、Densify 有効時の `PhysicsSettings.Radius`、`DummyBoneLength` です。これらは Library を通らない書き込みでも検出されます。`ModifyBones` が空のときは判定を通らず、`InitModifyBones` の後にフラグは `false` に戻ります。`TeleportType == ETeleportType::ResetPhysics` の処理でも `ModifyBones` が空になるため、同様にフラグがクリアされます。

個別の Setter は、`SetDummyBoneLength`、`SetBoneSubdivisionCount`、`SetRootBoneName` のように構造に関わる項目だけが要求を出します。`SetBoneConstraintSubdivisionFeedbackScale` のようなスカラーは値を書くだけです。

名前指定の API は、`KawaiiPhysicsLibrary.cpp` の3つの集合で要求の要否を判定します。

| 関数 | 対象のプロパティ |
|---|---|
| `GetNodeModifyBonesReinitPropertyNames` | `RootBone`、`ExcludeBones`、`AdditionalRootBones`、`DummyBoneLength`、`BoneSubdivisionCount`、`bBoneSubdivisionCollisionOnly`、`bBoneSubdivisionDensifyByRadius`、`BoneForwardAxis`、`RadiusCurveData`、`LimitsDataAsset`、`PhysicsAssetForLimits`、`MirrorDataTableForLimits`、`bSkipMirroredBoneWithExistingCollision`、`BoneConstraintSubdivisionCount`、`BoneConstraints`、`BoneConstraintsDataAsset` |
| `GetNodeSharedCollisionReinitPropertyNames` | `bSharedCollisionSource`、`bUseSharedCollision`、`SharedCollisionGroupTag` |
| `GetNodeSimpleWorldCollisionReinitPropertyNames` | `bUseSimpleWorldCollision`、`SimpleWorldCollisionSource`、`SimpleWorldCollisionSharedTag` |

Simple World の収集設定の多くが3つ目の集合にないのは、`UpdateSimpleWorldCollisionLimits` の Desc 差分検知が毎フレーム追従するためです。3つ目の集合は、`CopyNodeDataToPreviewNode` のプレビュー同期からも `DoesNodePropertyRequireSimpleWorldCollisionReinit` 経由で参照されます。

再初期化は、Data Asset の再取り込みとボーン参照の解決を含みません。`ApplyLimitsDataAsset`、`ApplyPhysicsAsset`、`ApplyMirrorLimits`、`ApplyBoneConstraintDataAsset` の呼び出し元は `Initialize_AnyThread` と、`WITH_EDITOR` の評価ループだけです。`SetRootBoneName` と `SetExcludeBoneNames` は `FBoneReference(Name)` を代入して要求を出すだけで、`InitializeBoneReferences` は呼びません。ボーン参照の解決は `CacheBones_AnyThread` 経由と、PIE 外のエディタ評価で行われます。

## 名前指定のプロパティアクセス

`SetNode...Property` 系は、`FName` でノードのプロパティを読み書きします。入口の判定は `IsNodePropertyAccessible` にまとまっています。

1. プロパティの `GetOwnerStruct()` が `FAnimNode_KawaiiPhysics` であること。基底クラスの `Alpha` は対象外です。
2. `CPF_Transient`、`CPF_EditorOnly` が付いていないこと。
3. `ExternalForces`、`CustomExternalForces` ではないこと（`IsDeniedRuntimeNodePropertyName`）。
4. `UKawaiiPhysicsPresetDataAsset::ClassifyNodeProperty` が `Deny` でも `Unknown` でもないこと。

4番目のとおり、プリセットの分類表がプロパティアクセスの許可リストを兼ねています。分類の詳細は [Data Asset とプリセット](/docs/internals/presets-and-data-assets) を参照してください。

書き込みの実体は3系統です。`SetNodePropertyValue` は `FindFProperty<PropertyType>` で型を確認します。`SetNodeStructPropertyValue` は `FVector`、`FRotator`、`FTransform`、`FGameplayTag` だけを受け付けます。ワイルドカード版は `CustomThunk` で `Stack.StepCompiledIn` から入力ピンのプロパティとアドレスを取り、`SameType` が一致したときだけ `CopyCompleteValue` します。

どの系統も書き込みの後で3つの集合を確認し、必要な再初期化を要求します。`SetNodePropertyValueFromString` と `GetNodePropertyValueAsString` は `ImportText_Direct` と `ExportTextItem_Direct`（`PPF_ExternalEditor`）を使う C++ 専用の経路で、`UKawaiiPhysicsEditorLibrary` が利用しています。

`SetExternalForce...Property` 系は別の仕組みです。`ExternalForces[Index]` の `GetScriptStruct()` からプロパティを探すため、`IsNodePropertyAccessible` は通りません。ワイルドカード版は Set / Get とも `SameType` が一致したときだけコピーし、`ExecResult` を `Valid` にします。

## ランタイム情報

`GetRuntimeNodeInfosOnComponent` は、直近の評価で使われたボーン、コリジョン、拘束をコンポーネント空間で返す診断用の API です。ノードごとに `KawaiiPhysics::BuildRuntimeNodeInfo` を呼び、`AnimInstanceClassName` と `NodeIndex` を呼び出し側で埋めます。`BuildRuntimeNodeInfo` はコンポーネントなしでテストできるよう公開されています。

この API は Game Thread 専用であり、評価中には呼ばず、コンポーネントの Tick 完了後に呼び出す契約になっています。`ModifyBones` と各コリジョン配列をロックなしで読むため、この呼び出し条件が前提です。コード上のスレッド判定はありません。`MeshComp` が `nullptr` なら `-1` を返し、`OutError` に理由を入れます。

変換の基準は `GetSimulationSpace2ComponentSpace` が返す `CurrentEvalSimSpaceCache.TargetSpaceToComponent` です。

- `bEvaluated` は `bHasCurrentEvalSimSpaceCache` の値です。`false` なら変換は Identity となり、`Bones` と `Limits` の位置は意味を持ちません。
- 半径と寸法のスケールは `SimulationToComponent` のスケール絶対値の最大成分です。`X` と `Y`、または `X` と `Z` の差が `1e-3` を超えると `bNonUniformScale` が立ち、これらの値は近似になります。`Y` と `Z` の差は比較しません。
- `Bones[].Radius` は `Bone.PhysicsSettings.Radius` を元にするため、設定倍率が反映された値です。
- `Limits` はノード直持ち、Data Asset などの `XxxLimitsData`、Shared、Simple World の順に並びます。Convex は含めず、`NumConvexLimits` に件数だけを返します。
- `Limits[].bEnabled` は `IsRuntimeLimitEnabled` で判定します。この関数は `AdjustBySphereCollision` など衝突処理側のスキップ条件と一致するように実装されています。Shared は `bUseSharedCollision && !bSharedCollisionSource`、Simple World は `bUseSimpleWorldCollision` と `CVarSimpleWorldCollisionEnable` も条件に含みます。
- `Constraints` は `GetMergedBoneConstraints` から、`IsValid()` が `true` で両端のインデックスが有効なものだけを返します。出どころは `bIsDummy` なら `AutoDummy`、配列の添字が `BoneConstraints.Num()` 未満なら `AnimNode`、それ以外は `DataAsset` です。

## 状態とライフサイクル

| イベント | `Items` / `SettingsMultiplierItems` | Pending 配列 | 補足 |
|---|---|---|---|
| `Initialize_AnyThread` | 破棄 | 破棄 | `ResetTransientRuntimeState` が実行する。`bPhysicsSettingsMultiplierAppliedLastUpdate` も戻す |
| BP の再コンパイル | 失われる | 失われる | ハンドルの値は残り、停止は何もしない |
| Library の `ResetDynamics` | 保持 | 保持 | `ResetPhysics` を渡すため次の評価で `ModifyBones` が作り直されるが、Store には触らない |
| `ResetDynamics(TeleportPhysics)` | 保持 | 保持 | ノードの関数は Teleport 種別を保存するだけで、この種別では `ModifyBones` を空にしない |
| Teleport | 保持 | 取り込まれる | WorldSpace の Teleport で `Simulate` をスキップしても、取り込みと、汎用の外力の寿命の減算は実行される。評価前や吹いている途中の一時突風の寿命は減らない |
| `ModifyBones` の再構築 | 保持 | 保持 | `bInitPhysicsSettings` が `false` に戻り、次の更新で倍率も含めて計算される |
| ルートボーンが無効で早期 return | 時間が進まない | 残る | 取り込み関数まで到達しない。Pending は上限の範囲で積まれ続ける |
| URO / LOD で評価されないフレーム | 時間が進まない | 残る | 取り込みは評価の中だけで行う。`DeltaTime` は `UpdateInternal` で上書きされ、積算されない |
| ノードのコピー | コピーされない | コピーされない | コピー先は新しいキューを持つ |

WarmUp は取り込みの後で実行されるため、同じ評価で取り込まれた項目は WarmUp の反復からも参照されます。

## 他機能との関係

- **Procedural Wind**: 一時突風は要求時ではなく取り込み時に `ExternalForces` を参照し、方向やフィルタをコピーします。時刻は、その後も評価ごとに継承元の風へ合わせます。その間に配列を変更すると、`InheritForceIndex` の指す要素も変わります。コピーするのは外力の現在のメンバーで、`PendingParams` は含みません。`PendingParams` は取り込みの後に走る `SimulateModifyBones` の `PreApply` で反映されるため、同じ評価で `SetProceduralWindParameters` と突風を要求すると、突風は更新前の値を継承します。また、`SetProceduralWindParameters` 系と `ApplyProceduralWindPreset` 系が更新するのは `ExternalForces` の要素だけで、`TransientForceStore` の項目には届きません。Shared または Auto で Publisher に接続している外力では、`PendingParams` を取り込んだ後、新しい共有状態があれば `ApplySharedWindState` が共有13項目を上書きします。`PendingParams` は Publisher へ転送されません。共有中の値を変えるには `SetProceduralWindParametersOnSharedPublisher` を使います。詳細は [Procedural Wind](/docs/internals/procedural-wind) と [Shared Publisher](/docs/internals/shared-publisher) を参照してください。
- **外力の配列**: `AddExternalForce` は `ExternalForces` へ直接追加します。このとき引数の構造体の `ExternalOwner` と `bIsOneShot` を書き換え、`ResetRuntimeInitialized` で初期化済みの印を消します。`Force.Initialize` はこの呼び出しの中ではなく、次の評価の最初の `PreApply` の直前に呼ばれます。配列の要素番号が変わるため、インデックスを保持する呼び出し側へ影響します。
- **Notify と Sequencer**: どちらも Library の要求キューを使い、同じノードの `SettingsMultiplierItems` の上限 8 を Blueprint の Start と共有します。入口と配列の対応は[アニメーション連携](/docs/internals/animation-control)にまとめています。
- **プリセット**: `ApplyPresetDataAsset` は `ExternalForces` と `CustomExternalForces` を変更しないため、外力のインデックスと `TransientForceStore` は適用の前後で保たれます。
- **エディタのプレビュー**: `CopyNodeDataToPreviewNode` は `ModifyBones` を空にしますが、`TransientForceStore` には触りません。

## 変更するときの注意

要求の種類を追加するときは、次の箇所を揃えます。

1. `FKawaiiPhysicsTransientForceQueue` の Pending 配列と、`FKawaiiPhysicsTransientForceStore` の Consuming 配列
2. 上限と破棄の処理を持つ `Request...` 関数
3. `ResetTransientRuntimeState` のリセット
4. 取り込み関数の `Swap` と `Reset`
5. `KawaiiPhysicsRequestQueueReuseTest.cpp` の `FQueueBufferSnapshot` と `ProduceAndConsumeAllRequestTypes`

守るべき不変条件は次のとおりです。

- 取り込み関数は Worker 専用で、1評価に1回だけ呼びます。
- `ConsumeAndAdvancePhysicsSettingsMultipliers` は `UpdatePhysicsSettingsOfModifyBones` より前に呼びます。
- 要求の受付で触ってよいのは `Queue` の中だけです。`Items` と `SettingsMultiplierItems` を呼び出し側のスレッドから触ると、Worker と競合します。
- `QueueTransientExternalForceToNodeUnchecked` は検査済みを前提とします。公開 API は先に `CanQueueTransientExternalForce` を通します。
- 新しいプロパティを `Set` できるようにするときは、3つの再初期化の集合も確認します。手順は[プリセットへの追加手順](/docs/internals/presets-and-data-assets#add-property)にあります。
- `IsRuntimeLimitEnabled` は `AdjustBy...` 系のスキップ条件と揃えます。`BuildRuntimeNodeInfo` の拘束の出どころは、`InitBoneConstraints` が `BoneConstraints`、`BoneConstraintsData`、ダミー拘束の順に結合することに依存しています。

関連するテストは次のとおりです。

| 対象 | テスト |
|---|---|
| キューと Store | `KawaiiPhysics.TransientForce.QueueBufferReuse`、`StoreCopyIsIndependent`、`CapDropsOldest`、`StopCoalesce`、`Stop`、`GustLifetime`、`KawaiiPhysics.ProceduralWind.GustInherit` の各テスト |
| ハンドルと共有 | `KawaiiPhysics.TransientForce.HandleId`、`AddTransientOnComponentSharesHandle`、`SpreadAcrossAuthoredWinds` |
| UObject 参照の拒否 | `KawaiiPhysics.TransientForce.LiveObjectReferenceDetection` |
| プロパティアクセス | `KawaiiPhysics.PropertyAccess.RoundTrip`、`DenyList`、`Reinit`、`WildcardSameType`、`KawaiiPhysics.Library.PropertyStringFormat` |
| ランタイム情報 | `KawaiiPhysics.Library.RuntimeNodeInfo.NullComponent`、`UnevaluatedNode`、`SharedAndGroundSources`、`ConstraintSources` |

## 関連ページ

- [ノードのライフサイクルと1フレームの処理順](/docs/internals/frame-lifecycle)
- [外力](/docs/internals/external-forces)
- [アニメーション連携](/docs/internals/animation-control)
- [Data Asset とプリセット](/docs/internals/presets-and-data-assets)
- [Shared Publisher](/docs/internals/shared-publisher)
- [ランタイム制御（ユーザー向け）](/docs/advanced/runtime-control)
- [UKawaiiPhysicsLibrary](/docs/api/kawaiiphysics-library)
- [一時効果・風の API](/docs/api/transient-effects)
- [ノード属性とプリセットの API](/docs/api/runtime-properties)
- [GetRuntimeNodeInfosOnComponent](/docs/api/runtime-diagnostics)
