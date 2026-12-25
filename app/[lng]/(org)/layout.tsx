import '@/app/globals.css';
import { Inter } from 'next/font/google';
import { Oswald } from 'next/font/google';

const inter = Inter({ variable: '--font-inter', subsets: ['latin'], display: 'swap' });
const oswald = Oswald({ variable: '--font-oswald', subsets: ['latin'], display: 'swap' });

import Script from 'next/script';
import { Suspense } from 'react';
import { PageLoading } from '@/components/layout/PageLoading';
import SkipToContent from '@/components/a11y/SkipToContent';
import AppProvider from '@/utils/contexts/AppProvider';
import { Language, fallbackLng, languages } from '@/i18n/settings';
import { getCurrentSeason } from '@/lib/seasonal/current';
import { getFooterQuery, getHeaderQuery } from '@/lib/payload/queries/navbar';
import MobileNavbar from '@/components/navbar/MobileNavbar';
import { OrganizationJsonLd } from '@/components/seo/JsonLd';
import { GA_MEASUREMENT_ID } from '@/lib/constants';
import Navbar from '@/components/navbar/Navbar';
import FooterContainer from '@/components/footer/Footer';
import { MotionObserver } from '@/components/ui/motion/MotionObserver';

export async function generateStaticParams() {
  return languages.map((lng) => ({ lng }));
}

export default async function RootLayout(props: {
  children: React.ReactNode;
  params: Promise<{ lng: string }>;
}) {
  const params = await props.params;
  const { lng } = params;
  const { children } = props;
  const season = await getCurrentSeason();

  return (
    <html
      lang={lng}
      data-scroll-behavior='smooth'
      data-color-mode='light'
      className={`${inter.variable} ${oswald.variable}`}
    >
      <head>
        <OrganizationJsonLd lng={lng || 'pt'} />
      </head>
      <body>
        <MotionObserver />
        <Suspense fallback={<></>}>
          <SkipToContent lng={lng} />
        </Suspense>
        {/* Wraps the boundary so the first-load fallback can read the season too. */}
        <AppProvider lng={(lng as Language) || fallbackLng} season={season}>
          <Suspense fallback={<FirstLoading />}>
            <LayoutContent lng={lng}>{children}</LayoutContent>
          </Suspense>
        </AppProvider>

        <Script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy='afterInteractive'
        />
        <Script id='google-analytics' strategy='afterInteractive'>
          {`window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());

          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
        </Script>
      </body>
    </html>
  );
}

/** What a visitor sees on opening the site, before the navbar and page arrive. */
const FirstLoading = () => (
  <div className='flex min-h-screen items-center bg-white'>
    <PageLoading />
  </div>
);

async function LayoutContent({ children, lng }: { children: React.ReactNode; lng: string }) {
  const [headerInfo, footerInfo] = await Promise.all([
    getHeaderQuery(lng as Language),
    getFooterQuery(lng as Language),
  ]);

  return (
    <>
      <MobileNavbar headerInfo={headerInfo} />
      <Navbar headerInfo={headerInfo} lng={lng as Language} />
      <main id='main-content' className='bg-body relative min-h-screen'>
        <Suspense fallback={<PageLoading />}>{children}</Suspense>
      </main>
      <FooterContainer footerInfo={footerInfo} lng={lng as Language} />
    </>
  );
}
