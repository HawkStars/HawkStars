import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage';
import { seoPlugin } from '@payloadcms/plugin-seo';
import { Plugin } from 'payload';
import { sentryPlugin } from '@payloadcms/plugin-sentry';
import * as Sentry from '@sentry/nextjs';

import { cloudinaryAdapter } from '@/lib/cloudinary/adapter';
import { googleDriveAdapter, generateGoogleDriveURL } from '@/lib/google-drive/adapter';
import { v2 as cloudinary } from 'cloudinary';
import { generateSeoDescription, generateSeoImage, generateSeoTitle, generateSeoUrl } from './seo';
import { showLocaleValuesPlugin } from './showLocaleValues';
import { totpPlugin } from './totp';
import { hawkMCPPlugin } from './mcp';

export const plugins: Plugin[] = [
  showLocaleValuesPlugin,
  seoPlugin({
    generateTitle: generateSeoTitle,
    generateURL: generateSeoUrl,
    generateDescription: generateSeoDescription,
    generateImage: generateSeoImage,
    tabbedUI: true,
    collections: [
      'artworks',
      'hawk_events',
      'hawk_projects',
      'news',
      'pages',
      'curators',
      'initiatives',
    ],
    globals: ['events-list', 'projects-list', 'main-page', 'news-list'],
    uploadsCollection: 'media',
    interfaceName: 'meta',
  }),
  cloudStoragePlugin({
    collections: {
      media: {
        adapter: cloudinaryAdapter,
        disableLocalStorage: true, // Prevent Payload from saving files to disk
        generateFileURL: ({ filename }) =>
          cloudinary.url(`media/${filename}`, { secure: true, analytics: false }),
      },
      documents: {
        adapter: googleDriveAdapter,
        disableLocalStorage: true,
        disablePayloadAccessControl: true,
        generateFileURL: ({ filename }) => generateGoogleDriveURL(filename),
      },
    },
  }),
  sentryPlugin({
    options: {
      captureErrors: [400, 403, 500],
      context: ({ defaultContext, req }) => {
        return {
          ...defaultContext,
          tags: {
            locale: req.locale,
          },
        };
      },
      debug: process.env.NODE_ENV === 'development',
    },
    Sentry,
  }),
  /** MCP Plugin */
  hawkMCPPlugin,
  /** LAST plugin cause of overrides */
  totpPlugin,
];
