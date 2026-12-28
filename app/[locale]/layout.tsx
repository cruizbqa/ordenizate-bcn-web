import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import "../globals.css";
import { cn } from "@/lib/utils";
import { htmlLang, ogLocale, localeOrDefault } from "@/lib/i18n";
import { localizedUrl, OG_IMAGE, SITE_URL } from "@/lib/metadata";
import { getContent } from "@/content";
import { routing } from "@/i18n/routing";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ConsentProvider } from "@/components/consent/ConsentProvider";
import { CookieBanner } from "@/components/consent/CookieBanner";
import { AnalyticsScripts } from "@/components/analytics/AnalyticsScripts";
import { AnalyticsClickTracker } from "@/components/analytics/AnalyticsClickTracker";
import { getMeasurementId } from "@/lib/analytics";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildBusinessGraph } from "@/lib/schema";

const mosk = localFont({
  src: [
    { path: '../fonts/Mosk Thin 100.ttf', weight: '100', style: 'normal' },
    { path: '../fonts/Mosk Extra-Light 200.ttf', weight: '200', style: 'normal' },
    { path: '../fonts/Mosk Light 300.ttf', weight: '300', style: 'normal' },
    { path: '../fonts/Mosk Normal 400.ttf', weight: '400', style: 'normal' },
    { path: '../fonts/Mosk Medium 500.ttf', weight: '500', style: 'normal' },
    { path: '../fonts/Mosk Semi-Bold 600.ttf', weight: '600', style: 'normal' },
    { path: '../fonts/Mosk Bold 700.ttf', weight: '700', style: 'normal' },
    { path: '../fonts/Mosk Extra-Bold 800.ttf', weight: '800', style: 'normal' },
    { path: '../fonts/Mosk Ultra-Bold 900.ttf', weight: '900', style: 'normal' },
  ],
  variable: '--font-mosk',
  display: 'swap',
});

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const home = getContent(locale).home;

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      template: '%s | Ordenízate Bcn',
      default: home.meta.title,
    },
    description: home.meta.description,
    openGraph: {
      title: home.meta.ogTitle,
      description: home.meta.ogDescription,
      url: localizedUrl('/', locale),
      siteName: 'Ordenízate',
      locale: ogLocale[localeOrDefault(locale)],
      type: 'website',
      images: [OG_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: home.meta.twitterTitle,
      description: home.meta.ogDescription,
      images: [OG_IMAGE.url],
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <html lang={htmlLang[locale]} className="scroll-smooth">
      <body
        suppressHydrationWarning
        className={cn(
          mosk.variable,
          "antialiased min-h-screen flex flex-col bg-sand-50"
        )}
      >
        <JsonLd data={buildBusinessGraph()} />
        <NextIntlClientProvider>
          <ConsentProvider>
            <Navbar />
            <main className="flex-grow">
              {children}
            </main>
            <Footer />
            <CookieBanner />
            <AnalyticsScripts gaId={getMeasurementId()} />
            <AnalyticsClickTracker />
          </ConsentProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
