export type SyncStatus = 'pending' | 'synced' | 'error';

export interface Reception {
  id: string;
  name: string;
  address: string;
  floorPlanUri: string | null;
  createdAt: number;
  updatedAt: number;
  syncStatus: SyncStatus;
  remoteId: string | null;
}

export interface Defect {
  id: string;
  receptionId: string;
  description: string;
  markerX: number | null;
  markerY: number | null;
  createdAt: number;
  updatedAt: number;
  syncStatus: SyncStatus;
  remoteId: string | null;
}

export interface Photo {
  id: string;
  defectId: string;
  uri: string;
  createdAt: number;
  syncStatus: SyncStatus;
  remoteId: string | null;
}

export interface SyncQueueItem {
  id: string;
  entityType: 'reception' | 'defect' | 'photo';
  entityId: string;
  action: 'create' | 'update' | 'delete';
  createdAt: number;
  attempts: number;
  lastError: string | null;
}

export interface ReceptionWithDefects extends Reception {
  defectCount: number;
}

export interface DefectWithPhotos extends Defect {
  photos: Photo[];
}
