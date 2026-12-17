export type AnalyticsEvent =
    | 'generate_lead'
    | 'contact_form_error'
    | 'whatsapp_click'
    | 'instagram_click'
    | 'phone_click'
    | 'email_click';

export type ContactFormErrorType = 'validation' | 'rate_limit' | 'server' | 'network';

export const GA_COOKIE_EXPIRES_SECONDS = 33696000;

declare global {
    interface Window {
        gtag?: (...args: unknown[]) => void;
    }
}

export function getMeasurementId(): string | null {
    const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
    return id && /^G-[A-Z0-9]+$/.test(id) ? id : null;
}

export function buildAnalyticsInitScript(gaId: string): string {
    const options = JSON.stringify({
        cookie_expires: GA_COOKIE_EXPIRES_SECONDS,
        cookie_update: false,
    });

    return [
        'window.dataLayer = window.dataLayer || [];',
        'function gtag(){window.dataLayer.push(arguments);}',
        "gtag('js', new Date());",
        `gtag('config', ${JSON.stringify(gaId)}, ${options});`,
    ].join('\n');
}

export function getClickEvent(href: string): AnalyticsEvent | null {
    let url: URL;
    try {
        url = new URL(href, 'https://ordenizate.es');
    } catch {
        return null;
    }

    const host = url.hostname.toLowerCase();

    if (url.protocol === 'whatsapp:' || host === 'wa.me' || host.endsWith('.wa.me')) {
        return 'whatsapp_click';
    }
    if (url.protocol === 'instagram:' || host === 'instagram.com' || host.endsWith('.instagram.com')) {
        return 'instagram_click';
    }
    if (url.protocol === 'tel:') return 'phone_click';
    if (url.protocol === 'mailto:') return 'email_click';

    return null;
}

export function trackEvent(event: AnalyticsEvent, params?: Record<string, string>): void {
    if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;

    if (params === undefined) {
        window.gtag('event', event);
    } else {
        window.gtag('event', event, params);
    }
}
