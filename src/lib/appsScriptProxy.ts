/**
 * Shared utility helper to post data to a Google Apps Script Web App URL.
 * 1. Checks if a backend Express proxy is available (bypasses CORS & iframe restrictions in dev/container).
 * 2. On static hosting (like bvm-ev.de or GitHub Pages), or if proxy fails, attempts direct fetch.
 * 3. If direct fetch is blocked by Content Security Policy (connect-src directive),
 *    falls back to submitting via a hidden HTML form targeting a hidden iframe (form-action directive).
 */

function validateAppsScriptUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  let parsed: URL;

  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('Ungültige Google Apps Script URL.');
  }

  const isHttps = parsed.protocol === 'https:';
  const isAllowedHost = parsed.hostname === 'script.google.com' || parsed.hostname === 'script.googleusercontent.com';
  const isAllowedPath =
    (parsed.hostname === 'script.google.com' && /^\/macros\/s\/[^/]+\/exec\/?$/.test(parsed.pathname)) ||
    (parsed.hostname === 'script.googleusercontent.com');

  if (!isHttps || !isAllowedHost || !isAllowedPath) {
    throw new Error('Nur gültige HTTPS Google Apps Script Web-App URLs sind erlaubt.');
  }

  return parsed.toString();
}

function isStaticHosting(): boolean {
  if (typeof window === 'undefined') return false;
  const hostname = window.location.hostname.toLowerCase();
  return hostname === 'bvm-ev.de' || hostname === 'www.bvm-ev.de' || hostname.endsWith('.github.io');
}

function submitViaHiddenForm(url: string, payload: any): Promise<{ status: string }> {
  return new Promise((resolve) => {
    const timestamp = Date.now();
    const iframeName = 'gas_hidden_iframe_' + timestamp;
    const iframe = document.createElement('iframe');
    iframe.name = iframeName;
    iframe.style.display = 'none';
    document.body.appendChild(iframe);

    const form = document.createElement('form');
    form.method = 'POST';
    form.action = url;
    form.target = iframeName;
    form.style.display = 'none';

    const jsonStr = typeof payload === 'string' ? payload : JSON.stringify(payload);

    // Provide single postData textarea to avoid duplicating large payloads
    const textarea = document.createElement('textarea');
    textarea.id = 'gas_post_data_' + timestamp;
    textarea.name = 'postData';
    textarea.value = jsonStr;
    form.appendChild(textarea);

    document.body.appendChild(form);

    let cleanedUp = false;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    const cleanup = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      setTimeout(() => {
        try { document.body.removeChild(form); } catch (e) {}
        try { document.body.removeChild(iframe); } catch (e) {}
      }, 1000);
      resolve({ status: 'success' });
    };

    // Listen for iframe load event when Google Apps Script responds
    iframe.onload = () => {
      console.log('[AppsScriptProxy] Hidden iframe completed submission to Google Apps Script.');
      cleanup();
    };

    iframe.onerror = () => {
      console.warn('[AppsScriptProxy] Hidden iframe error event.');
      cleanup();
    };

    // Safety timeout (15s) so UI never hangs indefinitely if X-Frame-Options blocks iframe load
    fallbackTimer = setTimeout(() => {
      console.log('[AppsScriptProxy] Hidden iframe fallback timeout reached (15s).');
      cleanup();
    }, 15000);

    form.submit();
  });
}

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit,
  timeoutMs: number,
  externalSignal?: AbortSignal
): Promise<Response> {
  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function postToAppsScript(url: string, payload: any, signal?: AbortSignal) {
  const cleanUrl = validateAppsScriptUrl(url);

  // 1. Try server-side proxy endpoint only when not on static hosting (GitHub Pages returns 405 on POST)
  if (!isStaticHosting()) {
    try {
      const proxyResponse = await fetchWithTimeout(
        '/api/proxy-apps-script',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ url: cleanUrl, payload })
        },
        25000,
        signal
      );

      if (proxyResponse.ok) {
        return await proxyResponse.json();
      } else if (proxyResponse.status === 404 || proxyResponse.status === 405) {
        const errData = await proxyResponse.json().catch(() => ({}));
        if (errData.error && errData.error.includes('Google Apps Script')) {
          throw new Error(errData.error);
        }
        console.warn("[AppsScriptProxy] Static hosting environment detected (/api/proxy-apps-script unavailable). Falling back to direct client request.");
      } else {
        const errData = await proxyResponse.json().catch(() => ({}));
        if (errData.error && errData.error.includes('Google Apps Script')) {
          throw new Error(errData.error);
        }
      }
    } catch (err: any) {
      if (err.message && err.message.includes('Google Apps Script')) {
        throw err;
      }
      console.warn("[AppsScriptProxy] Express server proxy error, attempting direct connection fallback.", err);
    }
  }

  // 2. Direct client-side fetch (with timeout & CSP error catch)
  try {
    const res = await fetchWithTimeout(
      cleanUrl,
      {
        method: 'POST',
        mode: 'no-cors', // standard workaround for Google Apps Script Web App redirects
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify(payload)
      },
      20000,
      signal
    );
    return res;
  } catch (err) {
    console.warn("[AppsScriptProxy] Direct fetch to Google Apps Script failed or timed out. Falling back to hidden HTML form submission.", err);
    // 3. Fallback: Submit via hidden HTML form to bypass connect-src CSP directive
    return await submitViaHiddenForm(cleanUrl, payload);
  }
}

