// apps/login/src/sdk/loadSDK.ts

let sdkPromise: Promise<void> | null = null;

function resolveSdkScriptUrl(): string {
  const configuredBaseUrl = import.meta.env.VITE_SDK_ASSET_BASE_URL?.trim();
  if (configuredBaseUrl) {
    return `${configuredBaseUrl.replace(/\/+$/, '')}/ft42-bars.js`;
  }

  // When Login runs standalone (:5174), SDK assets are hosted by Host (:5173)
  if (typeof window !== 'undefined' && window.location.port === '5174') {
    return 'http://localhost:5173/ft42-bars.js';
  }

  return '/ft42-bars.js';
}

export function loadSDK(): Promise<void> {
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector(
      'script[data-bars-sdk="true"], script[src*="ft42-bars.js"]',
    );

    if (existingScript) {
      resolve();
      return;
    }

    const script = document.createElement('script');

    script.src = resolveSdkScriptUrl();
    script.async = true;

    script.dataset.client_id = '15000000042357';
    script.dataset.app_secret = 'XSxwJNX0PcbdTzk9MvdZ27tAiOloUR3Li1TOHq51Ycw=';
    script.dataset.tps_ip = 'protean-kube-pd-dev.fortytwo42.in';
    script.dataset.tps_port = '444';
    script.dataset.iam_host_url = 'protean-kube-pd-dev.fortytwo42.in';
    script.dataset.primaryChannel = 'false';
    script.dataset.barsSdk = 'true';

    script.onload = () => resolve();

    script.onerror = () => {
      sdkPromise = null;
      reject(new Error('Failed to load FT42 SDK'));
    };

    document.head.appendChild(script);
  });

  return sdkPromise;
}
