import { withPayload } from '@payloadcms/next/withPayload';
import { withSentryConfig } from '@sentry/nextjs/config';
import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';
const isProd = process.env.NODE_ENV === 'production';

// Static, nonce-free Content-Security-Policy.
//
// Why no nonce: Next.js can only inject a per-request nonce while a document is
// server-rendered for a real request. Prerendered/PPR shells are built with no
// request, so they carry no nonce and the browser then blocks every script on
// the page. Nonce-based CSP therefore forces every route to render dynamically
// (see https://nextjs.org/docs/app/guides/content-security-policy — "you must
// use dynamic rendering to add nonces" and "Partial Prerendering (PPR) is
// incompatible with nonce-based CSP"), which this site cannot afford: it relies
// on `generateStaticParams` and 16 `'use cache'` call sites.
//
// A static policy lives in next.config.ts instead of the proxy, which is the
// documented "Without Nonces" pattern, and lets pages be prerendered and
// CDN-cached again.
//
// Trade-off: `script-src` needs `'unsafe-inline'` (Next.js emits inline
// bootstrap/RSC-payload scripts whose content changes per page and per build,
// so hashes are not maintainable). Because `'strict-dynamic'` is also gone,
// every third-party origin must now be listed explicitly rather than inherited
// transitively from a trusted loader. See AUDIT.md SEC-M3.
// img-src was `https:` — every host on the web — and frame-src carried a bare
// `*.google.com` wildcard that nothing embeds. Both are now the hosts actually used:
// Cloudinary and Unsplash for media, Instagram/fbcdn for the feed, Carto and OSM for
// map tiles, Drive for document thumbnails, and the analytics pixels.
//
// Note frame-src previously had no openstreetmap.org entry at all, so the
// MapLocationBlock's embed was being blocked outright.
//
// connect-src carries blob: and data: in every environment: three.js's GLTFLoader decodes
// the textures embedded in the 3D models by fetch()ing blob: URLs, so without it (as it was
// outside production) every texture failed and the models rendered untextured.
//
// 'wasm-unsafe-eval' lets WebAssembly compile (it does not allow JS eval): the 3D model at
// /sede-3d and /sede-walkthrough is Draco-compressed and three.js decodes it with the Draco WASM decoder in a
// blob: worker (decoder files in public/models/draco/).
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ''} blob: https://www.googletagmanager.com https://www.google-analytics.com https://upload-widget.cloudinary.com https://*.cloudinary.com https://www.instagram.com https://*.cdninstagram.com https://browser.sentry-cdn.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' blob: data: https://res.cloudinary.com https://images.unsplash.com https://*.cdninstagram.com https://*.fbcdn.net https://*.basemaps.cartocdn.com https://*.tile.openstreetmap.org https://drive.google.com https://www.google-analytics.com https://stats.g.doubleclick.net https://www.googletagmanager.com https://www.google.com https://www.google.pt;
  font-src 'self' https://fonts.gstatic.com data:;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'self';
  frame-src 'self' https://www.openstreetmap.org https://www.instagram.com/ https://upload-widget.cloudinary.com https://www.youtube.com https://www.youtube-nocookie.com/;
  connect-src 'self' *.google-analytics.com *.analytics.google.com https://stats.g.doubleclick.net *.de.sentry.io https://browser.sentry-cdn.com blob: data: ${isProd ? 'https://*.googleapis.com *.google.com https://*.gstatic.com' : 'http://127.0.0.1:54321'};
  media-src 'self' https://www.youtube.com;
  block-all-mixed-content;
  upgrade-insecure-requests;
`;

const contentSecurityPolicy = cspHeader.replace(/\s{2,}/g, ' ').trim();

const nextConfig = {
  // The deploy builds into a staging directory (NEXT_DIST_DIR=.next.new) so the
  // live build keeps serving until the new one is known good, then swaps it in.
  // `next build` has no --distDir flag, so it has to come through config.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  logging: {
    fetches: {
      fullUrl: process.env.NODE_ENV === 'development',
      hmrRefreshes: process.env.NODE_ENV === 'development',
    },
  },
  turbopack: {
    resolveExtensions: ['.mdx', '.tsx', '.ts', '.jsx', '.js', '.mjs', '.json'],
  },
  reactStrictMode: true,
  cacheComponents: true,
  partialPrefetching: true,
  // (`cloudflared tunnel --url http://localhost:3000`). No effect in production.
  allowedDevOrigins: ['*.trycloudflare.com', '*.ngrok-free.dev', '*.ngrok-free.app', '*.ngrok.app'],
  cacheMaxMemorySize: 50 * 1024 * 1024,
  images: {
    minimumCacheTTL: 43200,
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'scontent.cdninstagram.com',
      },
      { protocol: 'https', hostname: '*.cdninstagram.com' },
      { protocol: 'https', hostname: '*.fbcdn.net' },
    ],
    qualities: [50, 75, 80, 90],
    deviceSizes: [320, 640, 1200, 2048],
    // loader: 'custom',
    // loaderFile: './payload/components/Media/ImageMedia/cloudinaryLoader.ts',
  },
  experimental: {
    // Rewrites named barrel imports (`import { LuX } from 'react-icons/lu'`) into deep
    // per-icon imports so the whole set isn't pulled into a chunk for a handful of
    // glyphs. Note this cannot help `lib/icon.tsx`, which uses `import * as` plus a
    // computed lookup — see PERF-3 in AUDIT-2026-09-14.md.
    optimizePackageImports: [
      'react-icons/lu',
      'react-icons/fa',
      'react-icons/go',
      'react-icons/pi',
      'react-icons/gr',
      'country-flag-icons/react/3x2',
      'date-fns',
    ],
    taint: true,
    turbopackFileSystemCacheForDev: true,
    inlineCss: process.env.NODE_ENV !== 'production', // wait to be out of beta before enabling this in production
  },
  // Its unzipper dependency requires the AWS SDK for an S3 feature nobody uses here, which
  // the bundler can't resolve. Loaded from node_modules at runtime instead.
  serverExternalPackages: ['exceljs'],
  staticPageGenerationTimeout: 120,
  productionBrowserSourceMaps: false,
  async redirects() {
    return [
      // The CMS `village` page is no longer a public page: /global-village tells the same
      // story alongside the campaign. The document stays in Payload because
      // /global-village reads its sections from it (CMS_PAGE_URLS.village).
      {
        source: '/:lng(pt|en)/village',
        destination: '/:lng/global-village',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy,
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'Permissions-Policy', value: 'camera=(),microphone=()' },
        ],
      },
    ];
  },
} as NextConfig;

const payloadConfig = withPayload(nextConfig);

export default withSentryConfig(payloadConfig, {
  // For all available options, see:
  // https://www.npmjs.com/package/@sentry/webpack-plugin#options

  org: 'hawkstars',
  project: 'website',

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Uncomment to route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  // tunnelRoute: "/monitoring",

  webpack: {
    // Tree-shaking options for reducing bundle size
    treeshake: {
      // Automatically tree-shake Sentry logger statements to reduce bundle size
      removeDebugLogging: true,
    },
  },
});
