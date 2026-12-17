import { describe, it, expect, afterEach, vi } from 'vitest';
import {
  GA_COOKIE_EXPIRES_SECONDS,
  getMeasurementId,
  buildAnalyticsInitScript,
  getClickEvent,
  trackEvent,
} from '@/lib/analytics';

describe('analytics helpers', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    delete window.gtag;
  });

  it('accepts only valid G- measurement IDs', () => {
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', 'G-ABC123');
    expect(getMeasurementId()).toBe('G-ABC123');

    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', '');
    expect(getMeasurementId()).toBeNull();

    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', 'not-an-id');
    expect(getMeasurementId()).toBeNull();

    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', 'G-ABC"><script>alert(1)</script>');
    expect(getMeasurementId()).toBeNull();
  });

  it('builds gtag bootstrap with 13-month non-renewing cookies', () => {
    const html = buildAnalyticsInitScript('G-ABC123');
    expect(GA_COOKIE_EXPIRES_SECONDS).toBe(33696000);
    expect(html).toContain('gtag(\'config\', "G-ABC123"');
    expect(html).toContain('"cookie_expires":33696000');
    expect(html).toContain('"cookie_update":false');
  });

  it.each([
    ['whatsapp://send?phone=34636757684', 'whatsapp_click'],
    ['https://wa.me/34636757684', 'whatsapp_click'],
    ['https://instagram.com/ordenizatebcn/', 'instagram_click'],
    ['https://www.instagram.com/ordenizatebcn/', 'instagram_click'],
    ['tel:+34636757684', 'phone_click'],
    ['mailto:info@ordenizate.es', 'email_click'],
  ] as const)('classifies %s as %s', (href, expected) => {
    expect(getClickEvent(href)).toBe(expected);
  });

  it('ignores unrelated and internal links', () => {
    expect(getClickEvent('/servicios')).toBeNull();
    expect(getClickEvent('https://ordenizate.es/contacto')).toBeNull();
    expect(getClickEvent('javascript:void(0)')).toBeNull();
  });

  it('trackEvent is a no-op without gtag and sends only event and params with it', () => {
    expect(() => trackEvent('generate_lead')).not.toThrow();

    const gtag = vi.fn();
    window.gtag = gtag;

    trackEvent('contact_form_error', { error_type: 'network' });
    expect(gtag).toHaveBeenCalledWith('event', 'contact_form_error', { error_type: 'network' });

    trackEvent('generate_lead');
    expect(gtag).toHaveBeenCalledWith('event', 'generate_lead');
  });
});
