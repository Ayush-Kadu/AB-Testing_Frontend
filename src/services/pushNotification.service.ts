import apiCall from "../utils/apiInterceptor";

const VAPID_PUBLIC_KEY =
  import.meta.env.VITE_VAPID_PUBLIC_KEY;

/**
 * Convert Base64 string to Uint8Array
 * Required by PushManager.subscribe()
 */
function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);

  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);

  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}

export const pushNotificationService = {
  /**
   * Ask the browser for permission.
   */
  async requestPermission() {
    if (!("Notification" in window)) {
      throw new Error(
        "This browser does not support notifications."
      );
    }

    return await Notification.requestPermission();
  },

  /**
   * Register the Service Worker.
   */
  async registerServiceWorker() {
    if (!("serviceWorker" in navigator)) {
      throw new Error(
        "Service Workers are not supported."
      );
    }

    return await navigator.serviceWorker.register(
      "/service-worker.js"
    );
  },

  /**
   * Subscribe browser to Push API.
   *
   * Always unsubscribes any existing PushSubscription first instead of
   * reusing it: the browser has no way to know client-side that the push
   * service (FCM) already invalidated it server-side, so a cached
   * "existing" subscription can be a zombie that looks fine here but gets
   * a 410 from every real send. This runs from an explicit, infrequent
   * user action (checking the reminder box and saving), so the extra
   * unsubscribe+resubscribe round trip is negligible and guarantees the
   * subscription that actually gets saved is live.
   */
  async subscribe() {
    const registration =
      await this.registerServiceWorker();

    const existing =
      await registration.pushManager.getSubscription();

    if (existing) {
      await existing.unsubscribe();
    }

    return await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey:
        urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
  },

  /**
   * Save browser subscription in backend.
   */
  async saveSubscription(subscription: PushSubscription) {
    const device = {
      browser: navigator.userAgent,
      os: navigator.platform,
      platform: navigator.platform,
    };

    return await apiCall.post(
      "push-subscriptions/subscribe",
      {
        endpoint: subscription.endpoint,
        keys: subscription.toJSON().keys,
        device,
      }
    );
  },

  /**
   * Complete registration flow.
   */
  async initialize(): Promise<boolean> {

    const permission = await this.requestPermission();

    if (permission !== "granted") {
        return false;
    }

    const subscription = await this.subscribe();

    await this.saveSubscription(subscription);

    return true;
  },
};