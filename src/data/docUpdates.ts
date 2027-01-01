/**
 * ドキュメント更新履歴のデータ。
 *
 * - 1エントリ = 1テーマ（PR 1本や、同じ目的の一連の変更）。コミット単位では書かない。
 * - items には、読者に知らせたいページだけを入れる。相互リンクの追加や誤字修正だけのページは入れない。
 * - 新しいエントリを配列の先頭に追加する。同じ日付のエントリは、目立たせたいものを先に置く。
 * - doc はドキュメントID（`docs/` からの相対パス、拡張子なし）。存在しないIDはビルドエラーになる。
 *
 * このデータは次の3か所で使われる。
 * - ドキュメント更新履歴ページ（docs/doc-updates.mdx）
 * - トップページの「最近のドキュメント更新」
 * - サイドバーの NEW / 更新バッジ（sidebars.ts。ビルド時点からの経過日数で判定）
 */

export type DocUpdateKind = 'new' | 'updated';

export interface DocUpdateItem {
  /** ドキュメントID（例: `features/physics-setup`） */
  doc: string;
  kind: DocUpdateKind;
  /** そのページで何が変わったか。短く1文で。 */
  note?: string;
  /** ページ内の見出しへのリンク。明示ID（`{#id}`）がある見出しだけを指定する。 */
  hash?: string;
  /** false にすると、サイドバーにバッジを出さない。 */
  badge?: boolean;
}

export interface DocUpdateEntry {
  /** ページ内アンカー。英小文字とハイフンで、重複させない。 */
  id: string;
  /** 公開日（YYYY-MM-DD） */
  date: string;
  title: string;
  summary?: string;
  items: DocUpdateItem[];
}

/** サイドバーに NEW を表示する日数 */
export const NEW_BADGE_DAYS = 30;
/** サイドバーに更新マークを表示する日数 */
export const UPDATED_BADGE_DAYS = 14;

export const docUpdates: DocUpdateEntry[] = [
  {
    id: 'docs-redesign-2027',
    date: '2027-01-02',
    title: 'ドキュメントの構成・デザイン・レイアウトを刷新',
    summary:
      '上部ナビバーを「ガイド / リファレンス / 内部設計」の3つの独立サイドバーへ再編し、ライト/ダークモード切替と日本語向けタイポグラフィを導入しました。日英全ページについて、課題とメリットの対比カード・実機動画先行・早見表・詳細の折りたたみによる2層構造へ整理しています。',
    items: [
      {doc: 'intro', kind: 'updated', note: '目的別カードと悩み別逆引きのドキュメントハブへ刷新', badge: false},
      {doc: 'features/physics-setup', kind: 'updated', note: 'ガイド全ページを「課題→メリット」対比・動画先行・2層構造へ統一', badge: false},
      {doc: 'parameters/physics', kind: 'updated', note: 'パラメータリファレンス全ページに1行早見表とコンパクトな仕様帯を導入', badge: false},
      {doc: 'api/kawaiiphysics-library', kind: 'updated', note: 'APIリファレンスを用途別早見表・Blueprint/C++タブ・折りたたみ宣言へ整理', badge: false},
      {doc: 'faq', kind: 'updated', note: '悩み別逆引きカードを追加し回答を簡潔に整理', badge: false},
    ],
  },
  {
    id: 'v1222-release',
    date: '2026-12-24',
    title: 'v1.22.2 のリリースに対応',
    summary:
      'v1.22.2 の更新履歴を追加しました。v1.22.2 では、UE 5.9 で Kawaii Physics ノードの Details からサブカテゴリが表示されなくなる不具合を修正しています。',
    items: [{doc: 'changelog', kind: 'updated', note: 'v1.22.2 の更新内容'}],
  },
  {
    id: 'v1221-release',
    date: '2026-12-13',
    title: 'v1.22.1 のリリースに対応',
    summary:
      'v1.22.1 の更新履歴を追加し、対応UEバージョンを 5.3〜5.9 に更新しました。v1.22.1 では UE 5.9 に対応し、AnimBP エディタのプレビューを一時停止中にノードを選択するとクラッシュする不具合を修正しています。',
    items: [
      {doc: 'changelog', kind: 'updated', note: 'v1.22.1 の更新内容'},
      {doc: 'intro', kind: 'updated', note: '対応UEバージョンを 5.3〜5.9 に更新'},
      {doc: 'faq', kind: 'updated', note: '対応UEバージョンを 5.3〜5.9 に更新'},
    ],
  },
  {
    id: 'v122-release',
    date: '2026-11-30',
    title: 'v1.22.0 のリリースに対応',
    summary:
      'v1.22.0 の更新履歴を追加し、各ページの「v1.22予定」の表記を正式リリース版の内容に改めました。「v1.22予定」ページは「v1.22の新機能」に変わりました。公式サンプルの手順は v1.22.0 のサンプル（UE 5.8）に合わせて書き直しています。Gravity 外力の挙動変更と移行用 CVar の説明も追加しました。',
    items: [
      {doc: 'changelog', kind: 'updated', note: 'v1.22.0 の更新内容と挙動の変更', hash: 'v1220-behavior-changes'},
      {doc: 'preview/overview', kind: 'updated', note: 'v1.22 の新機能の一覧'},
      {doc: 'getting-started/sample-project', kind: 'updated', note: 'v1.22.0 のサンプルの入手と、開発用プラグインを外す手順'},
      {doc: 'features/external-force-presets', kind: 'updated', note: 'Gravity 外力の v1.22.0 での挙動の変更', hash: 'gravity-v122'},
    ],
  },
  {
    id: 'v122-behavior-fixes',
    date: '2026-11-30',
    title: 'Sync Bone、突風、共有の風などの説明を実装に合わせて修正',
    summary:
      'Sync Bone が使うのは位置の差分だけで回転は適用しないこと、共有中の風の位相クロックは Publisher の Time Scale で進むことなど、実際の動作と食い違っていた説明を修正しました。突風については、複数を重ねる仕組みに合わせて上限・停止順・破棄ルールを書き直しています。あわせて、DebugDrawThickness、平面制約、ResetDynamics 時のウォームアップ、Shared Tag 未設定時の動作説明も改めました。',
    items: [
      {doc: 'features/sync-bone', kind: 'updated', note: '適用するのは参照ポーズからの位置の差分で、回転は適用しないこと'},
      {doc: 'features/shared-publisher', kind: 'updated', note: '共有中の風の位相クロックと、Publisher の風が無効なときの動作', hash: 'details-wind-sharing'},
      {doc: 'api/transient-effects', kind: 'updated', note: '突風の Duration の扱い、停止のフェード、共有の突風の上限、一時外力の Initialize が呼ばれる時点', hash: 'wind-programmer-details'},
      {doc: 'parameters/physics', kind: 'updated', note: '平面制約の平面の決まり方と、ResetDynamics 時のウォームアップ条件'},
      {doc: 'advanced/console-variables', kind: 'updated', note: 'DebugDrawThickness の 0 以下の動作と、InitRetryThrottleInterval の追加'},
      {doc: 'internals/procedural-wind', kind: 'updated', note: '複数の突風の持ち方、要求キュー、停止と破棄の規則、一時 Gust のクロック'},
      {doc: 'internals/runtime-control', kind: 'updated', note: '一時突風の寿命、停止要求の扱い、外力の Initialize が呼ばれる時点'},
    ],
  },
  {
    id: 'v122-behavior-notes',
    date: '2026-11-30',
    title: 'Shared Publisher を実験的機能に、v1.22 の挙動の変更を追記',
    summary:
      'Shared Publisher は v1.22 では実験的機能（Experimental）として提供するため、関連ページに注意書きを追加しました。Publisher と受け取り側（Consumer）のタグの役割と、完全一致による照合ルールも追記しています。あわせて、コリジョン専用の Bone Subdivision の不具合修正による揺れ方の変化、Use Legacy Gravity の互換設定、Simple External Force と Physics Asset for Collision の挙動、Simple World Collision で SkeletalMesh を地面として判定しない仕様についても追記しました。',
    items: [
      {doc: 'features/shared-publisher', kind: 'updated', note: '実験的機能の注意、タグの役割と照合方法、プレビュー状態の受け手カウント、展示4.14', hash: 'tags'},
      {doc: 'features/bone-subdivision', kind: 'updated', note: 'v1.22 でコリジョン専用の Subdivision の揺れ方が変わること'},
      {doc: 'features/wind-and-forces', kind: 'updated', note: 'Use Legacy Gravity は v1.19 以前に合わせる互換設定であること。Simple External Force の働き', hash: 'legacy-gravity'},
      {doc: 'features/collision-setup', kind: 'updated', note: 'Physics Asset for Collision が揺れもの自身のボディも取り込むこと'},
      {doc: 'features/simple-world-collision', kind: 'updated', note: '地面トレースが SkeletalMesh を地面として判定しないこと'},
      {doc: 'features/procedural-wind', kind: 'updated', note: 'Shared Wind Tag の合わせ方と実験的機能の注意'},
    ],
  },
  {
    id: 'sample-chapters-v122',
    date: '2026-11-30',
    title: '公式サンプルのテーマ整理に合わせて展示番号と録画を更新',
    summary:
      '公式サンプルの構成が9テーマから7テーマに整理され、Simple World Collision は 03 Collision の 3.9〜3.12 に、風は 04 Forces の 4.9〜4.14 に移りました。各ページの展示番号とアセット名を更新し、構成が変わった展示の録画と画面を撮り直しました。',
    items: [
      {doc: 'getting-started/feature-samples', kind: 'updated', note: '7テーマの一覧と、03・04の展示番号', hash: 'details-numbers'},
    ],
  },
  {
    id: 'timescale',
    date: '2026-11-12',
    title: '物理の時間の倍率（TimeScale）を追加（v1.22予定）',
    summary:
      'ノードの物理シミュレーションの進行速度だけを変えられる TimeScale を、リファレンスとランタイム制御のページに追加しました。展示2.12の録画を載せています。あわせて、テレポートのしきい値が1フレームの移動量で判定されることと、一時外力や物理設定の倍率が TimeScale に従って進むことを追記しました。',
    items: [
      {doc: 'parameters/physics', kind: 'updated', note: 'TimeScale の項目と展示2.12の動画。テレポートのしきい値の判定基準', hash: 'timescale'},
      {doc: 'advanced/runtime-control', kind: 'updated', note: 'ピン、ノードプロパティ API、Sequencer で TimeScale を切り替える方法', hash: 'timescale'},
      {doc: 'features/settings-presets', kind: 'updated', note: 'プリセットの対象外になる RuntimeOnly の項目', hash: 'runtime-only'},
      {doc: 'api/transient-effects', kind: 'updated', note: '一時外力の寿命、突風の Duration、物理設定の倍率が TimeScale に従って進むこと'},
      {doc: 'api/animnode-kawaiiphysics', kind: 'updated', note: 'TimeScale と GetEffectiveTimeScale'},
    ],
  },
  {
    id: 'sample-footage-twintails',
    date: '2026-11-12',
    title: '公式サンプルの変更に合わせて録画を撮り直し',
    summary:
      'DummyBoneLength の展示（1.2）が3本の鎖の比較になったため、録画を差し替えました。Grayちゃんの髪の展示ではツインテールだけを揺らすようになったため、Damping、Stiffness、重力、外力などの録画も撮り直しています。',
    items: [
      {doc: 'features/bone-chain', kind: 'updated', note: 'DummyBoneLength 0 / 5 / 50 の鎖を比べる動画'},
    ],
  },
  {
    id: 'doc-updates-page',
    date: '2026-11-07',
    title: 'ドキュメント更新履歴を追加',
    summary:
      'ページの追加と更新をテーマごとにまとめた、このページを追加しました。サイドバーでは、最近追加したページに「NEW」、最近更新したページに更新マーク（点）を表示します。',
    items: [{doc: 'doc-updates', kind: 'new'}],
  },
  {
    id: 'sample-footage',
    date: '2026-11-07',
    title: '公式サンプルの録画とエディタの実画面を追加',
    summary:
      '設定ガイドを中心に、公式サンプルの展示を録画した動画と、エディタの実画面を追加しました。あわせて、外力の座標系（ExternalForceSpace）などの説明をソースに合わせて修正しています。',
    items: [
      {doc: 'getting-started/quick-start', kind: 'updated', note: 'Root Bone と Physics Settings の入力欄の画面'},
      {doc: 'features/bone-chain', kind: 'updated', note: 'Additional Root Bones や、複数ノード構成のエディタ画面'},
      {doc: 'features/physics-setup', kind: 'updated', note: 'WorldDamping、LimitAngle、TeleportDistanceThreshold などの展示動画'},
      {doc: 'features/collision-setup', kind: 'updated', note: 'コリジョン形状の一覧と、スカートの貫通対策の動画'},
      {doc: 'features/simple-world-collision', kind: 'updated', note: 'Simple World Collision の展示動画'},
      {doc: 'features/curve-editor', kind: 'updated', note: 'カーブの効果を比べる動画と、Stiffness カーブの実画面'},
      {doc: 'features/wind-and-forces', kind: 'updated', note: '外力の展示動画と静止画。ExternalForceSpace の説明を修正'},
      {doc: 'features/procedural-wind', kind: 'updated', note: '突風（Gust）の展示動画'},
      {doc: 'features/wind-scope', kind: 'updated', note: 'Wind Scope の起動ボタンとウィンドウの画面'},
      {doc: 'features/data-assets', kind: 'updated', note: 'Limits / BoneConstraints Data Asset のエディタ画面'},
      {doc: 'features/settings-presets', kind: 'updated', note: 'Preset Diff ウィンドウの画面と、比較手順の修正'},
      {doc: 'features/node-audit', kind: 'updated', note: 'プリセットアセットと監査結果の画面'},
      {doc: 'features/animnotify', kind: 'updated', note: 'AnimNotify で外力を加える展示動画'},
      {doc: 'features/shared-collision', kind: 'updated', note: 'Shared Collision の展示動画'},
      {doc: 'features/external-force-presets', kind: 'updated', note: 'SimpleExternalForce と ProceduralWind の説明を修正'},
      {doc: 'advanced/fixed-substepping', kind: 'updated', note: 'Project Settings の実画面'},
      {doc: 'advanced/runtime-control', kind: 'updated', note: 'ボリュームで外力を加える展示動画と、v1.22 での API 名の変更'},
      {doc: 'features/sequencer', kind: 'updated', note: 'Settings Multiplier トラックの画面'},
      {doc: 'advanced/performance', kind: 'updated', note: 'Warm Up の展示動画と、現行版の設定手順'},
      {doc: 'advanced/debugging', kind: 'updated', note: 'デバッグ表示の切り替えと、ツールボタンの画面'},
      {doc: 'advanced/project-settings', kind: 'updated', note: 'Project Settings > Plugins > Kawaii Physics の実画面'},
    ],
  },
  {
    id: 'per-axis-limit-angle',
    date: '2026-11-02',
    title: '軸ごとの角度制限（Per Axis LimitAngle）を追加（v1.22予定）',
    summary:
      '親ボーンのローカル軸ごとに曲がる範囲を指定する LimitAngleMode と PerAxisLimitAngle を、設定ガイドとリファレンスに追加しました。展示2.11の録画とヒンジ設定の画面を載せています。',
    items: [
      {doc: 'features/physics-setup', kind: 'updated', note: 'ヒンジの設定手順と展示動画'},
      {doc: 'parameters/physics', kind: 'updated', note: 'LimitAngleMode と PerAxisLimitAngle の項目'},
      {doc: 'parameters/limits', kind: 'updated', note: 'Cone と Per Axis で 0 の意味が違う点を追記'},
      {doc: 'api/animnode-kawaiiphysics', kind: 'updated', note: '追加されたプロパティ'},
    ],
  },
  {
    id: 'internals',
    date: '2026-11-02',
    title: '内部設計カテゴリを新設',
    summary:
      'KawaiiPhysics を調査・改造するプログラマー向けに、処理の順序、データ構造、前提条件（不変条件）をソースコードに沿って解説する20ページを追加しました。',
    items: [
      {
        doc: 'internals/overview',
        kind: 'new',
        note: 'カテゴリの入口。コア処理、拘束とコリジョン、共有システム、エディタ、テストなど20ページ',
      },
    ],
  },
  {
    id: 'replace-figures',
    date: '2026-11-01',
    title: '概念図を公式サンプルの録画に置き換え',
    summary: '自動生成の概念図を、公式サンプルの録画とエディタの実画面に置き換えました。',
    items: [
      {doc: 'getting-started/installation', kind: 'updated', note: 'プラグインウィンドウの画面'},
      {doc: 'getting-started/sample-project', kind: 'updated', note: 'サンプルレベルの画面'},
      {doc: 'features/bone-chain', kind: 'updated'},
      {doc: 'features/physics-setup', kind: 'updated'},
      {doc: 'features/data-assets', kind: 'updated'},
      {doc: 'features/procedural-wind', kind: 'updated'},
      {doc: 'features/simple-world-collision', kind: 'updated'},
      {doc: 'features/bone-constraint', kind: 'updated'},
      {doc: 'features/bone-subdivision', kind: 'updated'},
      {doc: 'features/sync-bone', kind: 'updated'},
    ],
  },
  {
    id: 'reference-corrections',
    date: '2026-10-11',
    title: '物理リファレンスとカーブ設定の説明を修正',
    summary:
      '角度制限、カーブの倍率、Data Asset、サンプルの対応バージョン、プロファイリングの説明を見直しました。テレポートの API の例も修正しています。',
    items: [
      {doc: 'getting-started/sample-project', kind: 'updated', note: 'サンプルの対応バージョン'},
      {doc: 'features/curve-editor', kind: 'updated', note: 'カーブの倍率の説明'},
      {doc: 'features/data-assets', kind: 'updated'},
      {doc: 'advanced/performance', kind: 'updated', note: 'プロファイリングの説明'},
      {doc: 'parameters/physics', kind: 'updated'},
      {doc: 'parameters/limits', kind: 'updated', note: '角度制限の説明'},
    ],
  },
  {
    id: 'v122-preview',
    date: '2026-10-04',
    title: 'v1.22予定の機能ガイドとAPIリファレンスを追加',
    summary:
      '開発中の v1.22 で追加予定の機能について、設定ガイド10ページとAPIリファレンス7ページを追加しました。機能の一覧は「v1.22予定」ページにまとめています。',
    items: [
      {doc: 'preview/overview', kind: 'new', note: 'v1.22予定の機能の一覧'},
      {doc: 'getting-started/feature-samples', kind: 'new'},
      {doc: 'features/simple-world-collision', kind: 'new'},
      {doc: 'features/collision-mirroring', kind: 'new'},
      {doc: 'features/procedural-wind', kind: 'new'},
      {doc: 'features/wind-scope', kind: 'new'},
      {doc: 'features/settings-presets', kind: 'new'},
      {doc: 'features/node-audit', kind: 'new'},
      {doc: 'features/settings-multipliers', kind: 'new'},
      {doc: 'features/shared-publisher', kind: 'new'},
      {doc: 'features/sequencer', kind: 'new'},
      {doc: 'api/runtime-properties', kind: 'new'},
      {doc: 'api/transient-effects', kind: 'new'},
      {doc: 'api/runtime-diagnostics', kind: 'new'},
      {doc: 'api/editor-library', kind: 'new'},
      {doc: 'api/node-audit', kind: 'new'},
      {doc: 'api/mcp', kind: 'new'},
      {doc: 'api/animation-notifies', kind: 'new'},
      {doc: 'features/collision-setup', kind: 'updated', note: 'Tapered Capsule を追加'},
      {
        doc: 'features/animnotify',
        kind: 'updated',
        hash: 'settings-multiplier-notifies',
        note: 'Settings Multiplier / Trigger Gust の Notify を追加',
      },
    ],
  },
  {
    id: 'bone-constraint-guide',
    date: '2026-08-06',
    title: 'Bone Constraint のガイドを新設',
    summary:
      'リファレンスや Data Asset のページに分かれていた Bone Constraint の説明を、1ページの機能ガイドにまとめました。',
    items: [{doc: 'features/bone-constraint', kind: 'new'}],
  },
  {
    id: 'ue58-animnotify',
    date: '2026-08-06',
    title: '対応UEバージョンの更新と AnimNotify の追記',
    summary:
      'v1.21.x の対応UEバージョンを 5.3〜5.8 に更新しました。AnimNotifyState の Set Alpha で CurveName を設定していないときに出る警告も追記しています。',
    items: [
      {doc: 'intro', kind: 'updated', note: '対応UEバージョンを 5.3〜5.8 に更新'},
      {doc: 'faq', kind: 'updated', note: '対応UEバージョンを 5.3〜5.8 に更新'},
      {doc: 'features/animnotify', kind: 'updated', note: 'CurveName が未設定のときの警告'},
    ],
  },
  {
    id: 'concept-figures',
    date: '2026-06-24',
    title: '概念図を追加',
    summary:
      '設定の効果が分かりにくいページに概念図を追加しました。ボーンチェーンのページには DummyBoneLength の解説を追加しています。',
    items: [
      {doc: 'features/bone-chain', kind: 'updated', note: 'DummyBoneLength の解説と図'},
      {doc: 'features/curve-editor', kind: 'updated', note: '根元から先端への変化の図'},
      {doc: 'features/bone-subdivision', kind: 'updated', note: '貫通防止と横方向の細分化の図'},
      {doc: 'features/shared-collision', kind: 'updated', note: '共有の流れの図'},
      {doc: 'advanced/custom-gravity', kind: 'updated', note: '重力の向きごとの図'},
      {doc: 'advanced/fixed-substepping', kind: 'updated', note: '固定タイムステップの図'},
      {doc: 'parameters/overview', kind: 'updated', note: 'パラメータの全体像の図'},
    ],
  },
  {
    id: 'restructure',
    date: '2026-06-23',
    title: 'ドキュメント構成の再編と v1.21.0 ソースとの照合',
    summary:
      'サイドバーを「はじめ方 → 設定ガイド → 高度な機能 → リファレンス」と段階的に読める構成に再編し、揺れ方の調整をまとめたガイドを追加しました。全ページを v1.21.0 のソースと照合し、存在しない API や既定値の誤りを修正しています。',
    items: [
      {doc: 'features/physics-setup', kind: 'new', note: 'Damping、Stiffness、Radius の調整をまとめたガイド'},
      {doc: 'getting-started/basic-concepts', kind: 'updated', note: '全体像のページに整理し、概念図を追加'},
      {doc: 'advanced/runtime-control', kind: 'updated', note: '実在する UKawaiiPhysicsLibrary の API に修正'},
      {doc: 'faq', kind: 'updated', note: 'v1.21.0 の新機能の Q&A を追加'},
      {doc: 'api/animnode-kawaiiphysics', kind: 'updated', note: 'API の誤記を修正'},
    ],
  },
  {
    id: 'sample-project',
    date: '2026-06-23',
    title: '公式サンプルの動かし方を追加',
    summary:
      '公式サンプルプロジェクトの動かし方を、C++ のビルド環境がある場合とない場合に分けて説明するページを追加しました。',
    items: [{doc: 'getting-started/sample-project', kind: 'new'}],
  },
  {
    id: 'project-settings-cvars',
    date: '2026-06-22',
    title: 'プロジェクト設定とコンソール変数のページを追加',
    items: [
      {doc: 'advanced/project-settings', kind: 'new', note: 'Project Settings > Plugins > Kawaii Physics の各項目'},
      {doc: 'advanced/console-variables', kind: 'new', note: 'デバッグ、初期化、Shared Collision のコンソール変数'},
    ],
  },
  {
    id: 'v121',
    date: '2026-06-22',
    title: 'v1.21.0 の新機能に対応',
    summary:
      'Fixed Substepping、Bone Subdivision、Shared Collision のページを追加し、Sync Bone の強化とパラメータ・APIの追加を反映しました。',
    items: [
      {doc: 'advanced/fixed-substepping', kind: 'new'},
      {doc: 'features/bone-subdivision', kind: 'new'},
      {doc: 'features/shared-collision', kind: 'new'},
      {doc: 'features/sync-bone', kind: 'updated', note: '軸ごとの適用方向や距離減衰などの強化'},
      {doc: 'changelog', kind: 'updated', note: 'v1.21.0 の更新内容'},
    ],
  },
];

const DAY_MS = 24 * 60 * 60 * 1000;

function daysSince(date: string, now: Date): number {
  const [y, m, d] = date.split('-').map(Number);
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.floor((today - Date.UTC(y, m - 1, d)) / DAY_MS);
}

/**
 * サイドバーに表示するバッジを、ドキュメントIDごとに返す。
 * 同じページに NEW と更新の両方が該当するときは NEW を優先する。
 */
export function getRecentDocBadges(now: Date = new Date()): Map<string, DocUpdateKind> {
  const badges = new Map<string, DocUpdateKind>();
  for (const entry of docUpdates) {
    const age = daysSince(entry.date, now);
    for (const item of entry.items) {
      if (item.badge === false || age < 0) continue;
      if (item.kind === 'new' && age <= NEW_BADGE_DAYS) {
        badges.set(item.doc, 'new');
      } else if (item.kind === 'updated' && age <= UPDATED_BADGE_DAYS && !badges.has(item.doc)) {
        badges.set(item.doc, 'updated');
      }
    }
  }
  return badges;
}

/** エントリ内の新規・更新ページ数 */
export function countItems(entry: DocUpdateEntry): {added: number; updated: number} {
  let added = 0;
  let updated = 0;
  for (const item of entry.items) {
    if (item.kind === 'new') added += 1;
    else updated += 1;
  }
  return {added, updated};
}
