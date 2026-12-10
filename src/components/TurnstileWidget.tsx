import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

type TurnstileOptions = {
  sitekey: string;
  action: string;
  theme: 'light' | 'dark';
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': () => boolean;
};

type TurnstileApi = {
  render: (container: HTMLElement, options: TurnstileOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export type TurnstileWidgetHandle = { reset: () => void };
type Props = {
  siteKey: string;
  theme: 'light' | 'dark';
  onToken: (token: string) => void;
  onError: (reason: 'expired' | 'unavailable') => void;
};

let scriptPromise: Promise<void> | null = null;

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existingScript = document.getElementById('cloudflare-turnstile') as HTMLScriptElement | null;
    const script = existingScript ?? document.createElement('script');
    const onLoad = () => window.turnstile ? resolve() : reject(new Error('Turnstile did not load'));
    const onError = () => reject(new Error('Turnstile script failed'));
    script.addEventListener('load', onLoad, { once: true });
    script.addEventListener('error', onError, { once: true });
    if (!existingScript) {
      script.id = 'cloudflare-turnstile';
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  }).catch((error: unknown) => {
    scriptPromise = null;
    throw error;
  });
  return scriptPromise;
}

const TurnstileWidget = forwardRef<TurnstileWidgetHandle, Props>(function TurnstileWidget(
  { siteKey, theme, onToken, onError },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const callbacksRef = useRef({ onToken, onError });
  callbacksRef.current = { onToken, onError };

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (widgetIdRef.current && window.turnstile) window.turnstile.reset(widgetIdRef.current);
    },
  }), []);

  useEffect(() => {
    let cancelled = false;
    callbacksRef.current.onToken('');
    void loadTurnstile().then(() => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        action: 'contact_form',
        theme,
        callback: (token) => callbacksRef.current.onToken(token),
        'expired-callback': () => {
          callbacksRef.current.onToken('');
          callbacksRef.current.onError('expired');
          if (widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current);
        },
        'error-callback': () => {
          callbacksRef.current.onToken('');
          callbacksRef.current.onError('unavailable');
          return true;
        },
      });
    }).catch(() => {
      if (!cancelled) callbacksRef.current.onError('unavailable');
    });

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, theme]);

  return <div ref={containerRef} className="min-h-[65px] w-full overflow-x-auto" aria-label="Security verification" />;
});

export default TurnstileWidget;
