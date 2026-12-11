import type { AppNotification, DemoAuthUser } from '@mf-poc/shared-types';

export interface MicrofrontendEventMap {
  'auth:login-success': DemoAuthUser;
  'auth:logout': { reason?: string };
  'app:notify': AppNotification;
  'users:mutated': { action: 'create' | 'update' | 'delete'; userId: number };
}

export type MicrofrontendEventName = keyof MicrofrontendEventMap;
export type EventHandler<K extends MicrofrontendEventName> = (
  payload: MicrofrontendEventMap[K],
) => void;

export interface MicrofrontendEventBus {
  emit<K extends MicrofrontendEventName>(event: K, payload: MicrofrontendEventMap[K]): void;
  on<K extends MicrofrontendEventName>(event: K, handler: EventHandler<K>): () => void;
  clear(): void;
}

/**
 * Creates a lightweight typed event bus for decoupled Host <-> Remote communication.
 */
export function createEventBus(): MicrofrontendEventBus {
  const listeners = new Map<MicrofrontendEventName, Set<(payload: unknown) => void>>();

  return {
    emit(event, payload) {
      const handlers = listeners.get(event);
      if (!handlers) return;
      for (const handler of handlers) {
        handler(payload);
      }
    },
    on(event, handler) {
      let handlers = listeners.get(event);
      if (!handlers) {
        handlers = new Set();
        listeners.set(event, handlers);
      }
      const wrapped = handler as (payload: unknown) => void;
      handlers.add(wrapped);
      return () => {
        handlers?.delete(wrapped);
      };
    },
    clear() {
      listeners.clear();
    },
  };
}

declare global {
  interface Window {
    __MF_POC_EVENT_BUS__?: MicrofrontendEventBus;
  }
}

/**
 * Returns a single shared EventBus instance across Host and Module Federation Remotes.
 */
export function getSharedEventBus(): MicrofrontendEventBus {
  if (typeof window !== 'undefined') {
    if (!window.__MF_POC_EVENT_BUS__) {
      window.__MF_POC_EVENT_BUS__ = createEventBus();
    }
    return window.__MF_POC_EVENT_BUS__;
  }
  return fallbackBus;
}

const fallbackBus = createEventBus();
export const appEventBus: MicrofrontendEventBus = getSharedEventBus();
