import { screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ConsentProvider } from '@/components/consent/ConsentProvider';
import { CookieBanner } from '@/components/consent/CookieBanner';
import { AnalyticsScripts } from '@/components/analytics/AnalyticsScripts';
import { saveConsent } from '@/lib/consent';
import { renderWithIntl } from '@/__tests__/test-utils';

vi.mock('next/script', () => ({
  default: ({ id, src, strategy, dangerouslySetInnerHTML }: {
    id?: string;
    src?: string;
    strategy?: string;
    dangerouslySetInnerHTML?: { __html: string };
  }) => (
    <div
      data-testid={id ?? 'ga-script'}
      data-src={src}
      data-strategy={strategy}
      data-html={dangerouslySetInnerHTML?.__html}
    />
  ),
}));

function renderScripts() {
  return renderWithIntl(
    <ConsentProvider>
      <AnalyticsScripts />
      <CookieBanner />
    </ConsentProvider>
  );
}

describe('AnalyticsScripts', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', 'G-TEST123');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('does not render any Google script before consent', () => {
    renderScripts();
    expect(screen.queryByTestId('ga-init')).not.toBeInTheDocument();
    expect(screen.queryByTestId('ga-script')).not.toBeInTheDocument();
  });

  it('renders gtag with 13-month non-renewing cookies after accepting', async () => {
    renderScripts();
    fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }));

    const init = await screen.findByTestId('ga-init');
    expect(init.getAttribute('data-html')).toContain('G-TEST123');
    expect(init.getAttribute('data-html')).toContain('"cookie_expires":33696000');
    expect(init.getAttribute('data-html')).toContain('"cookie_update":false');
    expect(init).toHaveAttribute('data-strategy', 'afterInteractive');

    const external = screen.getByTestId('ga-script');
    expect(external).toHaveAttribute('data-src', 'https://www.googletagmanager.com/gtag/js?id=G-TEST123');
    expect(external).toHaveAttribute('data-strategy', 'afterInteractive');
  });

  it('renders scripts for a stored accepted choice', async () => {
    saveConsent('accepted');
    renderScripts();
    expect(await screen.findByTestId('ga-init')).toBeInTheDocument();
  });

  it('does not render scripts for a stored rejected choice', () => {
    saveConsent('rejected');
    renderScripts();
    expect(screen.queryByTestId('ga-init')).not.toBeInTheDocument();
  });

  it.each(['', 'not-an-id', 'G-ABC"><script>alert(1)</script>'])('never renders scripts for invalid id %s', (id) => {
    vi.stubEnv('NEXT_PUBLIC_GA_MEASUREMENT_ID', id);
    saveConsent('accepted');
    renderScripts();
    expect(screen.queryByTestId('ga-init')).not.toBeInTheDocument();
    expect(screen.queryByTestId('ga-script')).not.toBeInTheDocument();
  });
});
