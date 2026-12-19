import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement | string,
        options: {
          sitekey: string;
          action?: string;
          size?: 'invisible' | 'normal' | 'compact';
          theme?: 'auto' | 'light' | 'dark';
          callback?: (token: string) => void;
          'error-callback'?: (errorCode?: string) => void;
          'expired-callback'?: () => void;
          'timeout-callback'?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
      getResponse: (widgetId?: string) => string | undefined;
      ready: (fn: () => void) => void;
    };
    onloadTurnstileCallback?: () => void;
  }
}

export interface TurnstileWidgetProps {
  id?: string;
  siteKey: string;
  action?: string;
  size?: 'invisible' | 'normal' | 'compact';
  theme?: 'auto' | 'light' | 'dark';
  onSuccess?: (token: string) => void;
  onExpire?: () => void;
  onError?: (errorCode?: string) => void;
}

let scriptLoadPromise: Promise<void> | null = null;

function loadTurnstileScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();

  if (window.turnstile) {
    return Promise.resolve();
  }

  if (scriptLoadPromise) {
    return scriptLoadPromise;
  }

  scriptLoadPromise = new Promise((resolve) => {
    if (window.turnstile) {
      resolve();
      return;
    }

    const callbackName = 'onloadTurnstileCallback';
    window.onloadTurnstileCallback = () => {
      resolve();
    };

    const existingScript = document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]');
    if (existingScript) {
      if (window.turnstile) {
        resolve();
      } else {
        const timeoutId = setTimeout(resolve, 4000);
        existingScript.addEventListener('load', () => {
          clearTimeout(timeoutId);
          setTimeout(resolve, 50);
        });
        existingScript.addEventListener('error', () => {
          clearTimeout(timeoutId);
          console.warn('[TurnstileWidget] Existing script failed to load.');
          resolve();
        });
      }
      return;
    }

    try {
      const script = document.createElement('script');
      script.src = `https://challenges.cloudflare.com/turnstile/v0/api.js?onload=${callbackName}&render=explicit`;
      script.async = true;
      script.defer = true;
      script.crossOrigin = 'anonymous';
      const timeoutId = setTimeout(resolve, 5000);
      script.onload = () => {
        clearTimeout(timeoutId);
        setTimeout(resolve, 50);
      };
      script.onerror = (e) => {
        clearTimeout(timeoutId);
        console.warn('[TurnstileWidget] Script failed to load from CDN:', e);
        resolve();
      };
      document.head.appendChild(script);
    } catch (e) {
      console.warn('[TurnstileWidget] Exception creating script tag:', e);
      resolve();
    }
  });

  return scriptLoadPromise;
}

export default function TurnstileWidget({
  id,
  siteKey,
  action,
  size = 'invisible',
  theme = 'auto',
  onSuccess,
  onExpire,
  onError
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onSuccessRef = useRef(onSuccess);
  const onExpireRef = useRef(onExpire);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
    onExpireRef.current = onExpire;
    onErrorRef.current = onError;
  }, [onSuccess, onExpire, onError]);

  useEffect(() => {
    let isMounted = true;

    loadTurnstileScript()
      .then(() => {
        if (!isMounted || !containerRef.current) return;

        const renderWidget = () => {
          if (!isMounted || !containerRef.current || !window.turnstile) return;

          // Clean up any previous widget in this container
          if (widgetIdRef.current) {
            try {
              window.turnstile.remove(widgetIdRef.current);
            } catch {
              // ignore cleanup errors
            }
            widgetIdRef.current = null;
          }

          try {
            const widgetId = window.turnstile.render(containerRef.current, {
              sitekey: siteKey,
              action,
              size,
              theme,
              callback: (token: string) => {
                if (isMounted) {
                  onSuccessRef.current?.(token);
                }
              },
              'expired-callback': () => {
                if (isMounted) {
                  onExpireRef.current?.();
                }
              },
              'error-callback': (errorCode?: string) => {
                if (isMounted) {
                  console.info(`[Turnstile] Challenge notice (${errorCode || 'unknown'}).`);
                  onErrorRef.current?.(errorCode);
                }
              }
            });
            widgetIdRef.current = widgetId;
          } catch (renderError) {
            console.warn('[TurnstileWidget] Render exception caught:', renderError);
            onErrorRef.current?.(String(renderError));
          }
        };

        if (window.turnstile?.ready) {
          window.turnstile.ready(renderWidget);
        } else if (window.turnstile) {
          renderWidget();
        } else {
          // If turnstile object is still not available, notify onError gracefully
          onErrorRef.current?.('turnstile_unavailable');
        }
      })
      .catch((err) => {
        console.warn('[TurnstileWidget] Script load error:', err);
        onErrorRef.current?.(String(err));
      });

    return () => {
      isMounted = false;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore cleanup errors
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, action, size, theme]);

  return <div id={id} ref={containerRef} className="turnstile-container" />;
}