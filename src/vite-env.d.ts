/// <reference types="vite/client" />

declare module "virtual:pwa-register" {
  export interface RegisterSWOptions {
    immediate?: boolean;
    onRegisteredSW?: (url: string, registration?: ServiceWorkerRegistration) => void;
  }

  export function registerSW(options?: RegisterSWOptions): () => void;
}
