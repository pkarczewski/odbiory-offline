import * as SQLite from 'expo-sqlite';

const DB_NAME = 'odbiory.db';

let db: SQLite.SQLiteDatabase | null = null;

export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (!db) {
    db = await SQLite.openDatabaseAsync(DB_NAME);
    await initDatabase(db);
  }
  return db;
};

const initDatabase = async (database: SQLite.SQLiteDatabase): Promise<void> => {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS receptions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT,
      floor_plan_uri TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      sync_status TEXT DEFAULT 'pending',
      remote_id TEXT
    );

    CREATE TABLE IF NOT EXISTS defects (
      id TEXT PRIMARY KEY,
      reception_id TEXT NOT NULL,
      description TEXT,
      marker_x REAL,
      marker_y REAL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      sync_status TEXT DEFAULT 'pending',
      remote_id TEXT,
      FOREIGN KEY (reception_id) REFERENCES receptions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,
      defect_id TEXT NOT NULL,
      uri TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      sync_status TEXT DEFAULT 'pending',
      remote_id TEXT,
      FOREIGN KEY (defect_id) REFERENCES defects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      action TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      attempts INTEGER DEFAULT 0,
      last_error TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_defects_reception ON defects(reception_id);
    CREATE INDEX IF NOT EXISTS idx_photos_defect ON photos(defect_id);
    CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON sync_queue(entity_type, entity_id);
  `);
};

export const closeDatabase = async (): Promise<void> => {
  if (db) {
    await db.closeAsync();
    db = null;
  }
};
