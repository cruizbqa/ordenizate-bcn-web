'use client';

import { useEffect } from 'react';
import { getClickEvent, trackEvent } from '@/lib/analytics';

export function AnalyticsClickTracker(): null {
    useEffect(() => {
        const handleClick = (event: MouseEvent) => {
            const target = event.target;
            if (!(target instanceof Element)) return;

            const anchor = target.closest('a[href]');
            if (!anchor) return;

            const href = anchor.getAttribute('href');
            if (!href) return;

            const eventName = getClickEvent(href);
            if (eventName) trackEvent(eventName);
        };

        document.addEventListener('click', handleClick, true);
        return () => document.removeEventListener('click', handleClick, true);
    }, []);

    return null;
}
