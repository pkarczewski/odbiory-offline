import { create } from 'zustand';
import { DefectWithPhotos, Defect, Photo } from '../types';
import * as queries from '../database/queries';

interface DefectStore {
  defects: DefectWithPhotos[];
  currentDefect: DefectWithPhotos | null;
  isLoading: boolean;
  error: string | null;

  loadDefects: (receptionId: string) => Promise<void>;
  loadDefect: (id: string) => Promise<void>;
  createDefect: (receptionId: string, description: string, markerX: number | null, markerY: number | null) => Promise<Defect>;
  updateDefect: (id: string, description: string, markerX: number | null, markerY: number | null) => Promise<void>;
  deleteDefect: (id: string) => Promise<void>;
  addPhoto: (defectId: string, uri: string) => Promise<Photo>;
  deletePhoto: (id: string, defectId: string) => Promise<void>;
  clearDefects: () => void;
}

export const useDefectStore = create<DefectStore>((set, get) => ({
  defects: [],
  currentDefect: null,
  isLoading: false,
  error: null,

  loadDefects: async (receptionId: string) => {
    set({ isLoading: true, error: null });
    try {
      const defects = await queries.getDefectsByReceptionId(receptionId);
      set({ defects, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  loadDefect: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const defect = await queries.getDefectById(id);
      set({ currentDefect: defect, isLoading: false });
    } catch (error) {
      set({ error: (error as Error).message, isLoading: false });
    }
  },

  createDefect: async (receptionId: string, description: string, markerX: number | null, markerY: number | null) => {
    const defect = await queries.createDefect(receptionId, description, markerX, markerY);
    await get().loadDefects(receptionId);
    return defect;
  },

  updateDefect: async (id: string, description: string, markerX: number | null, markerY: number | null) => {
    await queries.updateDefect(id, description, markerX, markerY);
    await get().loadDefect(id);
  },

  deleteDefect: async (id: string) => {
    const defect = get().currentDefect;
    await queries.deleteDefect(id);
    if (defect) {
      await get().loadDefects(defect.receptionId);
    }
  },

  addPhoto: async (defectId: string, uri: string) => {
    const photo = await queries.addPhoto(defectId, uri);
    await get().loadDefect(defectId);
    return photo;
  },

  deletePhoto: async (id: string, defectId: string) => {
    await queries.deletePhoto(id);
    await get().loadDefect(defectId);
  },

  clearDefects: () => {
    set({ defects: [], currentDefect: null });
  },
}));
