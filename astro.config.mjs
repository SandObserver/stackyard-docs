// @ts-check
import { defineConfig } from 'astro/config';

import starlight from '@astrojs/starlight';
import rehypeExternalLinks from 'rehype-external-links';
import rehypeTableScroll from './src/lib/rehype-table-scroll.mjs';
import rehypeSettingsExamples, { examplesDigest } from './src/lib/rehype-settings-examples.mjs';
import rehypeProblemPages from './src/lib/rehype-problem-pages.mjs';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import llms from 'astro-llms-md';
import llmsCodeBlocks from './src/lib/llms-code-blocks.mjs';
import { lastModified } from './src/lib/last-modified.mjs';
import { iconModules, starlightIcons } from './src/lib/vite-icon-modules.mjs';
import rehypeStackyardIcons from './src/lib/rehype-stackyard-icons.mjs';
import { notFound } from './src/lib/not-found.mjs';

const SITE = 'https://stackyard.sandobserver.com';
const REDIRECTS = {
  '/docs/development': '/docs/contributing/',
  '/docs/adding-services': '/docs/apps-and-folders/',
  '/docs/advanced-configuration': '/docs/installation/docker/',
  '/docs/widgets/github': '/docs/widgets/git/',
};

export default defineConfig({
  site: SITE,
  redirects: REDIRECTS,
  vite: {
    plugins: [starlightIcons(), iconModules()],
  },
  markdown: {
    rehypePlugins: [
      [rehypeExternalLinks, { target: '_blank', rel: ['noopener', 'noreferrer'] }],
      rehypeTableScroll,
      [rehypeSettingsExamples, { digest: examplesDigest }],
    ],
  },
  integrations: [
    llms({
      name: 'Stackyard',
      description: 'A self-hosted homelab dashboard in one Docker container, configured in its web UI.',
      exclude: ['404', '404.html', '_astro', '**.xml', '**.txt', 'index.html', 'docs/changelog', 'widgets', ...Object.keys(REDIRECTS).map((p) => p.slice(1))],
      excludeSelectors: ['.sl-anchor-link', '[aria-hidden="true"]', 'nav', 'footer', 'img[alt=""]', 'figure[data-shot]', 'figure.wpv', '.sy-cmp__list', '.sy-icons'],
    }),
    llmsCodeBlocks(),
    sitemap({
      serialize(item) {
        const lastmod = lastModified(item.url);
        return lastmod ? { ...item, lastmod } : item;
      },
    }),
    starlight({
      title: 'Stackyard',
      description:
        'A calm, customizable dashboard for your services, designed to be useful without becoming another wall of data.',
      logo: {
        light: './public/img/stackyard-wordmark-light-b3140d1e.svg',
        dark: './public/img/stackyard-wordmark-dark-4680834d.svg',
        alt: '',
        replacesTitle: true,
      },
      favicon: '/favicon.svg',
      components: {
        Head: './src/components/Head.astro',
        Header: './src/components/Header.astro',
        MobileTableOfContents: './src/components/TitleBar.astro',
        PageTitle: './src/components/PageTitle.astro',
        Pagination: './src/components/Pagination.astro',
        PageFrame: './src/components/PageFrame.astro',
        Sidebar: './src/components/Sidebar.astro',
      },
      customCss: ['./src/styles/docs.css'],
      routeMiddleware: './src/route-data.ts',
      disable404Route: true,
      head: [
        { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' } },
        { tag: 'link', attrs: { rel: 'manifest', href: '/manifest.webmanifest' } },
        { tag: 'meta', attrs: { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: '#000000' } },
        { tag: 'meta', attrs: { name: 'theme-color', media: '(prefers-color-scheme: light)', content: '#f2f2f7' } },
        { tag: 'meta', attrs: { property: 'og:image', content: `${SITE}/img/og-9e25fe53.jpg` } },
        { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } },
        { tag: 'meta', attrs: { property: 'og:image:height', content: '630' } },
        { tag: 'meta', attrs: { property: 'og:site_name', content: 'Stackyard' } },
        { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: `${SITE}/img/og-9e25fe53.jpg` } },
      ],

      expressiveCode: {
        themes: ['github-dark-default'],
        styleOverrides: {
          borderRadius: '12px',
          borderWidth: '1px',
          borderColor: '#38383a',
          codeBackground: '#0d1117',
          codeForeground: '#e6edf3',
          codeFontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          codeFontSize: '12.5px',
          codeLineHeight: '1.4',
          codePaddingBlock: '10px',
          codePaddingInline: '14px',
          uiFontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          uiFontSize: '12.5px',
          frames: {
            editorBackground: '#0d1117',
            editorTabBarBackground: '#0d1117',
            editorTabBarBorderColor: 'transparent',
            editorTabBarBorderBottomColor: '#38383a',
            editorActiveTabBackground: 'transparent',
            editorActiveTabForeground: '#a3a3a8',
            editorActiveTabBorderColor: 'transparent',
            editorActiveTabIndicatorTopColor: 'transparent',
            editorActiveTabIndicatorBottomColor: 'transparent',
            terminalBackground: '#0d1117',
            terminalTitlebarBackground: '#0d1117',
            terminalTitlebarForeground: '#a3a3a8',
            terminalTitlebarBorderBottomColor: '#38383a',
            terminalTitlebarDotsOpacity: '0',
            frameBoxShadowCssValue: 'none',
          },
        },
        defaultProps: { frame: 'code', wrap: true, preserveIndent: true },
      },
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/SandObserver/stackyard' },
      ],
      editLink: {
        baseUrl: 'https://github.com/SandObserver/stackyard-docs/edit/main/',
      },
      sidebar: [
        {
          label: 'Get started',
          items: [
            { label: 'What is Stackyard', link: '/docs/' },
            { label: 'Install with Docker', link: '/docs/installation/docker/' },
            { label: 'Install on Unraid', link: '/docs/installation/unraid/' },
            { label: 'Install on TrueNAS', link: '/docs/installation/truenas/' },
            { label: 'Build from source', link: '/docs/installation/build-from-source/' },
            { label: 'First setup', link: '/docs/first-setup/' },
            { label: 'Compare dashboards', link: '/docs/is-stackyard-for-you/' },
          ],
        },
        {
          label: 'Build your dashboard',
          items: [
            { label: 'Add apps and folders', link: '/docs/apps-and-folders/' },
            { label: 'Show status badges', link: '/docs/badges/' },
            { label: 'Wallpaper and themes', link: '/docs/customization/' },
          ],
        },
        {
          label: 'Widgets',
          items: [
            { label: 'Overview', link: '/docs/widgets/' },
            { label: 'Backup', link: '/docs/widgets/backup/' },
            { label: 'Books', link: '/docs/widgets/books/' },
            { label: 'Clock', link: '/docs/widgets/clock/' },
            { label: 'Connections', link: '/docs/widgets/connections/' },
            { label: 'Custom', link: '/docs/widgets/custom/' },
            { label: 'Dashboard switch', link: '/docs/widgets/dashboard-switch/' },
            { label: 'Disk health', link: '/docs/widgets/disk-health/' },
            { label: 'DNS', link: '/docs/widgets/dns/' },
            { label: 'Downloads', link: '/docs/widgets/downloads/' },
            { label: 'Git', link: '/docs/widgets/git/' },
            { label: 'Now Playing', link: '/docs/widgets/now-playing/' },
            { label: 'System summary', link: '/docs/widgets/system-summary/' },
            { label: 'Up Next', link: '/docs/widgets/up-next/' },
            { label: 'Weather', link: '/docs/widgets/weather/' },
          ],
        },
        {
          label: 'Run Stackyard',
          items: [
            { label: 'Update Stackyard', link: '/docs/update/' },
            { label: 'Back up and restore', link: '/docs/import-export/backup-and-restore/' },
            { label: 'Import', link: '/docs/import-export/migrating/' },
            { label: 'Use a reverse proxy', link: '/docs/reverse-proxy/' },
            { label: 'Sign in with a login service', link: '/docs/login-service/' },
            { label: 'Verify a release image', link: '/docs/verify-image/' },
            { label: 'Security', link: '/docs/security/' },
          ],
        },
        { label: 'Settings reference', link: '/docs/settings-reference/' },
        {
          label: 'Get help',
          items: [
            { label: 'Troubleshooting', link: '/docs/troubleshooting/' },
            { label: 'Docker and network', link: '/docs/troubleshooting/docker/' },
            { label: 'Error messages', link: '/docs/troubleshooting/messages/' },
            { label: 'Support', link: '/docs/support/' },
          ],
        },
        {
          label: 'Create a widget',
          items: [
            { label: 'Build your first widget', link: '/docs/create-a-widget/' },
            { label: 'Manifest', link: '/docs/create-a-widget/manifest/' },
            { label: 'Data', link: '/docs/create-a-widget/data/' },
            { label: 'Widget page', link: '/docs/create-a-widget/widget-page/' },
            { label: 'Checklist', link: '/docs/create-a-widget/checklist/' },
          ],
        },
        {
          label: 'Contributing',
          items: [
            { label: 'How to contribute', link: '/docs/contributing/' },
            { label: 'Architecture', link: '/docs/contributing/architecture/' },
            { label: 'Design system', link: '/docs/contributing/design-system/' },
            { label: 'Translations', link: '/docs/contributing/translations/' },
            { label: 'API errors', link: '/docs/contributing/api-errors/' },
            { label: 'Other clients', link: '/docs/contributing/other-clients/' },
            { label: 'Config reference', link: '/docs/contributing/config-reference/' },
            { label: 'Releasing', link: '/docs/contributing/releasing/' },
          ],
        },
        {
          label: 'About',
          items: [
            { label: 'Accessibility', link: '/docs/accessibility/' },
            { label: 'Security policy', link: '/docs/security-policy/' },
            { label: 'Governance', link: '/docs/governance/' },
            { label: 'Changelog', link: '/docs/changelog/' },
          ],
        },
      ],
    }),
    {
      name: 'problem-pages',
      hooks: {
        'astro:config:setup': ({ updateConfig }) => {
          updateConfig({ markdown: { rehypePlugins: [rehypeProblemPages, rehypeStackyardIcons] } });
        },
      },
    },
    mdx(),
    notFound(),
  ],
});
