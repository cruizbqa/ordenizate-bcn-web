import type { FaqItem } from '@/content/types';
import { Container } from './Container';
import { Section } from './Section';

type FaqSectionProps = {
    heading: string;
    items: FaqItem[];
};

export function FaqSection({ heading, items }: FaqSectionProps) {
    return (
        <Section>
            <Container className="max-w-3xl">
                <h2 className="text-3xl font-bold tracking-tight text-charcoal-900 sm:text-4xl font-serif text-center mb-10">
                    {heading}
                </h2>
                <div className="space-y-4">
                    {items.map((item) => (
                        <details key={item.question} className="rounded-2xl border border-sand-200 bg-white p-6">
                            <summary className="cursor-pointer font-semibold text-charcoal-900">
                                {item.question}
                            </summary>
                            <p className="mt-3 leading-relaxed text-gray-600">{item.answer}</p>
                        </details>
                    ))}
                </div>
            </Container>
        </Section>
    );
}
