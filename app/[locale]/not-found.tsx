import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { localeOrDefault } from "@/lib/i18n";

// The locale must be passed explicitly: request context is not available here.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale: localeOrDefault(locale), namespace: 'notFound' });
  return { title: t('title') };
}

export default function NotFound() {
  const t = useTranslations('notFound');

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] bg-sand-50 py-20">
      <Container className="text-center flex flex-col items-center">
        <h1 className="text-9xl font-bold text-sage-600 font-serif mb-4">404</h1>
        <h2 className="text-3xl font-semibold text-charcoal-900 font-serif mb-6">{t('title')}</h2>
        <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">{t('body')}</p>
        <Button href="/" variant="primary" size="lg">
          {t('back')}
        </Button>
      </Container>
    </div>
  );
}
