---
title: "Mirror Data Table for Collision"
description: "MirrorDataTable と参照ポーズを使って、片側に配置したコリジョン形状を反対側へ自動生成する設定ガイド。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# Mirror Data Table for Collision

<FeatureLead id="mirror-data-table-for-collision" since="v1.22+" audience="アーティスト・TA向け">
MirrorDataTable の左右ボーン対応と Skeleton の参照ポーズを使い、片側に設定したコリジョン形状を反対側へ自動生成します。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '左右の腕・肩・脚に同じコリジョンを手作業で設定し、微調整のたびに両側を直し直すのが大変',
      solution: '片側だけ配置・調整すれば、反対側の対応ボーンへ自動でコリジョンが生成・追従します',
    },
    {
      problem: '左右ボーンでローカル軸の向きが異なる Skeleton だと、単純な符号反転では位置や回転がずれる',
      solution: 'Skeleton の参照ポーズ基準で Offset を空間変換するため、軸向きが違うリグでも正しく配置されます',
    },
    {
      problem: '基本的には左右対称にしたいが、片側だけ装飾に合わせて別形状を置きたい',
      solution: '反対側へ手動コリジョンを配置しておけば、同じ形状タイプの自動生成だけ自動でスキップされます',
    },
  ]}
/>

<DocFigure
  src="/img/generated/artist-authoring-mirror-flat.svg"
  alt="片側のボーンに設定したオレンジの球とカプセルから、反対側の対応ボーンへ青緑の形状を生成する前後の模式図"
  caption="オレンジが元の設定、青緑が自動生成結果、点線が鏡映面。実際の Offset 変換には Skeleton の参照ポーズを使用します。"
/>

## 5ステップで設定する {#mirror-setup}

あらかじめ、対象 Skeleton の左右ボーン対応と `MirrorAxis` を設定した **MirrorDataTable** を用意しておきます。

1. 対象の Kawaii Physics ノードを選択します。
2. `Collision > Mirror Data Table for Collision` に用意したテーブルを指定します。
3. `bSkipMirroredBoneWithExistingCollision`（既存コリジョンがあるボーンをスキップ）を **ON** のままにします。
4. Animation Blueprint をコンパイルします。
5. モーションを再生し、反対側のボーンにもコリジョンが生成されていることを確認します。

## 調整と片側だけ別形状にしたいとき {#mirror-adjust}

- **左右まとめて調整する**：元となる片側の半径・サイズ・位置・回転 Offset を調整するだけで、反対側へ自動反映されます。
- **反対側だけ別の形にする**：反対側のボーンへ手動でコリジョンを追加し、`bSkipMirroredBoneWithExistingCollision = true`（デフォルト）のままにしておきます。手動配置した形状が優先されます。

## 設定項目と生成条件 {#mirror-details-configuration}

| 項目 | 条件・動作 |
|---|---|
| `Mirror Data Table for Collision` | 対象 Skeleton の左右ボーン対応と `MirrorAxis` を参照 |
| `bSkipMirroredBoneWithExistingCollision` | デフォルト `true`。同じ形状タイプの非 Mirror 形状が対応先にある場合に生成をスキップ |
| 元の形状 | `Driving Bone`、形状、位置・回転 Offset を設定 |
| 生成されない条件 | テーブル未設定、`MirrorAxis` が `None`、Skeleton 情報なし、有効な対応先なし、対応先が自分自身 |

## オフセット変換と既存コリジョンの扱い {#mirror-details-existing-collisions}

- **スキップの単位は「形状タイプごと」**：反対側ボーンに手動の Sphere がある場合、Sphere の自動生成だけがスキップされ、Capsule など別タイプはそのまま生成されます（位置や半径の一致は不要）。
- **`bSkipMirroredBoneWithExistingCollision = false` の注意**：手動形状があっても自動生成されるため、コリジョン重複による過剰な押し出しに注意してください。

<details>
<summary>詳しい仕様（Offset 変換の仕組み・Source Type・アセットへの影響）</summary>

- **参照ポーズ基準の変換**：位置・回転の Offset は、参照ポーズのコンポーネント空間におけるボーン回転を用いて反対側ボーンのローカル空間へ変換されます。単なるボーン名置換や符号反転ではありません。
- **非破壊の再生成**：自動生成されたコリジョンの `Source Type` は `Mirror` となり、再生成時には以前の Mirror 由来形状を取り除いてから作り直されます。元アセット自体へ反対側形状を書き込んで保存する機能ではありません。

</details>

## 対応形状と Tapered Capsule の扱い {#mirror-details-shape-notes}

左右生成の対象は **Sphere / Capsule / Tapered Capsule / Box / Plane** の5種類です。Simple World Collision で収集した周辺形状や Convex のミラー生成には対応していません。

- **Tapered Capsule の端点反転**：`Radius0` が +Z 端、`Radius1` が −Z 端に対応します。鏡映後の回転で端点の向きが逆転した場合は半径を自動で入れ替え、元の物理的な太さの対応を維持します。

## 関連ページ

- [コリジョン設定](/docs/features/collision-setup)
- [v1.22の新機能一覧](/docs/preview)

## 関連するUE公式ドキュメント {#ue-docs}

- [アニメーションのミラーリング](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/mirroring-animation-in-unreal-engine) — Mirror Data Table の作成、左右ボーン対応、Mirror Axis の設定（UE 5.7 / [UE 5.8 英語版](https://dev.epicgames.com/documentation/en-us/unreal-engine/mirroring-animation-in-unreal-engine)）

<span id="mirror-prerequisites" hidden />
<span id="mirror-check-result" hidden />
<span id="mirror-troubleshooting" hidden />

<LegacyReference redirect renderAnchors={false} targets={{"mirror-prerequisites": "/docs/features/collision-mirroring#mirror-setup", "mirror-check-result": "/docs/features/collision-mirroring#mirror-details-existing-collisions", "mirror-troubleshooting": "/docs/features/collision-mirroring#mirror-details-configuration"}} to="/docs/features/collision-mirroring#mirror-setup" label="関連する仕様・操作へ" />
