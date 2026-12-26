import { supabase } from './supabase';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
const installListeners = new Set<(available: boolean) => void>();

function notifyInstallListeners() {
  const available = deferredInstallPrompt !== null;
  installListeners.forEach((listener) => listener(available));
}

export function isPwaInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function subscribeInstallPrompt(listener: (available: boolean) => void): () => void {
  installListeners.add(listener);
  listener(deferredInstallPrompt !== null);
  return () => {
    installListeners.delete(listener);
  };
}

export function initPwaListeners(): void {
  if (typeof window === 'undefined') return;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event as BeforeInstallPromptEvent;
    notifyInstallListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    notifyInstallListeners();
  });
}

export async function promptPwaInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  if (!deferredInstallPrompt) return 'unavailable';
  await deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  notifyInstallListeners();
  return choice.outcome;
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  try {
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    return registration;
  } catch (err) {
    console.warn('[CursaQI PWA] Não foi possível registar o Service Worker:', err);
    return null;
  }
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export async function requestAndSubscribePush(userEmail?: string): Promise<{
  permission: NotificationPermission | 'unsupported';
  subscribed: boolean;
  error?: string;
}> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      permission: 'unsupported',
      subscribed: false,
      error: 'Este navegador não suporta notificações push.',
    };
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return {
      permission,
      subscribed: false,
      error:
        permission === 'denied'
          ? 'Permissão bloqueada nas definições do navegador.'
          : 'Permissão de notificações não foi concedida.',
    };
  }

  const registration =
    (await navigator.serviceWorker?.getRegistration('/')) ?? (await registerServiceWorker());

  if (!registration || !('pushManager' in registration)) {
    return { permission, subscribed: false };
  }

  const vapidKey = (import.meta.env.VITE_FIREBASE_VAPID_KEY as string | undefined)?.trim();
  if (!vapidKey) {
    return { permission, subscribed: false };
  }

  try {
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey),
      });
    }

    if (supabase && userEmail) {
      const json = subscription.toJSON();
      await supabase
        .from('push_subscriptions')
        .upsert({
          user_email: userEmail,
          endpoint: subscription.endpoint,
          p256dh: json.keys?.p256dh ?? null,
          auth: json.keys?.auth ?? null,
          updated_at: new Date().toISOString(),
        })
        .then(({ error }) => {
          if (error) {
            console.warn(
              '[CursaQI Push] Subscrição criada no browser, mas tabela push_subscriptions indisponível:',
              error.message
            );
          }
        });
    }

    return { permission, subscribed: true };
  } catch (err) {
    console.warn('[CursaQI Push] Falha ao criar subscrição Web Push:', err);
    return { permission, subscribed: false };
  }
}

export async function showNativeNotification(
  title: string,
  body: string,
  url = '/painel'
): Promise<boolean> {
  if (getNotificationPermission() !== 'granted') return false;

  try {
    const registration = await navigator.serviceWorker?.getRegistration('/');
    if (registration) {
      await registration.showNotification(title, {
        body,
        icon: '/icon.svg',
        badge: '/icon.svg',
        tag: `cursaqi-${Date.now()}`,
        data: { url },
      });
      return true;
    }
  } catch {
    // Fallback direto via Notification API
  }

  try {
    new Notification(title, { body, icon: '/icon.svg' });
    return true;
  } catch {
    return false;
  }
}
