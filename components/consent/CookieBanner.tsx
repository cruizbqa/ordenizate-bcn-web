'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useConsent } from '@/components/consent/ConsentProvider';

const ACTION_BUTTON_CLASS =
    'rounded-full bg-sage-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-700 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-offset-2';

export function CookieBanner() {
    const { isBannerOpen, accept, reject } = useConsent();
    const t = useTranslations('cookies');

    if (!isBannerOpen) return null;

    return (
        <div
            role="region"
            aria-labelledby="cookie-banner-title"
            className="fixed inset-x-0 bottom-0 z-[60] border-t border-sand-200 bg-white shadow-2xl"
        >
            <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-5 sm:px-6 md:flex-row md:items-center md:justify-between">
                <div className="max-w-3xl space-y-1">
                    <h2 id="cookie-banner-title" className="font-serif text-lg font-bold text-charcoal-900">
                        {t('title')}
                    </h2>
                    <p className="text-sm leading-relaxed text-gray-600">
                        {t.rich('description', {
                            link: (chunks) => (
                                <Link
                                    href="/politica-privacidad"
                                    locale="es"
                                    className="font-semibold text-sage-700 underline underline-offset-2 hover:text-sage-800"
                                >
                                    {chunks}
                                </Link>
                            ),
                        })}
                    </p>
                </div>
                <div className="flex shrink-0 gap-3">
                    <button type="button" onClick={reject} className={ACTION_BUTTON_CLASS}>
                        {t('reject')}
                    </button>
                    <button type="button" onClick={accept} className={ACTION_BUTTON_CLASS}>
                        {t('accept')}
                    </button>
                </div>
            </div>
        </div>
    );
}
