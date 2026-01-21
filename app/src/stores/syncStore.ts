import { create } from 'zustand';
import { SyncQueueItem } from '../types';
import * as queries from '../database/queries';

interface SyncStore {
  queueItems: SyncQueueItem[];
  queueCount: number;
  isOnline: boolean;
  isSyncing: boolean;
  lastSyncTime: number | null;
  error: string | null;

  loadQueueItems: () => Promise<void>;
  loadQueueCount: () => Promise<void>;
  setOnlineStatus: (isOnline: boolean) => void;
  syncAll: () => Promise<void>;
}

export const useSyncStore = create<SyncStore>((set, get) => ({
  queueItems: [],
  queueCount: 0,
  isOnline: true,
  isSyncing: false,
  lastSyncTime: null,
  error: null,

  loadQueueItems: async () => {
    try {
      const items = await queries.getSyncQueueItems();
      set({ queueItems: items, queueCount: items.length });
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },

  loadQueueCount: async () => {
    try {
      const count = await queries.getSyncQueueCount();
      set({ queueCount: count });
    } catch (error) {
      set({ error: (error as Error).message });
    }
  },

  setOnlineStatus: (isOnline: boolean) => {
    set({ isOnline });
  },

  syncAll: async () => {
    const { isOnline, queueItems } = get();

    if (!isOnline) {
      set({ error: 'Brak połączenia z internetem' });
      return;
    }

    set({ isSyncing: true, error: null });

    try {
      // Tu będzie logika synchronizacji z CRM
      // Na razie tylko symulacja
      for (const item of queueItems) {
        // Symulacja wysyłania do API
        await new Promise(resolve => setTimeout(resolve, 500));

        // Po udanej synchronizacji:
        // await queries.markAsSynced(item.entityType, item.entityId, 'remote-id-from-crm');
        await queries.removeSyncQueueItem(item.id);
      }

      set({
        isSyncing: false,
        lastSyncTime: Date.now(),
        queueItems: [],
        queueCount: 0,
      });
    } catch (error) {
      set({
        isSyncing: false,
        error: (error as Error).message
      });
    }
  },
}));
