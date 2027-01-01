---
title: "コリジョン設定"
description: "Sphere・Capsule・Tapered Capsule・Box・Plane・PhysicsAsset を使って髪や服の体への貫通を防ぐ設定ガイド。"
---

import LegacyReference from '@site/src/components/LegacyReference';

# コリジョン設定

<FeatureLead audience="アーティスト・TA向け" sample="03_Collision（展示 3.1〜3.8）">
頭・肩・脚などの体の形に合わせてコリジョンを配置し、髪やスカートが体を突き抜けるのを防ぎます。
</FeatureLead>

<ProblemSolution
  items={[
    {
      problem: '髪やスカートが肩・胸・太ももを突き抜けて見えてしまう',
      solution: '部位に合う Sphere / Capsule / Box などを配置し、ボーンを表面で押し戻します',
    },
    {
      problem: '太ももから足首のように太さが変わる部位に、通常のカプセルだと余白ができやすい',
      solution: 'Tapered Capsule（v1.22+）で両端の太さを変えるか、既存の PhysicsAsset をそのまま流用できます',
    },
    {
      problem: 'レベルの壁や箱にも当てたいが、負荷とのバランスに悩む',
      solution: '高精度な World Collision と、軽量な Simple World Collision（v1.22+）を用途別に使い分けられます',
    },
  ]}
/>

![コリジョンシステム概要](/img/generated/collision-system-overview.svg)

*部位ごとのコリジョン配置例と各形状の使い分けイメージです。*

## コリジョンの種類 {#コリジョンの種類}

基本となる5種類の形状から、当てたい部位の形に最も近いものを選びます。各形状の全プロパティ一覧は [コリジョンパラメータ](/docs/parameters/collision) を参照してください。

<DocVideo
  src="/video/sample/collision-shapes.mp4"
  poster="/video/sample/collision-shapes.jpg"
  alt="鎖が球、カプセル、箱、平面のコリジョンに押される4分割の録画"
  caption="公式サンプル展示 3.1・3.2・3.4・3.5：上段が Sphere / Capsule、下段が Box / Plane。各形状の表面に沿って鎖が押し出されます。"
/>

### Sphere（球体） {#sphere球体}

頭や肩、胸など、球形に近い部位に適しています。

![コリジョンの例](/img/collision-example.webp)

### Capsule（カプセル） {#capsuleカプセル}

腕や脚、胴体など、円柱形に近い部位に適しています（上のアニメーションにもカプセルの動作例が含まれています）。

### Tapered Capsule Collision {#tapered-capsule}

<VersionBadge>v1.22+</VersionBadge>

脚や腕のように付け根と先端で太さが異なる部位で、両端の半径を別々に指定できるカプセルです。等半径カプセルで起きがちな「片側に合わせるともう片側の余白が大きくなる」問題を防げます。

1. `Collision > Tapered Capsule Collision` に要素を追加します。
2. `Driving Bone` に対象ボーンを選びます。
3. `Radius0`（形状ローカル +Z 側）と `Radius1`（−Z 側）で両端の太さを調整します。
4. `Length` で両端の中心間の長さを調整します。

<DocFigure
  src="/img/generated/preview-tapered-shape-ja.svg"
  alt="両端の半径と、端の中心間のLengthを比較する模式図"
  caption="Radius0（+Z 側）、Radius1（−Z 側）、および両端の中心間距離（Length）の対応関係。"
  maxWidth={420}
/>

<DocVideo
  src="/video/sample/tapered-capsule.mp4"
  poster="/video/sample/tapered-capsule.jpg"
  alt="縦に立てた青いCapsuleとTapered Capsuleが鎖と一緒に左右に動き、Capsuleの鎖はまっすぐ側面に沿い、Tapered Capsuleの鎖は下ほど外へ押し出されて斜めに沿う録画"
  caption="公式サンプル展示 3.3：左の通常 Capsule はまっすぐ側面に沿い、右の Tapered Capsule は下ほど太い斜めの表面に沿って押し出されます。"
/>

<details>
<summary>Tapered Capsule の形状上の注意点</summary>

テーパー（両端の太さの差）が強い場合、Chaos の形状と接触面が完全には一致しないことがあります。また、`Length` が短く一方の球がもう一方の球を完全に覆う場合は、大きい方の球として扱われます。正確な条件は [形状リファレンス](/docs/parameters/collision#tapered-capsule) を参照してください。

</details>

### Plane（平面） {#plane平面}

地面や壁、背中の面など、平らな面でボーンを止めたいときに使用します。

### Box（ボックス） {#box}

直方体形状のコリジョンです。体や装備品、建物など矩形に近い形状に適しています。

![Box Limits](/img/features/box-limits.webp)

*Box Limits による直方体形状の当たり判定の例です。*

<details>
<summary>各形状の主なプロパティ・C++ 定義（FCollisionLimitBase / FBoxLimit）</summary>

```cpp
UPROPERTY()
TArray<FBoxLimit> BoxLimits;
```

**`FBoxLimit` の設定項目:**

| プロパティ | 型 | デフォルト | 説明 |
|---|---|---|---|
| `DrivingBone` | `FBoneReference` | - | コリジョンが追従するボーン |
| `OffsetLocation` | `FVector` | `(0, 0, 0)` | Driving Bone からの位置オフセット |
| `OffsetRotation` | `FRotator` | `(0, 0, 0)` | Driving Bone からの回転オフセット（範囲 -360〜360） |
| `Extent` | `FVector` | `(5, 5, 5)` | ボックスの半サイズ（各軸方向） |

`DrivingBone` / `OffsetLocation` / `OffsetRotation` は全コリジョン形状共通（`FCollisionLimitBase`）です。`FSphericalLimit` は `Radius`（デフォルト `5`）と `LimitType`（`Inner` / `Outer`）、`FCapsuleLimit` は `Radius`（デフォルト `5`）と `Length`（デフォルト `10`）を追加で持ちます。

</details>

## PhysicsAssetからのコリジョン生成 {#physicsasset}

既存の PhysicsAsset で定義されたコリジョンボディを、KawaiiPhysics のコリジョンとして自動変換して利用できます。

![PhysicsAsset for Limits](/img/features/physicsasset-limits.png)

*PhysicsAsset からコリジョン形状を自動生成した例です。*

### 使用方法 {#使用方法}

1. KawaiiPhysics ノードを選択します。
2. **コリジョン用Physics Asset**（英語 UI: `Physics Asset for Collision`、プロパティ名: `PhysicsAssetForLimits`）に既存の PhysicsAsset を設定します。
3. ボディ形状が自動的にコリジョンとして取り込まれます。

![Detailsの検索欄にコリジョン用と入力した状態。コリジョンカテゴリのコリジョン用Physics AssetにGrayChan_PhysicsAssetが設定されている](/img/editor/physics-asset-for-limits-details-ja.webp)

<DocVideo
  src="/video/sample/physics-asset-limits.mp4"
  poster="/video/sample/physics-asset-limits.jpg"
  alt="走るキャラクターを2体並べ、コリジョンなしでは持ち上げた太ももがスカートの前に突き抜け、PhysicsAssetForLimitsを設定した方はスカートが脚に押されて前に広がる録画"
  caption="公式サンプル展示 3.7：左（コリジョンなし）は太ももがスカートを突き抜け、右（脚のみの PA_03_07_LegLimits）はスカートを前へ押し出します。"
/>

:::warning 揺れもの自身のボディも取り込まれます
`PhysicsAssetForLimits` は、このノードが揺らすボーンに付いたボディも区別せずに取り込みます。腰やスカートのボーンにもボディがある PhysicsAsset をそのままスカート用ノードに設定すると、揺れもの自身が押し出されてしまいます。不要なボディを除いた専用 PhysicsAsset を用意してください（展示 3.7 は脚のボディのみを残しています）。
:::

### メリット {#メリット}

- 既存の PhysicsAsset を再利用し、手動配置の手間を大幅に削減できます。
- キャラクター全体で一貫した当たり判定を保てます。

## World Collision（レベルのメッシュとの当たり） {#world-collision}

`bAllowWorldCollision`（日本語 UI: **World Collisionを許可**）を有効にすると、レベル上のメッシュとの衝突をスイープで厳密に判定します。正確ですが、物理処理の負荷が大きく上がります。

<DocVideo
  src="/video/sample/world-collision.mp4"
  poster="/video/sample/world-collision.jpg"
  alt="同じ動きで揺れる2本の鎖のうち、World Collisionが無効の鎖はオレンジの箱をすり抜け、有効の鎖は箱に掛かって止まる録画"
  caption="公式サンプル展示 3.8：左（無効）は箱をすり抜け、右（有効）は箱に掛かって止まります。"
/>

壁や家具への当たりを軽量に処理したい場合は、トレースを使わない [Simple World Collision](/docs/features/simple-world-collision)（v1.22+、公式サンプル `03_Collision` 展示 3.9〜3.12）を優先して検討してください。詳細パラメータは [コリジョンパラメータ](/docs/parameters/collision#world-collision) にあります。

## コリジョンの追加と追従設定 {#コリジョンの追加}

1. KawaiiPhysics ノードを選択します。
2. **Spherical Limits** / **Capsule Limits** / **Tapered Capsule Limits** / **Box Limits** / **Planar Limits** の配列に要素を追加します。
3. **Driving Bone** に追従先のボーンを設定します。
4. ビューポートを見ながらオフセットとサイズを調整します。

### Driving Bone {#driving-bone}

各コリジョンは指定した `Driving Bone` の動きに追従します。

```text
upperarm_r (Driving Bone)
    ↓ 追従
[Capsule Collision] → 髪の毛がここで止まる
```

片側のコリジョンから反対側を自動生成したい場合は [Mirror Data Table for Collision](/docs/features/collision-mirroring) を、別メッシュ間で体コリジョンを共有したい場合は [Shared Collision](/docs/features/shared-collision) を利用できます。

## Inner vs Outer（内側制限と外側制限） {#inside-vs-outside}

球コリジョン（Sphere）では、ボーンを球の外へ押し出すか、内側に閉じ込めるかを `Limit Type` で選べます。

### Inner（内側制限） {#inside内側制限}

ボーンを球の **内側** に制限します。髪や小物が頭・体から大きく離れすぎないよう一定範囲に収めたいときに使います。

### Outer（外側制限） {#outside外側制限}

ボーンを球の **外側** に制限します（デフォルト）。髪や服が肩・胴体へめり込むのを防ぐ通常の用途に使います。

![Limit Typeの比較](/img/generated/collision-limit-type.svg)

*Inner（内側制限）と Outer（外側制限）の違い。*

## 複数形状の組み合わせ {#複数形状の組み合わせ}

実際のキャラクターでは、頭は Sphere、腕・脚は Capsule / Tapered Capsule、スカート周辺は PhysicsAsset など、複数の形状を組み合わせて使います。

![複数コリジョン形状の組み合わせ](/img/generated/collision-multi-shape-setup.svg)

*上半身とスカートでの実践的なコリジョン配置例です。*

## パフォーマンス考慮 {#パフォーマンス考慮}

コリジョンの数が増えるほど計算負荷が上がります。必要最小限の数に絞り、複雑な部位は少数のシンプルな形状で近似してください。詳しくは [パフォーマンス](/docs/advanced/performance) を参照してください。

<LegacyReference redirect targets={{"mirror-data-table-for-collision": "/docs/features/collision-mirroring", "mirror-prerequisites": "/docs/features/collision-mirroring#mirror-prerequisites", "mirror-setup": "/docs/features/collision-mirroring#mirror-setup", "mirror-check-result": "/docs/features/collision-mirroring#mirror-check-result", "mirror-adjust": "/docs/features/collision-mirroring#mirror-adjust", "mirror-troubleshooting": "/docs/features/collision-mirroring#mirror-troubleshooting", "mirror-details-configuration": "/docs/features/collision-mirroring#mirror-details-configuration", "mirror-details-existing-collisions": "/docs/features/collision-mirroring#mirror-details-existing-collisions", "mirror-details-shape-notes": "/docs/features/collision-mirroring#mirror-details-shape-notes"}} to="/docs/features/collision-mirroring" label="Mirror Data Table for Collision" />

## 関連するUE公式ドキュメント {#ue-docs}

- [Physics Asset Editor](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/physics-asset-editor-in-unreal-engine) — Skeletal Mesh に使う PhysicsAsset と形状編集の入口（UE 5.8）
- [アニメーションのミラーリング](https://dev.epicgames.com/documentation/ja-jp/unreal-engine/mirroring-animation-in-unreal-engine) — Mirror Data Table の作成、左右ボーン対応、Mirror Axis の設定（UE 5.7 / [UE 5.8 英語版](https://dev.epicgames.com/documentation/en-us/unreal-engine/mirroring-animation-in-unreal-engine)）
