export type NavSection =
  | 'home'
  | 'assistant'
  | 'diagnostics'
  | 'devices'
  | 'schematics'
  | 'board-analyzer'
  | 'os-library'
  | 'tools'
  | 'knowledge'
  | 'settings';

export type VerificationStatus = 'verified' | 'partial' | 'pending_verification';

export type DeviceCategory = 'mobile' | 'computer' | 'electronics';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'technician' | 'admin';
  specialty?: string;
  unitsPreference: 'metric' | 'imperial';
  defaultSafetyMode: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DeviceRecord {
  id: string;
  category: DeviceCategory;
  subcategory: string;
  brand: string;
  commercialModel: string;
  modelNumbers: string[];
  releaseYear: string;
  os: string;
  processor: string;
  memory: string;
  storage: string;
  display: string;
  battery: string;
  mainComponents: string[];
  boardFeatures: string;
  versionHistory: string;
  availableDocs: string[];
  verificationStatus: VerificationStatus;
  pendingFields: string[];
  sourceReference: string;
  ownerId: string;
  isPublic: boolean;
  isBuiltIn?: boolean;
}

export const SCHEMATIC_DOC_TYPES = [
  'Diagrama de bloques',
  'Esquema electrónico',
  'Diagrama de circuitos',
  'Diagrama de conexión',
  'Vista de componentes',
  'Mapa de placa',
  'Documentación de conectores',
  'Diagrama de alimentación',
  'Documentación de señales',
  'Manual de servicio',
  'Diagrama de arquitectura',
] as const;

export type SchematicDocType = (typeof SCHEMATIC_DOC_TYPES)[number];

export interface SchematicDocument {
  id: string;
  brand: string;
  exactModel: string;
  boardRevision?: string;
  docType: SchematicDocType;
  origin: string;
  docDate?: string;
  version?: string;
  verificationStatus: VerificationStatus;
  sourceReference: string;
  licenseNotice: string;
  fileType: 'pdf' | 'image' | 'vector';
  fileUrl?: string;
  storagePath?: string;
  vectorDiagramId?: 'usbc_pd' | 'pmic_tree' | 'vrm_buck';
  notes?: string;
  ownerId: string;
  isPublic: boolean;
  isBuiltIn?: boolean;
}

export interface ChatSession {
  id: string;
  ownerId: string;
  title: string;
  deviceContext?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  ownerId: string;
  role: 'user' | 'assistant';
  content: string;
  confidence?: 'high' | 'medium' | 'low' | 'n/a';
  createdAt?: unknown;
}

export interface DiagnosticCase {
  id: string;
  ownerId: string;
  brand: string;
  model: string;
  variant?: string;
  deviceType: string;
  faultCategory: string;
  symptom: string;
  history?: string;
  reportMarkdown: string;
  relatedDocIds?: string[];
  status: 'open' | 'resolved' | 'archived';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BoardAnnotation {
  id: string;
  x: number;
  y: number;
  label: string;
  category: 'component' | 'connector' | 'zone' | 'damage' | 'test_point';
  confidence: 'confirmed' | 'probable' | 'unverifiable';
  note: string;
}

export interface BoardZone {
  name: string;
  role: string;
  confidence: string;
}

export interface BoardAnalysis {
  id: string;
  ownerId: string;
  title: string;
  boardLabel?: string;
  imageUrl?: string;
  storagePath?: string;
  summary: string;
  annotations?: BoardAnnotation[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface KnowledgeArticle {
  id: string;
  ownerId: string;
  title: string;
  category: string;
  brand?: string;
  model?: string;
  summary: string;
  content: string;
  verificationStatus: VerificationStatus;
  sources: string[];
  isPublic: boolean;
  isBuiltIn?: boolean;
}
