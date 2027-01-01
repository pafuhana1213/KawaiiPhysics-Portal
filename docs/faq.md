---
sidebar_position: 100
title: "FAQ"
description: "KawaiiPhysicsのよくある質問と回答。トラブルシューティング、パフォーマンス、互換性、Fixed Substepping・Sync Bone・Shared Collisionなど最新機能について。"
---

# FAQ

<FeatureLead since="最新 v1.22.2" audience="UE 5.3〜5.9 対応">
よくある質問と解決策をカテゴリ別にまとめています。回答は最新版（v1.22.2）の実装に基づいています。
</FeatureLead>

## よくある悩みから最短で解決ページへ

<RecipeGrid
  items={[
    {
      symptom: 'ボーンが動かない・揺れが激しすぎる',
      hint: 'Root Bone・Stiffness / Damping・Alpha・CVar を点検',
      to: '#faq-troubleshooting',
    },
    {
      symptom: '髪やスカートが体・脚を貫通する',
      hint: 'コリジョン・Bone Subdivision・Sync Bone・Bone Constraint の併用',
      to: '#faq-penetration',
    },
    {
      symptom: 'ワープやスポーン直後に揺れが暴れる',
      hint: 'Teleport しきい値・ResetDynamics・Warm Up・Simulation Space',
      to: '#faq-teleport',
    },
    {
      symptom: 'FPS やバージョンアップで揺れ方が変わった',
      hint: 'Fixed Substepping（v1.21+）や v1.22 の挙動変更を確認',
      to: '#faq-framerate',
    },
    {
      symptom: 'モーション中・カットシーン中だけ揺れを変えたい',
      hint: 'AnimNotify・Set Alpha・Settings Multiplier・Trigger Gust',
      to: '#faq-anim-control',
    },
    {
      symptom: '処理が重い・パフォーマンスを改善したい',
      hint: 'ボーン数・LOD・Subdivision・Debug描画の消し忘れをチェック',
      to: '#faq-performance',
    },
  ]}
/>

---

## 一般・ライセンス・対応バージョン

### Q: KawaiiPhysicsは無料ですか？商用利用できますか？

**A:** はい、**MIT ライセンス**で無料で使用でき、商用プロジェクトでも利用可能です。著作権表記（ライセンス表記）のみお願いします。

### Q: PhysXやChaosとの違いは？

**A:** PhysX / Chaos などの汎用物理エンジンを使わない独自の軽量アルゴリズムです。ボーン長を保ったまま揺らすため計算が破綻してもボーンが伸び縮みせず、アニメーションとの親和性が高く軽量です。髪・スカート・胸・アクセサリーなどの「揺れもの」に最適です。

### Q: どこで入手できますか？

**A:** 以下のいずれからでも入手できます（内容は同じです）。導入手順は [インストール](/docs/getting-started/installation) を参照してください。

- **[GitHub Releases](https://github.com/pafuhana1213/KawaiiPhysics/releases/)** — C++ ビルド環境なしでも使えるビルド済みバイナリ
- **[Fab](https://www.fab.com/ja/listings/f870c07e-0a02-4a78-a888-e52a22794572)** — v1.19.0 から配布開始
- **[BOOTH](https://pafuhana1213.booth.pm/items/5943534)** — ストアをフォローすると更新通知が届きます

### Q: どのバージョンのUEに対応していますか？

**A:** UE 4.27 以降に対応しています。お使いの UE バージョンに合わせて選んでください。

| UEバージョン | KawaiiPhysics | 備考 |
|---|---|---|
| **5.3〜5.9** | **v1.22.x（最新）** | Fab / GitHub Releases で配布 |
| 5.2 | v1.16.x | [v1.16.0 公開リリース](https://github.com/pafuhana1213/KawaiiPhysics/releases/tag/20240719-v1.16.0)に 5.2 / 5.3 / 5.4 向けビルド済みバイナリあり |
| 5.0, 5.1 | v1.14.x | GitHub Releases から取得 |
| 4.27 | v1.11.1 | UE4 最終対応版 |

---

## セットアップ

### Q: Root Boneは何を設定すればいいですか？

**A:** 揺らしたいボーンチェーンの **親ボーン** を指定します（例：髪なら `head` や `spine_03`）。`Root Bone` 自体は動かず、その子孫ボーンが物理で揺れます。

### Q: 複数の部位に物理を適用したい場合は？

**A:** 大きく 2 通りの方法があります。

1. **ノードを分ける**：部位ごとに異なる硬さ・減衰を設定したい場合に最適。
2. **`Additional Root Bones` を使う**（v1.17+）：同じ揺れ設定で複数のチェーンを 1 ノードにまとめたい場合に便利（[ボーンチェーン設定](/docs/features/bone-chain#additional-root-bones)）。

### Q: 特定のボーンだけ揺らしたくありません

**A:** `ExcludeBones` に除外したいボーンを指定してください。**指定したボーン自身とその子孫すべてが対象外**になります。`Additional Root Bones` を使う場合は、各ルートごとに個別の除外リストを設定できます。

---

## トラブルシューティング {#faq-troubleshooting}

### Q: ボーンが動きません

**A:** 次の 4 点を確認してください。

1. `Root Bone` に子ボーンが存在するか
2. `Stiffness` が高すぎないか（まず `0.05` 付近から試すのがおすすめ）
3. AnimBP でノードが正しく接続され、`Alpha` が `0` になっていないか
4. コンソール変数 `a.AnimNode.KawaiiPhysics.Enable` が `0` になっていないか

### Q: 体を貫通してしまいます {#faq-penetration}

**A:** まず Spherical / Capsule / Tapered Capsule / Box / Planar の各コリジョン（Limits）を体の形状に合わせて配置します。それでも隙間から抜ける場合は、次を組み合わせてください。

- [Bone Subdivision](/docs/features/bone-subdivision)（v1.21+）でボーン間にダミーを挿入し、当たり判定の解像度を上げる
- [Sync Bone](/docs/features/sync-bone) で脚などの動きを揺れものへ同期させ、めり込みを抑える
- [Bone Constraint](/docs/parameters/limits#bone-constraint) で布の裾同士の距離を保つ

### Q: スカートの裾が足を貫通してしまいます

**A:** コリジョンだけでは隙間から脚が抜けやすいため、3 機能の併用が効果的です。

1. [Sync Bone](/docs/features/sync-bone)（v1.20+、v1.21 で強化）で脚ボーンの動きにスカートを追従させる
2. [Bone Constraint](/docs/parameters/limits#bone-constraint) で隣り合うボーン間の距離を保ち、布の裂け・伸びを防ぐ
3. [Bone Subdivision](/docs/features/bone-subdivision) の `BoneConstraintSubdivisionCount` で列（チェーン）間にコリジョン用ダミーボーンを挿入する

### Q: 動きが激しすぎます / 揺れすぎます

**A:** `Damping`（減衰）を上げてください（`0.1`〜`0.3` 程度が目安）。あわせて `Stiffness` を上げると元のアニメーション姿勢に戻りやすくなります。

### Q: フレームレートによって揺れ方が変わります {#faq-framerate}

**A:** v1.21.0 で追加された [Fixed Substepping](/docs/advanced/fixed-substepping) が **デフォルトで有効** です。fps で揺れが変わる場合は、**Project Settings > Plugins > Kawaii Physics** の `Use Fixed Substepping` が ON になっているか確認してください（低 fps・ヒッチ時の暴走は `Max Substeps`（デフォルト `4`）で抑えられます）。

### Q: v1.22にアップデートしたら揺れ方が変わりました

**A:** v1.22.0 には不具合修正に伴う挙動変更が含まれます。コリジョン専用の Bone Subdivision、Gravity 外力の `bUseCharacterGravityScale`、ボックスコリジョンなどを使っている場合は、[更新履歴の「挙動の変更」](/docs/changelog#v1220-behavior-changes)を確認し、必要に応じて Stiffness 等を再調整してください。

### Q: v1.21にアップデートしたら揺れ方が変わりました

**A:** v1.21.0 から [Fixed Substepping](/docs/advanced/fixed-substepping) がデフォルト ON になったため、以前より安定した挙動へわずかに変化する場合があります。従来の挙動が必要な場合は Project Settings で `Use Fixed Substepping` を **OFF** にしてください。

### Q: キャラクターを瞬間移動（テレポート）させると揺れが暴れます {#faq-teleport}

**A:** 次の対策を組み合わせてください。

- `TeleportDistanceThreshold`（デフォルト `300`）/ `TeleportRotationThreshold`（デフォルト `10` 度）で急激な移動・回転の物理反映をカットする（[パラメータ詳細](/docs/parameters/physics#teleportdistancethreshold)）
- テレポート直後に Blueprint から `ResetDynamics` を呼ぶか、`SetWorldLocation` に `ETeleportType::ResetPhysics` を渡す
- リセット直後の跳ねを抑えたい場合は Warm Up を併用する

### Q: Root Boneが大きく動くと揺れが破綻します

**A:** [Simulation Space](/docs/parameters/physics#simulationspace)（v1.19+）を `ComponentSpace`（デフォルト）から `WorldSpace` または `BaseBoneSpace` に変更してください。`BaseBoneSpace` では基準ボーンを `SimulationBaseBone` で指定します（※`ComponentSpace` 以外はわずかに負荷が増えます）。

### Q: スポーン直後や再生開始時に揺れが安定しません

**A:** **Warm Up**（物理の空回し）を使います。`bNeedWarmUp` を ON にして `WarmUpFrames` を設定してください（[パラメータ詳細](/docs/parameters/physics#warmupframes)）。`bUseWarmUpWhenResetDynamics` を有効にすると `ResetDynamics` 後も自動で空回しされます。

### Q: パフォーマンスが悪いです {#faq-performance}

**A:** まず次の 5 点を確認してください（詳細は [パフォーマンス最適化](/docs/advanced/performance)）。

1. 物理対象のボーン数・コリジョン数を減らす
2. 距離や LOD に応じて `LOD Threshold` で無効化する / Alpha を下げる
3. `Bone Subdivision` や `Max Substeps` を上げすぎない
4. `Simulation Space` は必要な場合のみ `ComponentSpace` 以外にする
5. `a.AnimNode.KawaiiPhysics.Debug` のデバッグ描画を切り忘れていないか確認する

---

## 機能・連携

### Q: 風の影響を受けさせたいです

**A:** `bEnableWind` を ON にし、レベルへ **Wind Directional Source** を配置します。`WindScale` で強さ、`WindDirectionNoiseAngle`（v1.21+）で風向きの揺らぎを調整できます。周期的な波や突風など演出向けの風は [Procedural Wind](/docs/features/procedural-wind) や [風と外力](/docs/features/wind-and-forces) を参照してください。

### Q: 重力の方向を変えたいです

**A:** `Gravity Direction` で任意の向きを設定できます（v1.20+）。横方向の重力や無重力風の表現も可能です。詳細は [カスタム重力](/docs/advanced/custom-gravity) を参照してください。

### Q: アニメーション中だけ揺れを強めたい / 一時的に止めたい {#faq-anim-control}

**A:** [AnimNotify](/docs/features/animnotify) を使います。

- `Add ExternalForce (Pulse)` / `AnimNotifyState AddExternalForce` で特定タイミング・区間だけ外力を加える
- [AnimNotifyState SetAlpha](/docs/advanced/runtime-control#animnotifystate-setalpha) でタイムライン上から物理ブレンド率（Alpha）を変える
- v1.22+ の `Settings Multiplier` や `Trigger Gust` で、硬さ倍率の一時変更や突風発生もアニメーション上で制御できます

### Q: ランタイムでパラメータを変更できますか？

**A:** はい。`UKawaiiPhysicsLibrary`（`SetPhysicsSettings`、`SetGravity`、`SetWindScale`、`ResetDynamics`、`SetAlphaOnComponent` など）や AnimBP 変数から制御できます。詳細は [ランタイム制御](/docs/advanced/runtime-control) を参照してください。

### Q: Data Assetで設定を共有できますか？

**A:** はい。`KawaiiPhysicsLimitsDataAsset`（コリジョン）や `KawaiiPhysicsBoneConstraintsDataAsset`（ボーン拘束）、`UKawaiiPhysicsPresetDataAsset`（ノード設定プリセット、v1.22+）で共有できます。AnimNode からのエクスポートボタンも用意されています。詳細は [Data Assets](/docs/features/data-assets) / [設定プリセット](/docs/features/settings-presets) を参照してください。

### Q: 複数のメッシュや装備品でコリジョンを共有したいです

**A:** v1.21+ の [Shared Collision](/docs/features/shared-collision) を使います。供給元（Source）で `bSharedCollisionSource` を ON、受け側（Target）で `bUseSharedCollision` を ON にし、同じ `SharedCollisionGroupTag` を指定すれば、別々の SkeletalMeshComponent や ChildActor 間でコリジョンを共有できます。

---

## その他・サポート

### Q: バグを見つけました / 機能リクエストがあります

**A:** [GitHub Issues](https://github.com/pafuhana1213/KawaiiPhysics/issues) または [GitHub Discussions](https://github.com/pafuhana1213/KawaiiPhysics/discussions) でお知らせください。

### Q: もっと詳しい情報はどこにありますか？

**A:** 各機能の詳細は本サイトの各ガイドを、最新のリリース情報は [GitHub Releases](https://github.com/pafuhana1213/KawaiiPhysics/releases) と [更新履歴](/docs/changelog) を参照してください。
