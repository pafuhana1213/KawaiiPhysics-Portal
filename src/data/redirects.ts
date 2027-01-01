import type {Options as RedirectOptions} from '@docusaurus/plugin-client-redirects';

/**
 * 旧URLから新URLへの静的リダイレクト一覧（GitHub Pages用）。
 *
 * ページの移動・統合やカテゴリインデックス廃止時にここへ追記すると、
 * `@docusaurus/plugin-client-redirects` が ja / en 両ロケールの静的HTMLリダイレクトを自動生成する。
 */
export const clientRedirectsConfig: RedirectOptions = {
  redirects: [
    // サイドバー再編で廃止した旧カテゴリインデックス
    {
      from: '/docs/advanced-features',
      to: '/docs/guides',
    },
    {
      from: '/docs/optimization',
      to: '/docs/advanced/performance',
    },
    {
      from: '/docs/advanced/sequencer',
      to: '/docs/features/sequencer',
    },
  ],
};
