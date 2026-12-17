import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildMetadata } from '@/lib/metadata';

describe('shared metadata', () => {
    it.each([
        ['es', '/es/servicios'],
        ['ca', '/ca/serveis'],
    ])('uses the logo as Open Graph and Twitter image for %s pages', (locale, expectedUrl) => {
        const metadata = buildMetadata(
            { title: 'Servicios', description: 'Descripción', canonical: '/servicios' },
            locale
        );

        expect(metadata.openGraph?.url).toContain(expectedUrl);
        expect(metadata.openGraph?.images).toEqual([
            { url: '/images/og-logo.jpg', width: 1200, height: 630, alt: 'Ordenízate' },
        ]);
        expect(metadata.twitter?.images).toEqual(['/images/og-logo.jpg']);
    });

    it('ships a 1200x630 JPEG logo for social previews', () => {
        const buffer = readFileSync('public/images/og-logo.jpg');
        expect(jpegSize(buffer)).toEqual({ width: 1200, height: 630 });
    });
});

function jpegSize(buffer: Buffer): { width: number; height: number } {
    let offset = 2;

    while (offset < buffer.length) {
        if (buffer[offset] !== 0xff) throw new Error('Invalid JPEG');
        const marker = buffer[offset + 1];
        const length = buffer.readUInt16BE(offset + 2);

        if (marker >= 0xc0 && marker <= 0xc3) {
            return {
                height: buffer.readUInt16BE(offset + 5),
                width: buffer.readUInt16BE(offset + 7),
            };
        }

        offset += 2 + length;
    }

    throw new Error('JPEG has no SOF marker');
}
