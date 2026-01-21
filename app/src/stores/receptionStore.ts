import { create } from 'zustand';
import { ReceptionWithDefects, Reception } from '../types';
import * as queries from '../database/queries';

interface ReceptionStore {
  receptions: ReceptionWithDefects[];
  currentReception: Reception | null;
  isLoading: boolean;
  error: string | null;

  loadReceptions: () => Promise<void>;
  loadReception: (id: string) => Promise<void>;
  createReception: (name: string, address: string, floorPlanUri: string | null) => Promise<Reception>;
  updateReception: (id: string, name: string, address: string, floorPlanUri: string | null) => Promise<void>;
  deleteReception: (id: string) => Promise<void>;
}

export const useReceptionStore = create<ReceptionStore>((set, get) => ({
  receptions: [],
  currentReception: null,
  isLoading: false,
  error: null,

  loadReceptions: async () => {
    set({ isLoading: true, error: null });
    try {
      const receptions = await queries.getAllReceptions();
      set({ receptions, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  loadReception: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const reception = await queries.getReceptionById(id);
      set({ currentReception: reception, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createReception: async (name: string, address: string, floorPlanUri: string | null) => {
    const reception = await queries.createReception(name, address, floorPlanUri);
    await get().loadReceptions();
    return reception;
  },

  updateReception: async (id: string, name: string, address: string, floorPlanUri: string | null) => {
    await queries.updateReception(id, name, address, floorPlanUri);
    await get().loadReceptions();
    await get().loadReception(id);
  },

  deleteReception: async (id: string) => {
    await queries.deleteReception(id);
    await get().loadReceptions();
  },
}));
