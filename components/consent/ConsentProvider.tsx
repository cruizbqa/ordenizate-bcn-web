'use client';

import {
    createContext,
    useContext,
    useState,
    useSyncExternalStore,
    type ReactNode,
} from 'react';
import {
    clearAnalyticsCookies,
    readConsent,
    reloadPage,
    saveConsent,
    type ConsentChoice,
} from '@/lib/consent';

export type ConsentStatus = 'unknown' | 'accepted' | 'rejected';

export interface ConsentContextValue {
    status: ConsentStatus;
    isBannerOpen: boolean;
    accept: () => void;
    reject: () => void;
    openBanner: () => void;
}

type ConsentSnapshot = ConsentChoice | null | 'server';

const ConsentContext = createContext<ConsentContextValue | null>(null);

function subscribeConsent(onStoreChange: () => void) {
    window.addEventListener('storage', onStoreChange);
    return () => window.removeEventListener('storage', onStoreChange);
}

function getConsentSnapshot(): ConsentSnapshot {
    return readConsent()?.choice ?? null;
}

function getServerConsentSnapshot(): ConsentSnapshot {
    return 'server';
}

export function ConsentProvider({ children }: { children: ReactNode }) {
    const stored = useSyncExternalStore(
        subscribeConsent,
        getConsentSnapshot,
        getServerConsentSnapshot
    );
    const [choice, setChoice] = useState<ConsentChoice | null>(null);
    const [bannerRequested, setBannerRequested] = useState(false);

    const isHydrating = stored === 'server';
    const status: ConsentStatus = choice ?? (isHydrating || stored === null ? 'unknown' : stored);
    const isBannerOpen = !isHydrating && (bannerRequested || status === 'unknown');

    const accept = () => {
        saveConsent('accepted');
        setChoice('accepted');
        setBannerRequested(false);
    };

    const reject = () => {
        const wasAccepted = status === 'accepted';
        saveConsent('rejected');
        setChoice('rejected');
        setBannerRequested(false);

        if (wasAccepted) {
            clearAnalyticsCookies();
            reloadPage();
        }
    };

    const openBanner = () => {
        setBannerRequested(true);
    };

    return (
        <ConsentContext.Provider value={{ status, isBannerOpen, accept, reject, openBanner }}>
            {children}
        </ConsentContext.Provider>
    );
}

export function useConsent(): ConsentContextValue {
    const context = useContext(ConsentContext);
    if (!context) {
        throw new Error('useConsent must be used within ConsentProvider');
    }
    return context;
}
