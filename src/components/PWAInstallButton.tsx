import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, PlusSquare, Smartphone, X, Compass } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'desktop' | 'mobile-bar' | 'mobile-menu' | 'footer';
  onActionComplete?: () => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'desktop',
  onActionComplete,
}) => {
  const { isInstallable, isInstalled, isIOS, isIOSSafari, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  // On desktop browsers that haven't fired beforeinstallprompt and aren't iOS,
  // still expose an explicit option in the footer so users on Safari macOS/iOS or other browsers can see instructions.
  const canShowFooterFallback = variant === 'footer' && !isInstallable && !isIOS;
  if (!isInstallable && !isIOS && !canShowFooterFallback) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      onActionComplete?.();
      return;
    }
    setShowIOSGuide(true);
  };

  const renderTrigger = () => {
    if (variant === 'mobile-bar') {
      return (
        <button
          type="button"
          onClick={handleClick}
          aria-label="BVM App installieren"
          className="flex items-center gap-1.5 rounded-full border border-brand-navy/15 bg-white/90 px-3 py-1.5 text-xs font-bold text-brand-navy shadow-sm hover:bg-slate-50 transition cursor-pointer"
        >
          {isInstallable ? <Download size={14} aria-hidden="true" /> : <Smartphone size={14} aria-hidden="true" />}
          <span>App</span>
        </button>
      );
    }

    if (variant === 'mobile-menu') {
      return (
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center justify-center gap-2 rounded-full border border-brand-navy/20 bg-slate-50 px-5 py-3 text-sm font-bold text-brand-navy hover:bg-slate-100 transition cursor-pointer"
        >
          {isInstallable ? <Download size={18} aria-hidden="true" /> : <Smartphone size={18} aria-hidden="true" />}
          <span>{isIOS ? 'Als iPhone / iPad App hinzufügen' : 'Als App installieren'}</span>
        </button>
      );
    }

    if (variant === 'footer') {
      return (
        <button
          type="button"
          onClick={handleClick}
          className="hover:text-white transition-colors font-semibold flex items-center gap-1.5 text-left cursor-pointer text-slate-300"
        >
          <Smartphone size={14} className="text-brand-teal shrink-0" aria-hidden="true" />
          <span>{isIOS ? 'iPhone / iPad App installieren' : 'Mobile App (iOS & Android)'}</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={isIOS ? 'Auf iPhone oder iPad installieren' : 'BVM App installieren'}
        className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/90 px-3.5 py-2 text-xs font-bold text-brand-navy shadow-sm hover:border-brand-teal/40 hover:text-brand-teal transition cursor-pointer whitespace-nowrap"
      >
        {isInstallable ? <Download size={15} aria-hidden="true" /> : <Smartphone size={15} aria-hidden="true" />}
        <span>{isIOS ? 'iPhone App' : 'App'}</span>
      </button>
    );
  };

  return (
    <>
      {renderTrigger()}

      {showIOSGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-0 sm:p-4"
            onClick={() => setShowIOSGuide(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-pwa-install-title"
          >
            <div
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl border border-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src="/apple-touch-icon.png"
                    alt="BVM App Symbol"
                    className="w-14 h-14 rounded-2xl shadow-md border border-slate-100 shrink-0"
                  />
                  <div>
                    <h3
                      id="ios-pwa-install-title"
                      className="text-lg font-extrabold text-brand-navy leading-tight"
                    >
                      BVM auf iPhone &amp; iPad
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">
                      Direkt als Apple App auf den Home-Bildschirm legen
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Anleitung schließen"
                  className="p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>

              {!isIOSSafari && isIOS && (
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900">
                  <Compass size={16} className="text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong>Tipp:</strong> Öffnen Sie <strong>bvm-ev.de</strong> direkt in{' '}
                    <strong>Apple Safari</strong>, um die App zum Home-Bildschirm hinzuzufügen.
                  </span>
                </div>
              )}

              <ol className="mt-5 space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-navy text-xs font-bold text-white">
                    1
                  </span>
                  <div className="pt-0.5">
                    Tippen Sie in Safari auf das{' '}
                    <span className="inline-flex items-center gap-1 font-bold text-brand-navy">
                      <Share size={15} className="text-blue-600" aria-hidden="true" />
                      Teilen-Symbol
                    </span>{' '}
                    in der Browserleiste.
                  </div>
                </li>

                <li className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-navy text-xs font-bold text-white">
                    2
                  </span>
                  <div className="pt-0.5">
                    Scrollen Sie im Menü nach unten und wählen Sie{' '}
                    <span className="inline-flex items-center gap-1 font-bold text-brand-navy">
                      <PlusSquare size={15} className="text-brand-teal" aria-hidden="true" />
                      „Zum Home-Bildschirm“
                    </span>
                    .
                  </div>
                </li>

                <li className="flex items-start gap-3 rounded-2xl bg-slate-50 p-3.5 border border-slate-100">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-teal text-xs font-bold text-white">
                    3
                  </span>
                  <div className="pt-0.5">
                    Tippen Sie oben rechts auf <strong>„Hinzufügen“</strong> – die BVM-App erscheint
                    sofort als eigenständige App mit Vollbildmodus und Offline-Unterstützung.
                  </div>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => {
                  setShowIOSGuide(false);
                  onActionComplete?.();
                }}
                className="mt-5 w-full rounded-full bg-brand-navy py-3 text-sm font-bold text-white hover:bg-slate-800 transition cursor-pointer"
              >
                Verstanden
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};