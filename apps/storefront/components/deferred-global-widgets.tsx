'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useQuoteCart } from '@/components/quote-cart-provider';

const NortIntroVideo = dynamic(
  () => import('@/components/intro').then((m) => m.NortIntroVideo),
  { ssr: false },
);

const WebVitalsReporter = dynamic(
  () => import('@/components/web-vitals-reporter').then((m) => m.WebVitalsReporter),
  { ssr: false },
);

const QuoteDrawer = dynamic(
  () => import('@/components/quote-drawer').then((m) => m.QuoteDrawer),
  { ssr: false },
);

const PostalCodeModal = dynamic(
  () => import('@/components/postal-code-modal').then((m) => m.PostalCodeModal),
  { ssr: false },
);

const NortChatWithTour = dynamic(
  () => import('@/components/nort-chat-with-tour').then((m) => m.NortChatWithTour),
  { ssr: false },
);

interface DeferredGlobalWidgetsProps {
  whatsapp: string | null;
  phone: string | null;
}

function hasImmediateIntroQuery(): boolean {
  if (typeof window === 'undefined') return false;
  const search = window.location.search || '';
  return search.includes('intro=1') || search.includes('force-intro=1');
}

/**
 * Carrega overlays e widgets globais após a hidratação inicial (ou na primeira
 * interação/abertura do carrinho), reduzindo o JS bloqueante e o TBT da página.
 */
export function DeferredGlobalWidgets({ whatsapp, phone }: DeferredGlobalWidgetsProps) {
  const { drawerOpen } = useQuoteCart();
  const [ready, setReady] = useState<boolean>(() => hasImmediateIntroQuery());

  useEffect(() => {
    if (ready) return;
    if (drawerOpen) {
      setReady(true);
      return;
    }

    let cancelled = false;
    const activate = () => {
      if (!cancelled) setReady(true);
    };

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    for (const evt of events) {
      window.addEventListener(evt, activate, { once: true, passive: true });
    }

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(activate, { timeout: 4000 });
    } else {
      timerId = setTimeout(activate, 4000);
    }

    return () => {
      cancelled = true;
      for (const evt of events) {
        window.removeEventListener(evt, activate);
      }
      if (idleId !== undefined && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) {
        clearTimeout(timerId);
      }
    };
  }, [ready, drawerOpen]);

  if (!ready) return null;

  return (
    <>
      <NortIntroVideo />
      <WebVitalsReporter />
      <QuoteDrawer />
      <PostalCodeModal />
      <NortChatWithTour whatsapp={whatsapp} phone={phone} />
    </>
  );
}
