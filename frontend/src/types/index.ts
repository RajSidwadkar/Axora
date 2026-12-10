export type Role = "ADMIN" | "USER" | "VIEWER";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export type DocumentStatus =
  | "UPLOADING"
  | "PROCESSING"
  | "READY"
  | "FAILED"
  | "ARCHIVED"
  | "DELETED";

export interface Tag {
  id: number;
  name: string;
}

export interface DocumentVersion {
  id: number;
  versionNumber: number;
  fileSize: number;
  fileHash: string;
  createdAt: string;
}

export interface DocumentMetadata {
  id: number;
  key: string;
  value: string;
  source: string;
  confidence: number | null;
}

export interface Document {
  id: number;
  name: string;
  documentType: string | null;
  status: DocumentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentDetail extends Document {
  versions: DocumentVersion[];
  metadata: DocumentMetadata[];
  tags: Tag[];
}

export interface Collection {
  id: number;
  name: string;
  createdAt: string;
  documents: Document[];
}

export interface Page<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface AuditLog {
  id: number;
  actorName: string;
  action: string;
  entityType: string;
  entityId: number | null;
  timestamp: string;
  details: string | null;
}

export interface FileTypeStat {
  type: string;
  count: number;
  bytes: number;
}

export interface CollectionSummary {
  id: number;
  name: string;
  documentCount: number;
}

export interface DashboardStats {
  total: number;
  ready: number;
  processing: number;
  failed: number;
  totalStorageBytes: number;
  storageQuotaBytes: number;
  byFileType: FileTypeStat[];
  topCollections: CollectionSummary[];
}

export type NotificationType =
  | "PROCESSING_COMPLETE"
  | "PROCESSING_FAILED"
  | "DUPLICATE_FOUND";

export interface Notification {
  id: number;
  type: NotificationType;
  message: string;
  read: boolean;
  createdAt: string;
}
