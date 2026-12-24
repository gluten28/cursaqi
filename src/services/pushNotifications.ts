import { getToken, onMessage } from "firebase/messaging";
import { getFirebaseMessaging, isFirebaseConfigured } from "../firebase";

export type ForegroundPushPayload = {
  title?: string;
  body?: string;
  image?: string;
  data?: Record<string, string>;
};

export function isPushSupported() {
  return (
    isFirebaseConfigured &&
    typeof window !== "undefined" &&
    "Notification" in window &&
    "serviceWorker" in navigator
  );
}

export async function requestPushToken(): Promise<string | null> {
  if (!isPushSupported()) return null;

  const permission = await Notification.requestPermission();
  if (permission !== "granted") return null;

  const messaging = await getFirebaseMessaging();
  if (!messaging) return null;

  const serviceWorkerRegistration = await navigator.serviceWorker.ready;
  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
  if (!vapidKey) return null;

  return getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration,
  });
}

export async function listenForForegroundPush(
  callback: (payload: ForegroundPushPayload) => void
) {
  const messaging = await getFirebaseMessaging();
  if (!messaging) return () => undefined;

  return onMessage(messaging, (message) => {
    callback({
      title: message.notification?.title,
      body: message.notification?.body,
      image: message.notification?.image,
      data: message.data,
    });
  });
}
