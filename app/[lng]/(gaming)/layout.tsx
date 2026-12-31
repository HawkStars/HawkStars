import '@/app/globals.css';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import { Metadata } from 'next';
import { getMetadataPageInfo } from '@/utils/metadata';
import GamingNavbar from '@/components/gaming/GamingNavbar';
import GamingFooter from '@/components/gaming/GamingFooter';
import { GamingLoading } from '@/components/gaming/GamingLoading';
import { fallbackLng, languages, Language } from '@/i18n/settings';
import { Suspense } from 'react';
import SkipToContent from '@/components/a11y/SkipToContent';
import AppProvider from '@/utils/contexts/AppProvider';
import { getCurrentSeason } from '@/lib/seasonal/current';
import { OrganizationJsonLd } from '@/components/seo/JsonLd';
import { MotionObserver } from '@/components/ui/motion/MotionObserver';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

export async function generateMetadata(props: {
  params: Promise<{ lng?: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const lng = (languages.includes(params.lng as Language) ? params.lng : fallbackLng) as Language;

  // Title, description and both social cards used to be English literals here,
  // so /pt/gaming declared <html lang="pt"> with an English <title>, and the
  // pt/en hreflang pair advertised two URLs with byte-identical metadata. The
  // copy lives in i18n/locales/{pt,en}/metadata.json like every other route.
  return {
    ...getMetadataPageInfo(lng, 'gaming'),
    icons: { icon: '/favicon.ico' },
  };
}

export function generateStaticParams() {
  return languages.map((lng) => ({ lng }));
}

export default async function GamingLayout(props: {
  children: React.ReactNode;
  params: Promise<{ lng?: string }>;
}) {
  const params = await props.params;
  const lng = params.lng || fallbackLng;
  const { children } = props;
  const season = await getCurrentSeason();

  return (
    <html
      suppressHydrationWarning
      lang={lng}
      className={`${inter.variable}`}
      data-scroll-behavior='smooth'
    >
      <body className='bg-gaming-bg text-gaming-text font-[Inter,sans-serif] antialiased'>
        <OrganizationJsonLd lng={lng} />
        <MotionObserver />
        {/* Background ambient effects */}
        <div className='pointer-events-none fixed inset-0 z-0'>
          {/* Top-left cyan glow */}
          <div
            className='absolute -top-40 -left-40 h-125 w-125 rounded-full opacity-[0.07]'
            style={{
              background: 'radial-gradient(circle, #00f0ff 0%, transparent 70%)',
            }}
          />
          {/* Bottom-right purple glow */}
          <div
            className='absolute -right-40 -bottom-40 h-150 w-150 rounded-full opacity-[0.05]'
            style={{
              background: 'radial-gradient(circle, #7b2ff7 0%, transparent 70%)',
            }}
          />
          {/* Subtle grid pattern */}
          <div
            className='absolute inset-0 opacity-[0.03]'
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '60px 60px',
            }}
          />
        </div>

        {/* Content */}
        <div className='relative z-10 flex min-h-screen flex-col'>
          <Suspense fallback={<></>}>
            <SkipToContent lng={lng} />
          </Suspense>
          <GamingNavbar lng={lng} />
          <main id='main-content' className='flex-1'>
            <AppProvider lng={lng as Language} season={season}>
              <GamingLoading>{children}</GamingLoading>
            </AppProvider>
          </main>
          <Suspense fallback={<></>}>
            <GamingFooter lng={lng} />
          </Suspense>
        </div>

        <Script
          strategy='afterInteractive'
          src='https://www.googletagmanager.com/gtag/js?id=G-PEH83S3H3K'
        />
        <Script id='google-analytics' strategy='afterInteractive'>
          {`window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-PEH83S3H3K');
          `}
        </Script>
      </body>
    </html>
  );
}
