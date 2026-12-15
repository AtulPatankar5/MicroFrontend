// apps/login/src/sdk/loadBarsSDK.ts

let sdkPromise: Promise<void> | null = null;

export function loadSDK(): Promise<void> {
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector(
      'script[data-bars-sdk="true"]'
    );

    if (existingScript) {
      resolve();
      return;
    }

    const script = document.createElement("script");

    script.src = "/ft42-bars.js";
    script.async = true;

    script.dataset.client_id = "15000000042357";
    script.dataset.app_secret = "XSxwJNX0PcbdTzk9MvdZ27tAiOloUR3Li1TOHq51Ycw";
    script.dataset.tps_ip = "protean-kube-pd-dev.fortytwo42.in";
    script.dataset.tps_port = "444";
    script.dataset.iam_host_url = "protean-kube-pd-dev.fortytwo42.in";
    script.dataset.primaryChannel = "false";
    script.dataset.barsSdk = "true";

    script.onload = () => resolve();

    script.onerror = () => {
      sdkPromise = null;
      reject(new Error("Failed to load FT42 SDK"));
    };

    document.head.appendChild(script);
  });

  return sdkPromise;
}