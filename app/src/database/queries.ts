import { getDatabase } from './schema';
import { Reception, Defect, Photo, SyncQueueItem, ReceptionWithDefects, DefectWithPhotos, SyncStatus } from '../types';
import { generateId } from '../utils/uuid';

// ============ RECEPTIONS ============

export const getAllReceptions = async (): Promise<ReceptionWithDefects[]> => {
  const db = await getDatabase();
  const result = await db.getAllAsync<any>(`
    SELECT r.*, COUNT(d.id) as defect_count
    FROM receptions r
    LEFT JOIN defects d ON r.id = d.reception_id
    GROUP BY r.id
    ORDER BY r.created_at DESC
  `);

  return result.map(row => ({
    id: row.id,
    name: row.name,
    address: row.address,
    floorPlanUri: row.floor_plan_uri,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    syncStatus: row.sync_status as SyncStatus,
    remoteId: row.remote_id,
    defectCount: row.defect_count,
  }));
};

export const getReceptionById = async (id: string): Promise<Reception | null> => {
  const db = await getDatabase();
  const result = await db.getFirstAsync<any>(`SELECT * FROM receptions WHERE id = ?`, [id]);

  if (!result) return null;

  return {
    id: result.id,
    name: result.name,
    address: result.address,
    floorPlanUri: result.floor_plan_uri,
    createdAt: result.created_at,
    updatedAt: result.updated_at,
    syncStatus: result.sync_status as SyncStatus,
    remoteId: result.remote_id,
  };
};

export const createReception = async (name: string, address: string, floorPlanUri: string | null): Promise<Reception> => {
  const db = await getDatabase();
  const id = generateId();
  const now = Date.now();

  await db.runAsync(
    `INSERT INTO receptions (id, name, address, floor_plan_uri, created_at, updated_at, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
    [id, name, address, floorPlanUri, now, now]
  );

  await addToSyncQueue('reception', id, 'create');

  return {
    id,
    name,
    address,
    floorPlanUri,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'pending',
    remoteId: null,
  };
};

export const updateReception = async (id: string, name: string, address: string, floorPlanUri: string | null): Promise<void> => {
  const db = await getDatabase();
  const now = Date.now();

  await db.runAsync(
    `UPDATE receptions SET name = ?, address = ?, floor_plan_uri = ?, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
    [name, address, floorPlanUri, now, id]
  );

  await addToSyncQueue('reception', id, 'update');
};

export const deleteReception = async (id: string): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync(`DELETE FROM receptions WHERE id = ?`, [id]);
  await addToSyncQueue('reception', id, 'delete');
};

// ============ DEFECTS ============

export const getDefectsByReceptionId = async (receptionId: string): Promise<DefectWithPhotos[]> => {
  const db = await getDatabase();
  const defects = await db.getAllAsync<any>(
    `SELECT * FROM defects WHERE reception_id = ? ORDER BY created_at ASC`,
    [receptionId]
  );

  const result: DefectWithPhotos[] = [];

  for (const defect of defects) {
    const photos = await db.getAllAsync<any>(
      `SELECT * FROM photos WHERE defect_id = ? ORDER BY created_at ASC`,
      [defect.id]
    );

    result.push({
      id: defect.id,
      receptionId: defect.reception_id,
      description: defect.description,
      markerX: defect.marker_x,
      markerY: defect.marker_y,
      createdAt: defect.created_at,
      updatedAt: defect.updated_at,
      syncStatus: defect.sync_status as SyncStatus,
      remoteId: defect.remote_id,
      photos: photos.map(p => ({
        id: p.id,
        defectId: p.defect_id,
        uri: p.uri,
        createdAt: p.created_at,
        syncStatus: p.sync_status as SyncStatus,
        remoteId: p.remote_id,
      })),
    });
  }

  return result;
};

export const getDefectById = async (id: string): Promise<DefectWithPhotos | null> => {
  const db = await getDatabase();
  const defect = await db.getFirstAsync<any>(`SELECT * FROM defects WHERE id = ?`, [id]);

  if (!defect) return null;

  const photos = await db.getAllAsync<any>(
    `SELECT * FROM photos WHERE defect_id = ? ORDER BY created_at ASC`,
    [id]
  );

  return {
    id: defect.id,
    receptionId: defect.reception_id,
    description: defect.description,
    markerX: defect.marker_x,
    markerY: defect.marker_y,
    createdAt: defect.created_at,
    updatedAt: defect.updated_at,
    syncStatus: defect.sync_status as SyncStatus,
    remoteId: defect.remote_id,
    photos: photos.map(p => ({
      id: p.id,
      defectId: p.defect_id,
      uri: p.uri,
      createdAt: p.created_at,
      syncStatus: p.sync_status as SyncStatus,
      remoteId: p.remote_id,
    })),
  };
};

export const createDefect = async (
  receptionId: string,
  description: string,
  markerX: number | null,
  markerY: number | null
): Promise<Defect> => {
  const db = await getDatabase();
  const id = generateId();
  const now = Date.now();

  await db.runAsync(
    `INSERT INTO defects (id, reception_id, description, marker_x, marker_y, created_at, updated_at, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`,
    [id, receptionId, description, markerX, markerY, now, now]
  );

  await addToSyncQueue('defect', id, 'create');

  return {
    id,
    receptionId,
    description,
    markerX,
    markerY,
    createdAt: now,
    updatedAt: now,
    syncStatus: 'pending',
    remoteId: null,
  };
};

export const updateDefect = async (id: string, description: string, markerX: number | null, markerY: number | null): Promise<void> => {
  const db = await getDatabase();
  const now = Date.now();

  await db.runAsync(
    `UPDATE defects SET description = ?, marker_x = ?, marker_y = ?, updated_at = ?, sync_status = 'pending' WHERE id = ?`,
    [description, markerX, markerY, now, id]
  );

  await addToSyncQueue('defect', id, 'update');
};

export const deleteDefect = async (id: string): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync(`DELETE FROM defects WHERE id = ?`, [id]);
  await addToSyncQueue('defect', id, 'delete');
};

// ============ PHOTOS ============

export const addPhoto = async (defectId: string, uri: string): Promise<Photo> => {
  const db = await getDatabase();
  const id = generateId();
  const now = Date.now();

  await db.runAsync(
    `INSERT INTO photos (id, defect_id, uri, created_at, sync_status)
     VALUES (?, ?, ?, ?, 'pending')`,
    [id, defectId, uri, now]
  );

  await addToSyncQueue('photo', id, 'create');

  return {
    id,
    defectId,
    uri,
    createdAt: now,
    syncStatus: 'pending',
    remoteId: null,
  };
};

export const deletePhoto = async (id: string): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync(`DELETE FROM photos WHERE id = ?`, [id]);
  await addToSyncQueue('photo', id, 'delete');
};

// ============ SYNC QUEUE ============

export const addToSyncQueue = async (
  entityType: 'reception' | 'defect' | 'photo',
  entityId: string,
  action: 'create' | 'update' | 'delete'
): Promise<void> => {
  const db = await getDatabase();
  const id = generateId();
  const now = Date.now();

  // Remove existing queue items for this entity
  await db.runAsync(
    `DELETE FROM sync_queue WHERE entity_type = ? AND entity_id = ?`,
    [entityType, entityId]
  );

  await db.runAsync(
    `INSERT INTO sync_queue (id, entity_type, entity_id, action, created_at)
     VALUES (?, ?, ?, ?, ?)`,
    [id, entityType, entityId, action, now]
  );
};

export const getSyncQueueItems = async (): Promise<SyncQueueItem[]> => {
  const db = await getDatabase();
  const result = await db.getAllAsync<any>(`SELECT * FROM sync_queue ORDER BY created_at ASC`);

  return result.map(row => ({
    id: row.id,
    entityType: row.entity_type,
    entityId: row.entity_id,
    action: row.action,
    createdAt: row.created_at,
    attempts: row.attempts,
    lastError: row.last_error,
  }));
};

export const getSyncQueueCount = async (): Promise<number> => {
  const db = await getDatabase();
  const result = await db.getFirstAsync<{ count: number }>(`SELECT COUNT(*) as count FROM sync_queue`);
  return result?.count ?? 0;
};

export const removeSyncQueueItem = async (id: string): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync(`DELETE FROM sync_queue WHERE id = ?`, [id]);
};

export const updateSyncQueueItem = async (id: string, attempts: number, lastError: string | null): Promise<void> => {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE sync_queue SET attempts = ?, last_error = ? WHERE id = ?`,
    [attempts, lastError, id]
  );
};

export const markAsSynced = async (entityType: 'reception' | 'defect' | 'photo', entityId: string, remoteId: string): Promise<void> => {
  const db = await getDatabase();
  const table = entityType === 'reception' ? 'receptions' : entityType === 'defect' ? 'defects' : 'photos';

  await db.runAsync(
    `UPDATE ${table} SET sync_status = 'synced', remote_id = ? WHERE id = ?`,
    [remoteId, entityId]
  );
};
