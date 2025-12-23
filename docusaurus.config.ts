import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
  title: '家居收纳完全指南',
  tagline: '把空间变成系统，把生活变得轻盈',
  favicon: 'img/favicon.svg',

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Set the production url of your site here
  url: 'https://docs.home.ninthfeast.com',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'lhqs',
  projectName: 'doc-site15',

  onBrokenLinks: 'throw',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'zh-Hans',
    locales: ['zh-Hans'],
  },

  customFields: {
    author: 'lhqs',
    contact: 'lhqs1314@gmail.com',
  },

  headTags: [
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: '家居收纳完全指南',
        url: 'https://docs.home.ninthfeast.com',
        inLanguage: 'zh-CN',
        description: '家居收纳方法论、空间规划、实战技巧、工具清单与内容变现指南，作者 lhqs。',
        author: {
          '@type': 'Person',
          name: 'lhqs',
          email: 'lhqs1314@gmail.com',
        },
      }),
    },
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          routeBasePath: 'docs',
        },
        blog: false,
        sitemap: {
          changefreq: 'weekly',
          priority: 0.6,
          filename: 'sitemap.xml',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/social-card.svg',
    metadata: [
      {name: 'author', content: 'lhqs'},
      {name: 'keywords', content: '家居收纳,收纳技巧,空间规划,断舍离,工具清单,抖音内容,变现路径'},
      {name: 'description', content: '家居收纳完全指南：方法论、空间规划、实战技巧、工具清单与内容变现，作者 lhqs。'},
      {name: 'contact', content: 'lhqs1314@gmail.com'},
    ],
    colorMode: {
      defaultMode: 'light',
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: '家居收纳完全指南',
      logo: {
        alt: '家居收纳完全指南',
        src: 'img/logo.svg',
      },
      items: [
        {
          to: '/docs/home-storage/',
          position: 'left',
          label: '开始阅读',
        },
        {
          to: '/docs/home-storage/toolkit',
          label: '工具包',
          position: 'left',
        },
        {
          to: '/docs/home-storage/faq',
          label: 'FAQ',
          position: 'left',
        },
        {
          to: '/docs/sop',
          label: 'SOP',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'light',
      links: [
        {
          title: '内容',
          items: [
            {
              label: '目录导航',
              to: '/docs/home-storage/',
            },
            {
              label: '工具包',
              to: '/docs/home-storage/toolkit',
            },
            {
              label: 'FAQ',
              to: '/docs/home-storage/faq',
            },
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} 家居收纳完全指南 · Built with Docusaurus`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
