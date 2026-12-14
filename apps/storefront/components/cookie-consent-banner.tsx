'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Cookie, SlidersHorizontal, X } from 'lucide-react';

export const COOKIE_CONSENT_STORAGE_KEY = 'cn.cookie_consent.v1';

export type CookieConsentPreferences = {
  essential: true;
  analytics: boolean;
  preferences: boolean;
  updatedAt: string;
};

function hasActiveSessionHint(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage.getItem('cn.auth_user.v1')) return true;
    return typeof document !== 'undefined' && /(?:^|; )cn_user=/.test(document.cookie);
  } catch {
    return false;
  }
}

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [preferences, setPreferences] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      } else {
        const parsed = JSON.parse(saved) as Partial<CookieConsentPreferences>;
        setAnalytics(Boolean(parsed.analytics));
        setPreferences(Boolean(parsed.preferences));
      }
    } catch {
      setVisible(true);
    }
  }, []);

  async function persistConsent(nextAnalytics: boolean, nextPreferences: boolean) {
    const payload: CookieConsentPreferences = {
      essential: true,
      analytics: nextAnalytics,
      preferences: nextPreferences,
      updatedAt: new Date().toISOString(),
    };

    setSaving(true);
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignora erro de storage
    }

    if (hasActiveSessionHint()) {
      try {
        await fetch('/api/v1/account/consent', {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            analytics: nextAnalytics,
            preferences: nextPreferences,
          }),
        });
      } catch {
        // Falha silenciosa ao sincronizar consentimento opcional
      }
    }

    setAnalytics(nextAnalytics);
    setPreferences(nextPreferences);
    setSaving(false);
    setVisible(false);
    setShowCustomize(false);
  }

  if (!visible) {
    return (
      <div className="bg-[#111216] py-2 text-center text-[11px] text-white/60 border-t border-white/5">
        <button
          className="hover:text-white underline underline-offset-4 cursor-pointer"
          onClick={() => {
            setVisible(true);
            setShowCustomize(true);
          }}
          type="button"
        >
          Gerenciar preferências de cookies
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Preferências de cookies e privacidade"
      className="fixed bottom-3 left-3 right-3 sm:left-6 sm:right-auto sm:max-w-md z-40 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 text-slate-800 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Cookie className="size-5 text-[#004CB1] shrink-0" />
          <strong className="text-sm font-extrabold text-slate-900">Cookies &amp; Privacidade (LGPD)</strong>
        </div>
        <button
          aria-label="Fechar aviso de cookies"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          onClick={() => setVisible(false)}
          type="button"
        >
          <X className="size-4" />
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        Utilizamos cookies essenciais para o funcionamento do site e, com sua permissão, cookies de preferências e análise. Saiba mais em{' '}
        <Link className="font-bold text-[#004CB1] underline" href="/privacidade">
          Política de Privacidade
        </Link>
        .
      </p>

      {showCustomize && (
        <div className="mt-3 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
          <label className="flex items-center justify-between gap-2 text-slate-700 font-semibold">
            <span>Essenciais (sempre ativos)</span>
            <input checked disabled type="checkbox" />
          </label>
          <label className="flex items-center justify-between gap-2 text-slate-700 cursor-pointer">
            <span>Preferências de navegação</span>
            <input
              checked={preferences}
              onChange={(e) => setPreferences(e.target.checked)}
              type="checkbox"
            />
          </label>
          <label className="flex items-center justify-between gap-2 text-slate-700 cursor-pointer">
            <span>Análise e desempenho (Analytics)</span>
            <input
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              type="checkbox"
            />
          </label>
        </div>
      )}

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button
          className="flex-1 rounded-xl bg-[#004CB1] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#003882] transition cursor-pointer disabled:opacity-60"
          disabled={saving}
          onClick={() => void persistConsent(true, true)}
          type="button"
        >
          Aceitar todos
        </button>
        <button
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer disabled:opacity-60"
          disabled={saving}
          onClick={() => void persistConsent(false, false)}
          type="button"
        >
          Somente essenciais
        </button>
        {showCustomize ? (
          <button
            className="w-full rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 transition cursor-pointer disabled:opacity-60"
            disabled={saving}
            onClick={() => void persistConsent(analytics, preferences)}
            type="button"
          >
            Salvar preferências
          </button>
        ) : (
          <button
            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            onClick={() => setShowCustomize(true)}
            type="button"
          >
            <SlidersHorizontal className="size-3.5" />
            <span>Personalizar</span>
          </button>
        )}
      </div>
    </aside>
  );
}
