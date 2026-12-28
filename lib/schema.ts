import { SITE_CONFIG } from '@/lib/constants';
import { localizedUrl, SITE_URL } from '@/lib/metadata';
import type { FaqItem, RouteHref } from '@/content/types';
import type { Locale } from '@/lib/i18n';

export const BUSINESS_ID = `${SITE_URL}/#professional-service`;
export const FOUNDER_ID = `${SITE_URL}/#silvia-martinez`;

export function buildBusinessGraph(): Record<string, unknown> {
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'ProfessionalService',
                '@id': BUSINESS_ID,
                name: 'Ordenízate',
                url: `${SITE_URL}/es`,
                logo: `${SITE_URL}/images/logo.png`,
                image: `${SITE_URL}/images/hero-home-2.jpg`,
                description: 'Servicio de organización profesional del hogar en Barcelona y online en toda España.',
                telephone: SITE_CONFIG.contact.phone,
                email: SITE_CONFIG.contact.email,
                priceRange: '$$',
                address: {
                    '@type': 'PostalAddress',
                    addressLocality: 'Barcelona',
                    addressRegion: 'Barcelona',
                    addressCountry: 'ES',
                },
                areaServed: [
                    { '@type': 'City', name: 'Barcelona' },
                    { '@type': 'Country', name: 'España' },
                ],
                founder: { '@id': FOUNDER_ID },
                sameAs: [SITE_CONFIG.contact.instagram.webUrl],
            },
            {
                '@type': 'Person',
                '@id': FOUNDER_ID,
                name: 'Silvia Martínez',
                jobTitle: 'Organizadora profesional del hogar',
                image: `${SITE_URL}/images/about-profile.jpeg`,
                url: `${SITE_URL}/es/sobre-mi`,
                worksFor: { '@id': BUSINESS_ID },
                // Único perfil verificado hoy; añade aquí prensa/redes personales reales cuando existan.
                sameAs: [SITE_CONFIG.contact.instagram.webUrl],
            },
        ],
    };
}

export function buildServiceSchema(input: {
    name: string;
    description: string;
    href: RouteHref;
    locale: Locale;
}): Record<string, unknown> {
    const url = localizedUrl(input.href, input.locale);
    return {
        '@context': 'https://schema.org',
        '@type': 'Service',
        '@id': `${url}#service`,
        name: input.name,
        serviceType: input.name,
        description: input.description,
        url,
        provider: {
            '@type': 'ProfessionalService',
            '@id': BUSINESS_ID,
            name: 'Ordenízate',
            url: `${SITE_URL}/es`,
        },
    };
}

export function buildFaqSchema(items: FaqItem[]): Record<string, unknown> {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
            },
        })),
    };
}
