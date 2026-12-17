export type ConsentChoice = 'accepted' | 'rejected';

export interface StoredConsent {
    choice: ConsentChoice;
    decidedAt: number;
}

export const CONSENT_STORAGE_KEY = 'ordenizate_cookie_consent';
export const CONSENT_MAX_AGE_MS = 24 * 30 * 24 * 60 * 60 * 1000;

export function readConsent(): StoredConsent | null {
    if (typeof window === 'undefined') return null;

    try {
        const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
        if (!raw) return null;

        const parsed: unknown = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') return null;

        const { choice, decidedAt } = parsed as { choice?: unknown; decidedAt?: unknown };
        if (choice !== 'accepted' && choice !== 'rejected') return null;
        if (typeof decidedAt !== 'number' || !Number.isFinite(decidedAt)) return null;

        const age = Date.now() - decidedAt;
        if (age < 0 || age > CONSENT_MAX_AGE_MS) return null;

        return { choice, decidedAt };
    } catch {
        return null;
    }
}

export function saveConsent(choice: ConsentChoice): void {
    if (typeof window === 'undefined') return;

    try {
        window.localStorage.setItem(
            CONSENT_STORAGE_KEY,
            JSON.stringify({ choice, decidedAt: Date.now() })
        );
    } catch {
        // Storage may be unavailable in private browsing; the choice still applies in memory.
    }
}

export function clearAnalyticsCookies(): void {
    if (typeof document === 'undefined') return;

    const cookies = document.cookie ? document.cookie.split(';') : [];
    for (const entry of cookies) {
        const name = entry.split('=')[0]?.trim();
        if (!name) continue;
        if (name !== '_ga' && !name.startsWith('_ga_')) continue;

        document.cookie = `${name}=; Max-Age=0; path=/`;

        const hostname = window.location.hostname;
        if (hostname) {
            try {
                document.cookie = `${name}=; Max-Age=0; path=/; domain=${hostname}`;
                document.cookie = `${name}=; Max-Age=0; path=/; domain=.${hostname}`;
            } catch {
                // Ignore invalid cookie domain values in test/localhost environments.
            }
        }
    }
}

export function reloadPage(): void {
    window.location.reload();
}
