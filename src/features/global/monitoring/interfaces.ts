/** Global page, admin roles only (the API answers 403 to anyone else). */
export const MONITORING_RESOURCE = "monitoring";
export const MONITORING_ROLES = ["admin", "super_admin"];

export type DatabaseKey = "portal" | "landing" | "pos";

export interface IDbTable {
  schema: string;
  name: string;
  rowEstimate: number;
  deadRows: number;
  totalBytes: number;
  indexBytes: number;
  seqScans: number;
  indexScans: number;
  lastVacuum: string | null;
  lastAnalyze: string | null;
}

export interface IDatabaseHealth {
  key: DatabaseKey;
  name: string;
  provider: string;
  purpose: string;
  host: string;
  databaseName: string;
  status: "ok" | "down";
  error?: string;
  latencyMs: number;
  version: string;
  sizeBytes: number;
  uptimeSeconds: number;
  connections: { active: number; idle: number; idleInTransaction: number; total: number; max: number };
  /** This API instance's own pool. */
  pool: { total: number; idle: number; acquired: number; max: number };
  /** 0..1, null before any read. */
  cacheHitRatio: number | null;
  transactions: { commits: number; rollbacks: number; deadlocks: number };
  statsResetAt: string | null;
  tables: IDbTable[];
}

export interface IDatabasesReport {
  checkedAt: string;
  databases: IDatabaseHealth[];
}

export interface IStorageBucket {
  id: string;
  name: string;
  purpose: string;
  public: boolean;
  fileSizeLimit: number | null;
  allowedMimeTypes: string[];
  createdAt: string;
  objects: number;
  sizeBytes: number;
  largestBytes: number;
  lastUploadAt: string | null;
  fileTypes: { type: string; objects: number; bytes: number }[];
  folders: { name: string; objects: number; bytes: number }[];
  /** More files than one report scans: counts are a lower bound. */
  truncated: boolean;
  error?: string;
}

export interface IStorageReport {
  configured: boolean;
  provider: string;
  host: string;
  status: "ok" | "down" | "not_configured";
  error?: string;
  objects: number;
  sizeBytes: number;
  checkedAt: string;
  buckets: IStorageBucket[];
}
