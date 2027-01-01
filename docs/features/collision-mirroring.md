---
title: "Mirror Data Table for Collision"
---

import LegacyReference from '@site/src/components/LegacyReference';

import DocFigure from '@site/src/components/DocFigure';

# Mirror Data Table for Collision {#mirror-data-table-for-collision}

:::tip バージョン情報
v1.22.0で追加
:::

**Mirror Data Table for Collision** は、MirrorDataTableの左右ボーン対応とSkeletonの参照ポーズを使って、片側に設定したコリジョン形状を反対側のボーンへ自動生成する機能です。左右ボーンのローカル軸の向きが異なるSkeletonでも参照ポーズ基準で正しくOffsetが変換されるため、片側を調整するだけで両側のコリジョンを揃えることができます。左右で異なる形状にしたい部位は、反対側に手動でコリジョンを配置しておけばそちらを優先して残せます。

<DocFigure src="/img/generated/artist-authoring-mirror-flat.svg" alt="片側のボーンに設定したオレンジの球とカプセルから、反対側の対応ボーンへ青緑の形状を生成する前後の模式図" caption="模式図です（UEの操作画面ではありません）。オレンジが元の設定、青緑が生成結果、点線が鏡映面です。実際のOffset変換にはSkeletonの参照ポーズを使用します。" />

## Mirror Data Table for Collisionの設定 {#mirror-setup}

対象Skeletonの左右ボーン対応とMirror Axisを設定したMirrorDataTableを使います。

1. 対象のKawaii Physicsノードを選択します。
2. `Collision > Mirror Data Table for Collision` に用意したテーブルを指定します。
3. 既存コリジョンがあるボーンをスキップする設定（`bSkipMirroredBoneWithExistingCollision`）をオンのままにします。
4. Animation Blueprintをコンパイルします。
5. モーションを再生して生成結果を確認します。

## 形状調整と既存コリジョン {#mirror-adjust}

生成結果を確認しながら、元となる片側の半径・サイズ・位置・回転Offsetを調整します。変更内容は反対側へ自動で反映されるため、左右に同じ修正を手入力する必要がありません。

反対側だけ別の形状にしたい場合は、対象ボーンへ手動でコリジョンを設定し、デフォルトのスキップ設定（`bSkipMirroredBoneWithExistingCollision = true`）を維持してください。

## 設定と生成条件 {#mirror-details-configuration}

| 項目 | 条件・動作 |
|---|---|
| `Mirror Data Table for Collision` | 対象Skeletonの左右ボーン対応と `MirrorAxis` を参照 |
| `bSkipMirroredBoneWithExistingCollision` | デフォルト `true`。同じ形状タイプの非Mirror形状が対応先にある場合に生成をスキップ |
| 元の形状 | `Driving Bone`、形状、位置・回転Offsetを設定 |
| 生成しない条件 | テーブル未設定、`MirrorAxis` が `None`、Skeleton情報なし、有効な対応先なし、対応先が自分自身 |

## オフセットと既存設定 {#mirror-details-existing-collisions}

位置・回転のOffsetは、参照ポーズのコンポーネント空間におけるボーン回転を用いて、反対側ボーンのローカル空間へ変換されます。単なるボーン名の置換やOffsetの符号反転とは異なります。

スキップ判定は、**反対側ボーンに同じ形状タイプの非Mirrorコリジョンが存在するか**で行われます。たとえば反対側に手動のSphereがある場合はSphereの自動生成のみがスキップされ、Capsuleなど別タイプの形状はそのまま生成されます。判定にあたり位置や半径が一致している必要はありません。`bSkipMirroredBoneWithExistingCollision` を `false` にすると手動形状があっても自動生成されるため、コリジョンの重複による過剰な押し出しに注意してください。

自動生成されたコリジョンの `Source Type` は `Mirror` となり、再生成時には以前のMirror由来形状を取り除いてから作り直されます。元アセット自体へ反対側の形状を書き込んで保存する機能ではありません。

## 対応形状とTapered Capsule {#mirror-details-shape-notes}

Tapered Capsuleでは `Radius0` が+Z端、`Radius1` が−Z端に対応します。鏡映後の回転によって端点の向きが逆転した場合は半径を自動で入れ替え、元の物理的な端点と一致する太さを維持します。

左右生成の対象となる形状は、Sphere / Capsule / Tapered Capsule / Box / Planeの5種類です。Simple World Collisionで収集した周辺形状やConvexのミラー生成には対応していません。

[コリジョン設定](/docs/features/collision-setup) · [v1.22の新機能一覧](/docs/preview)

## 関連するUE公式ドキュメント {#ue-docs}

- [アニメーションのミラーリング](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/mirroring-animation-in-unreal-engine) — Mirror Data Tableの作成、左右ボーンの対応、Mirror Axisを確認できます。KawaiiPhysicsでは形状生成にテーブルを使用します（UE 5.7）。
  [UE 5.8版（英語）](https://dev.epicgames.com/documentation/en-us/unreal-engine/mirroring-animation-in-unreal-engine)も参照できます（日本語ページの対応バージョンは5.7です）。

<span id="mirror-prerequisites" hidden />
<span id="mirror-check-result" hidden />
<span id="mirror-troubleshooting" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"mirror-prerequisites": "/docs/features/collision-mirroring#mirror-setup", "mirror-check-result": "/docs/features/collision-mirroring#mirror-details-existing-collisions", "mirror-troubleshooting": "/docs/features/collision-mirroring#mirror-details-configuration"}} to="/docs/features/collision-mirroring#mirror-setup" label="関連する仕様・操作へ" />
