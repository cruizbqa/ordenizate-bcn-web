'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
    clearAnalyticsCookies,
    readConsent,
    reloadPage,
    saveConsent,
} from '@/lib/consent';

export type ConsentStatus = 'unknown' | 'accepted' | 'rejected';

export interface ConsentContextValue {
    status: ConsentStatus;
    isBannerOpen: boolean;
    accept: () => void;
    reject: () => void;
    openBanner: () => void;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

export function ConsentProvider({ children }: { children: ReactNode }) {
    const [status, setStatus] = useState<ConsentStatus>('unknown');
    const [isBannerOpen, setIsBannerOpen] = useState(false);

    useEffect(() => {
        const stored = readConsent();
        if (stored) {
            setStatus(stored.choice);
        } else {
            setIsBannerOpen(true);
        }
    }, []);

    const accept = () => {
        saveConsent('accepted');
        setStatus('accepted');
        setIsBannerOpen(false);
    };

    const reject = () => {
        const wasAccepted = status === 'accepted';
        saveConsent('rejected');
        setStatus('rejected');
        setIsBannerOpen(false);

        if (wasAccepted) {
            clearAnalyticsCookies();
            reloadPage();
        }
    };

    const openBanner = () => {
        setIsBannerOpen(true);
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
