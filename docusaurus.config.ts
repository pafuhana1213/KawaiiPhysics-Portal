import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import {clientRedirectsConfig} from './src/data/redirects';

const currentLocale = process.env.DOCUSAURUS_CURRENT_LOCALE ?? 'ja';
const isEn = currentLocale === 'en';

// サイトURL（OG画像・構造化データの絶対URL生成に使用）
const SITE_URL = 'https://pafuhana1213.github.io';
const BASE_URL = '/KawaiiPhysics-Portal/';
const SITE_TITLE = isEn ? 'KawaiiPhysics Portal' : 'KawaiiPhysics ポータルサイト';
const SITE_TAGLINE = isEn
  ? 'Simple bone physics for Unreal Engine'
  : 'Unreal Engine向けのシンプルなボーン物理プラグイン';
const SITE_DESCRIPTION = isEn
  ? 'KawaiiPhysics documentation for a lightweight bone physics plugin for Unreal Engine. Easily apply physics behavior to hair, clothing, and accessories.'
  : 'KawaiiPhysics - Unreal Engine向け軽量ボーン物理プラグインのドキュメント。髪・服・アクセサリーに簡単に物理挙動を適用。';
const SITE_LANGUAGE = isEn ? 'en' : 'ja';
const SOCIAL_CARD = `${SITE_URL}${BASE_URL}img/social-card.jpg`;
const SITE_LOGO = `${SITE_URL}${BASE_URL}img/logo.png`;

const config: Config = {
  title: SITE_TITLE,
  tagline: SITE_TAGLINE,
  favicon: 'img/logo.png',

  future: {
    v4: true,
  },

  // GitHub Pages URL
  url: SITE_URL,
  baseUrl: BASE_URL,

  // GitHub pages deployment config
  organizationName: 'pafuhana1213',
  projectName: 'KawaiiPhysics-Portal',
  trailingSlash: false,

  onBrokenLinks: 'throw',

  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'ja',
    locales: ['ja', 'en'],
    localeConfigs: {
      ja: {
        label: '日本語',
        htmlLang: 'ja',
      },
      en: {
        label: 'English',
        htmlLang: 'en',
      },
    },
  },

  plugins: [
    ['@docusaurus/plugin-client-redirects', clientRedirectsConfig],
  ],

  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        language: ['ja', 'en'],
        indexBlog: true,
        indexDocs: true,
        docsRouteBasePath: '/docs',
        highlightSearchTermsOnTargetPage: true,
        ignoreFiles: [
          /\/docs\/source-mapping/,
          /\/docs\/assets\//,
        ],
      },
    ],
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl: 'https://github.com/pafuhana1213/KawaiiPhysics-Portal/tree/main/',
          showLastUpdateTime: true,
          showLastUpdateAuthor: true,
          exclude: ['source-mapping.md', 'assets/**'],
        },
        blog: {
          showReadingTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          editUrl: 'https://github.com/pafuhana1213/KawaiiPhysics-Portal/tree/main/',
          blogTitle: '更新情報',
          blogDescription: 'KawaiiPhysicsの更新情報とTips',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  headTags: [
    {
      tagName: 'meta',
      attributes: {
        name: 'description',
        content: SITE_DESCRIPTION,
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:type',
        content: 'website',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:site_name',
        content: SITE_TITLE,
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:url',
        content: `${SITE_URL}${BASE_URL}`,
      },
    },
    // OG画像の寸法・alt（og:image 本体は themeConfig.image が自動生成）
    // 寸法を明示するとGoogle/SNSがサムネイルを認識しやすくなる
    {
      tagName: 'meta',
      attributes: {
        property: 'og:image:width',
        content: '1200',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:image:height',
        content: '630',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:image:alt',
        content: SITE_TITLE,
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'twitter:card',
        content: 'summary_large_image',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'twitter:site',
        content: '@pafuhana1213',
      },
    },
    // 構造化データ（Google検索のサムネイル・リッチリザルト用）
    {
      tagName: 'script',
      attributes: {
        type: 'application/ld+json',
      },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_TITLE,
        alternateName: 'KawaiiPhysics',
        url: `${SITE_URL}${BASE_URL}`,
        description: SITE_DESCRIPTION,
        inLanguage: SITE_LANGUAGE,
        image: {
          '@type': 'ImageObject',
          url: SOCIAL_CARD,
          width: 1200,
          height: 630,
        },
        publisher: {
          '@type': 'Organization',
          name: 'pafuhana1213',
          logo: {
            '@type': 'ImageObject',
            url: SITE_LOGO,
            width: 256,
            height: 256,
          },
        },
      }),
    },
  ],

  themeConfig: {
    image: 'img/social-card.jpg',
    colorMode: {
      defaultMode: 'light',
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'KawaiiPhysics',
      logo: {
        alt: 'KawaiiPhysics Logo',
        src: 'img/logo.png',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'guidesSidebar',
          position: 'left',
          label: 'ガイド',
        },
        {
          type: 'docSidebar',
          sidebarId: 'referenceSidebar',
          position: 'left',
          label: 'リファレンス',
        },
        {
          type: 'docSidebar',
          sidebarId: 'internalsSidebar',
          position: 'left',
          label: '内部設計',
        },
        {
          to: '/adoption',
          label: '採用実績',
          position: 'left',
        },
        {
          to: '/contact',
          label: 'お問い合わせ',
          position: 'left',
        },
        {
          type: 'localeDropdown',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          html: '<a href="https://www.fab.com/ja/listings/f870c07e-0a02-4a78-a888-e52a22794572" target="_blank" rel="noopener noreferrer" aria-label="Fab" class="footer__icon-link"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M20 7h-4V5c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zM10 5h4v2h-4V5z"/></svg><span>Fab</span></a>',
        },
        {
          html: '<a href="https://github.com/pafuhana1213/KawaiiPhysics" target="_blank" rel="noopener noreferrer" aria-label="GitHub" class="footer__icon-link"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg><span>GitHub</span></a>',
        },
        {
          html: '<a href="https://x.com/pafuhana1213" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)" class="footer__icon-link"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg><span>X</span></a>',
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} pafuhana1213. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['cpp', 'json', 'bash'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
