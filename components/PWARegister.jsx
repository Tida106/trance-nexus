'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from '@/lib/useTranslation';

// Registers the service worker on mount and renders an unobtrusive
// "Install app" prompt when the browser fires beforeinstallprompt.
//
// Implementation notes:
// - The SW path includes BASE_PATH so it works under both / and /trance-nexus.
// - The install prompt is not auto-shown (Chrome/Edge dispatch it once and
//   then suppress for ~90 days). We capture the deferred event and show our
//   own button so the user can install on demand. Dismissing the button
//   stores a flag in localStorage so it does not reappear for 30 days.
// - In standalone mode (already installed) we render nothing.

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';
const DISMISS_KEY = 'tn_install_dismiss_until';

export default function PWARegister() {
  const { language } = useTranslation();
  const isJA = language === 'ja';

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showButton, setShowButton] = useState(false);
  const [installed, setInstalled] = useState(false);
  // Cookie banner still open -> sit above it so they don't overlap.
  const [cookieOpen, setCookieOpen] = useState(false);
  useEffect(() => {
    try { setCookieOpen(!localStorage.getItem('tn-cookie-consent')); } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('serviceWorker' in navigator)) return;

    // Register on load to avoid contending with first-paint.
    const onLoad = () => {
      const swUrl = `${BASE_PATH}/sw.js`;
      navigator.serviceWorker.register(swUrl, { scope: `${BASE_PATH}/` }).catch((err) => {
        // SW failure is non-fatal — site works without it. Log so we notice
        // in the dev console without blowing up the page for users.
        console.warn('[pwa] service worker registration failed', err);
      });
    };
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    return () => window.removeEventListener('load', onLoad);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Already in standalone (added to home screen) → nothing to prompt.
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (standalone) {
      setInstalled(true);
      return;
    }

    // Honour user's prior dismissal.
    const until = Number(localStorage.getItem(DISMISS_KEY) || '0');
    if (until && Date.now() < until) return;

    function onBeforeInstallPrompt(e) {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowButton(true);
    }
    function onAppInstalled() {
      setShowButton(false);
      setInstalled(true);
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  async function handleInstall() {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } catch {
      /* user dismissed — fall through */
    }
    setDeferredPrompt(null);
    setShowButton(false);
  }

  function handleDismiss() {
    // Hide for 30 days.
    const thirtyDays = 30 * 24 * 60 * 60 * 1000;
    localStorage.setItem(DISMISS_KEY, String(Date.now() + thirtyDays));
    setShowButton(false);
  }

  if (installed || !showButton) return null;

  return (
    <div
      role="dialog"
      aria-label={isJA ? 'アプリとしてインストール' : 'Install as app'}
      className={`fixed ${cookieOpen ? 'bottom-28' : 'bottom-4'} right-4 z-50 w-[15rem] max-w-[calc(100vw-2rem)] rounded-xl border border-white/70 py-2 pl-3 pr-2 flex items-center gap-2.5 backdrop-blur-xl shadow-[0_6px_24px_rgba(30,60,140,0.30),0_0_16px_rgba(91,168,255,0.40)] bg-[linear-gradient(135deg,rgba(255,255,255,0.92),rgba(226,234,248,0.88))]`}
    >
      <div className="flex-1 min-w-0">
        <div className="font-bebas text-sm tracking-widest text-[#1E2A4A] leading-tight">
          {isJA ? 'アプリを追加' : 'INSTALL APP'}
        </div>
        <p className="text-[11px] text-[#2B3A66] leading-tight mt-0.5">
          {isJA ? 'オフライン閲覧＆高速起動' : 'Read offline & launch faster.'}
        </p>
      </div>
      <button
        type="button"
        onClick={handleInstall}
        className="font-bebas text-sm tracking-widest px-3 py-1 rounded-lg border border-white/60 bg-gradient-to-r from-[#2B7EE0] to-[#5BA8FF] text-white shadow-[0_0_12px_rgba(91,168,255,0.6)] hover:brightness-110 transition-all"
      >
        {isJA ? '追加' : 'INSTALL'}
      </button>
      <button
        type="button"
        onClick={handleDismiss}
        className="w-6 h-6 flex items-center justify-center rounded-full text-[#2B3A66] hover:bg-[#2B7EE0]/10 transition-all text-base leading-none"
        aria-label={isJA ? '閉じる' : 'Dismiss'}
      >
        ×
      </button>
    </div>
  );
}
