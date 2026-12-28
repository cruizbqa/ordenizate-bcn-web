import { describe, expect, it } from 'vitest';
import { buildBusinessGraph, buildFaqSchema, buildServiceSchema } from '@/lib/schema';

describe('structured data', () => {
    it('defines a stable business and founder graph', () => {
        const graph = buildBusinessGraph()['@graph'] as Array<Record<string, unknown>>;
        const business = graph.find((node) => node['@type'] === 'ProfessionalService');
        const founder = graph.find((node) => node['@type'] === 'Person');

        expect(business?.['@id']).toBe('https://ordenizate.es/#professional-service');
        expect(business?.url).toBe('https://ordenizate.es/es');
        expect(business?.founder).toEqual({ '@id': founder?.['@id'] });
        expect(founder?.name).toBe('Silvia Martínez');
    });

    it('builds a localized Service linked to the business @id', () => {
        const service = buildServiceSchema({
            name: 'Mudanzas',
            description: 'Descripción',
            href: '/servicios/mudanzas',
            locale: 'ca',
        });

        expect(service['@id']).toBe('https://ordenizate.es/ca/serveis/mudances#service');
        expect(service.provider).toMatchObject({
            '@id': 'https://ordenizate.es/#professional-service',
        });
    });

    it('maps visible FAQ items to Question/Answer nodes', () => {
        const faq = buildFaqSchema([{ question: '¿Pregunta?', answer: 'Respuesta.' }]);

        expect(faq).toMatchObject({
            '@type': 'FAQPage',
            mainEntity: [
                {
                    '@type': 'Question',
                    name: '¿Pregunta?',
                    acceptedAnswer: { '@type': 'Answer', text: 'Respuesta.' },
                },
            ],
        });
    });
});
