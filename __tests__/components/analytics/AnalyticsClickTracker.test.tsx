import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { AnalyticsClickTracker } from '@/components/analytics/AnalyticsClickTracker';

function renderLink(href: string) {
  return render(
    <>
      <AnalyticsClickTracker />
      <a href={href} onClick={(event) => event.preventDefault()}><span>click</span></a>
    </>
  );
}

describe('AnalyticsClickTracker', () => {
  afterEach(() => {
    delete window.gtag;
  });

  it.each([
    ['whatsapp://send?phone=34636757684', 'whatsapp_click'],
    ['https://wa.me/34636757684', 'whatsapp_click'],
    ['https://instagram.com/ordenizatebcn/', 'instagram_click'],
    ['tel:+34636757684', 'phone_click'],
    ['mailto:info@ordenizate.es', 'email_click'],
  ] as const)('tracks a click on %s as %s once', (href, eventName) => {
    const gtag = vi.fn();
    window.gtag = gtag;
    renderLink(href);

    fireEvent.click(screen.getByText('click'));

    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', eventName);
  });

  it('ignores unrelated links and non-link clicks', () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    render(
      <>
        <AnalyticsClickTracker />
        <a href="https://ordenizate.es/servicios" onClick={(event) => event.preventDefault()}>Servicios</a>
        <button type="button">Botón</button>
      </>
    );

    fireEvent.click(screen.getByText('Servicios'));
    fireEvent.click(screen.getByText('Botón'));

    expect(gtag).not.toHaveBeenCalled();
  });

  it('does not throw when gtag is not loaded', () => {
    renderLink('tel:+34636757684');
    expect(() => fireEvent.click(screen.getByText('click'))).not.toThrow();
  });
});
