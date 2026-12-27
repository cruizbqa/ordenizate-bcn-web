'use client';

import Script from 'next/script';
import { useConsent } from '@/components/consent/ConsentProvider';
import { buildAnalyticsInitScript } from '@/lib/analytics';

export function AnalyticsScripts({ gaId }: { gaId: string | null }) {
    const { status } = useConsent();

    if (status !== 'accepted' || !gaId) return null;

    return (
        <>
            <Script
                id="ga-init"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{ __html: buildAnalyticsInitScript(gaId) }}
            />
            <Script
                id="ga-script"
                strategy="afterInteractive"
                src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            />
        </>
    );
}
