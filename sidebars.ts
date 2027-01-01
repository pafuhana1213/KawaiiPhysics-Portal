import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';
import {getRecentDocBadges, type DocUpdateKind} from './src/data/docUpdates';

// 1. ガイド（初見ユーザー・アーティスト・TA向け。制作フロー順・最大2階層）
const guidesSidebar = [
  'intro',

  {
    type: 'category',
    label: 'はじめに',
    collapsed: false,
    link: {
      type: 'generated-index',
      slug: 'getting-started',
      description: 'インストールから最初のセットアップ、公式サンプルの使い方、仕組みの全体像までを案内します。',
    },
    items: [
      'getting-started/installation',
      'getting-started/quick-start',
      'getting-started/sample-project',
      'getting-started/feature-samples',
      'getting-started/basic-concepts',
    ],
  },

  {
    type: 'category',
    label: '揺れを作る',
    collapsed: false,
    link: {
      type: 'generated-index',
      slug: 'guides',
      description: '揺らすボーンの指定、Damping / Stiffness の調整、カーブ補正、布や長い髪を安定させる機能を解説します。',
    },
    items: [
      'features/bone-chain',
      'features/physics-setup',
      'features/curve-editor',
      'features/bone-constraint',
      'features/bone-subdivision',
      'features/sync-bone',
    ],
  },

  {
    type: 'category',
    label: '貫通を防ぐ（コリジョン）',
    link: {
      type: 'doc',
      id: 'features/collision-setup',
    },
    items: [
      'features/simple-world-collision',
      'features/collision-mirroring',
      'features/shared-collision',
      'features/shared-publisher',
    ],
  },

  {
    type: 'category',
    label: '風と外力',
    link: {
      type: 'doc',
      id: 'features/wind-and-forces',
    },
    items: [
      'features/procedural-wind',
      'features/wind-scope',
      'features/external-force-presets',
      'advanced/custom-gravity',
    ],
  },

  {
    type: 'category',
    label: 'アニメ・演出連携',
    items: [
      'features/animnotify',
      'features/settings-multipliers',
      'features/sequencer',
      'advanced/runtime-control',
    ],
  },

  {
    type: 'category',
    label: '管理・最適化',
    items: [
      'features/data-assets',
      'features/settings-presets',
      'features/node-audit',
      'advanced/fixed-substepping',
      'advanced/performance',
      'advanced/debugging',
    ],
  },

  'faq',
  'changelog',
  'doc-updates',
];

// 2. リファレンス（パラメータ辞典・Blueprint/C++ API・ツール・CVar）
const referenceSidebar = [
  {
    type: 'category',
    label: 'パラメータリファレンス',
    collapsed: false,
    link: {
      type: 'doc',
      id: 'parameters/overview',
    },
    items: [
      'parameters/physics',
      'parameters/collision',
      'parameters/limits',
      'parameters/external-forces',
    ],
  },

  {
    type: 'category',
    label: 'Blueprint / C++ API',
    collapsed: false,
    link: {
      type: 'generated-index',
      slug: 'api',
      description: 'ランタイムのノード制御・一時効果・診断、アニメーション通知の技術仕様を参照できます。',
    },
    items: [
      'api/animnode-kawaiiphysics',
      'api/kawaiiphysics-library',
      'api/runtime-properties',
      'api/transient-effects',
      'api/runtime-diagnostics',
      'api/animation-notifies',
    ],
  },

  {
    type: 'category',
    label: 'エディタ・ツール API',
    link: {
      type: 'doc',
      id: 'api/editor-library',
    },
    items: [
      'api/node-audit',
      'api/mcp',
    ],
  },

  {
    type: 'category',
    label: '設定・コンソール変数',
    items: [
      'advanced/project-settings',
      'advanced/console-variables',
    ],
  },
];

// 3. 内部設計（調査・改造するプログラマ向け）
const internalsSidebar = [
  'internals/overview',
  {
    type: 'category',
    label: 'コア処理',
    collapsed: false,
    items: ['internals/frame-lifecycle', 'internals/bone-model', 'internals/simulation'],
  },
  {
    type: 'category',
    label: '拘束・コリジョン',
    items: ['internals/constraints-and-limits', 'internals/collision', 'internals/sync-bone'],
  },
  {
    type: 'category',
    label: '外力と風',
    items: ['internals/external-forces', 'internals/procedural-wind'],
  },
  {
    type: 'category',
    label: '共有システム',
    items: ['internals/shared-collision', 'internals/simple-world-collision', 'internals/shared-publisher'],
  },
  {
    type: 'category',
    label: '実行時制御とデータ',
    items: ['internals/runtime-control', 'internals/animation-control', 'internals/presets-and-data-assets'],
  },
  {
    type: 'category',
    label: 'エディタ',
    items: ['internals/editor-module', 'internals/editor-tools'],
  },
  {
    type: 'category',
    label: '調査と開発',
    items: ['internals/investigation-guide', 'internals/modification-guide', 'internals/testing'],
  },
];

// ---------------------------------------------------------------------------
// 更新バッジ: src/data/docUpdates.ts の履歴から、最近追加・更新したページに className を付ける。
// 判定はビルド時点の日付で行う。見た目は src/css/custom.css の「サイドバーの更新バッジ」。
// ---------------------------------------------------------------------------

type SidebarEntry =
  | string
  | {
      type: string;
      id?: string;
      className?: string;
      collapsed?: boolean;
      link?: {type: string; id?: string; slug?: string; description?: string};
      items?: SidebarEntry[];
      label?: string;
    };

const badgeClass: Record<DocUpdateKind, string> = {new: 'kp-badge-new', updated: 'kp-badge-updated'};

function withClass(className: string | undefined, extra: string): string {
  return className ? `${className} ${extra}` : extra;
}

function applyBadges(
  items: SidebarEntry[],
  badges: Map<string, DocUpdateKind>,
): {items: SidebarEntry[]; found: Set<DocUpdateKind>} {
  const found = new Set<DocUpdateKind>();
  const result = items.map((item): SidebarEntry => {
    if (typeof item === 'string' || item.type === 'doc') {
      const base = typeof item === 'string' ? {type: 'doc', id: item} : item;
      const kind = badges.get(base.id!);
      if (!kind) return item;
      found.add(kind);
      return {...base, className: withClass(base.className, badgeClass[kind])};
    }
    if (item.type === 'category' && item.items) {
      const child = applyBadges(item.items, badges);
      let className = item.className;
      const ownKind = item.link?.type === 'doc' ? badges.get(item.link.id!) : undefined;
      if (ownKind) {
        found.add(ownKind);
        className = withClass(className, badgeClass[ownKind]);
      }
      if (child.found.has('new')) className = withClass(className, 'kp-contains-new');
      else if (child.found.has('updated')) className = withClass(className, 'kp-contains-updated');
      child.found.forEach((kind) => found.add(kind));
      return {...item, className, items: child.items};
    }
    return item;
  });
  return {items: result, found};
}

const recentBadges = getRecentDocBadges();

const sidebars: SidebarsConfig = {
  guidesSidebar: applyBadges(guidesSidebar, recentBadges).items as SidebarsConfig[string],
  referenceSidebar: applyBadges(referenceSidebar, recentBadges).items as SidebarsConfig[string],
  internalsSidebar: applyBadges(internalsSidebar, recentBadges).items as SidebarsConfig[string],
};

export default sidebars;
