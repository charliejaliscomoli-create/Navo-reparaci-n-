import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from '../firebase';
import type {
  BoardAnalysis,
  ChatMessage,
  ChatSession,
  DeviceRecord,
  DiagnosticCase,
  KnowledgeArticle,
  SchematicDocument,
  UserProfile,
} from '../types/electrofix';

function createSafeId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${random}`;
}

export async function ensureUserProfile(): Promise<UserProfile | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const path = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const isBootstrappedAdmin = user.email === 'charliejaliscomoli@gmail.com' && user.emailVerified;
    const profile: UserProfile = {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || user.email?.split('@')[0] || 'Técnico',
      role: isBootstrappedAdmin ? 'admin' : 'technician',
      specialty: 'Microelectrónica y diagnóstico multimarca',
      unitsPreference: 'metric',
      defaultSafetyMode: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, profile);
    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: Pick<UserProfile, 'displayName' | 'specialty' | 'unitsPreference' | 'defaultSafetyMode'>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...updates,
      displayName: updates.displayName.slice(0, 120),
      specialty: (updates.specialty || '').slice(0, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// === DEVICES ===
export async function fetchUserAndPublicDevices(uid: string): Promise<DeviceRecord[]> {
  const path = 'devices';
  try {
    const publicQ = query(collection(db, path), where('isPublic', '==', true), limit(60));
    const privateQ = query(collection(db, path), where('ownerId', '==', uid), limit(60));
    const [publicSnap, privateSnap] = await Promise.all([getDocs(publicQ), getDocs(privateQ)]);
    const map = new Map<string, DeviceRecord>();
    publicSnap.docs.forEach((d) => map.set(d.id, { ...(d.data() as DeviceRecord), id: d.id }));
    privateSnap.docs.forEach((d) => map.set(d.id, { ...(d.data() as DeviceRecord), id: d.id }));
    return Array.from(map.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createDeviceRecord(
  uid: string,
  payload: Omit<DeviceRecord, 'id' | 'ownerId' | 'isBuiltIn'>
): Promise<DeviceRecord> {
  const id = createSafeId('dev');
  const path = `devices/${id}`;
  try {
    const record = {
      ...payload,
      brand: payload.brand.slice(0, 80),
      subcategory: payload.subcategory.slice(0, 80),
      commercialModel: payload.commercialModel.slice(0, 140),
      modelNumbers: (payload.modelNumbers || []).slice(0, 12),
      mainComponents: (payload.mainComponents || []).slice(0, 20),
      availableDocs: (payload.availableDocs || []).slice(0, 20),
      pendingFields: (payload.pendingFields || []).slice(0, 15),
      boardFeatures: (payload.boardFeatures || '').slice(0, 1200),
      versionHistory: (payload.versionHistory || '').slice(0, 1200),
      sourceReference: (payload.sourceReference || '').slice(0, 300),
      ownerId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'devices', id), record);
    return { ...record, id } as DeviceRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteDeviceRecord(id: string): Promise<void> {
  const path = `devices/${id}`;
  try {
    await deleteDoc(doc(db, 'devices', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// === SCHEMATICS & STORAGE ===
export async function fetchSchematics(uid: string): Promise<SchematicDocument[]> {
  const path = 'schematics';
  try {
    const publicQ = query(collection(db, path), where('isPublic', '==', true), limit(60));
    const privateQ = query(collection(db, path), where('ownerId', '==', uid), limit(60));
    const [publicSnap, privateSnap] = await Promise.all([getDocs(publicQ), getDocs(privateQ)]);
    const map = new Map<string, SchematicDocument>();
    publicSnap.docs.forEach((d) => map.set(d.id, { ...(d.data() as SchematicDocument), id: d.id }));
    privateSnap.docs.forEach((d) => map.set(d.id, { ...(d.data() as SchematicDocument), id: d.id }));
    return Array.from(map.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function uploadTechnicalFile(
  uid: string,
  folder: 'schematics' | 'boards',
  file: File
): Promise<{ fileUrl: string; storagePath: string }> {
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `users/${uid}/${folder}/${Date.now()}-${cleanName}`;
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, file);
  const fileUrl = await getDownloadURL(storageRef);
  return { fileUrl, storagePath };
}

export async function createSchematicRecord(
  uid: string,
  payload: Omit<SchematicDocument, 'id' | 'ownerId' | 'isBuiltIn'>
): Promise<SchematicDocument> {
  const id = createSafeId('sch');
  const path = `schematics/${id}`;
  try {
    const record: Record<string, unknown> = {
      brand: payload.brand.slice(0, 80),
      exactModel: payload.exactModel.slice(0, 160),
      docType: payload.docType,
      origin: payload.origin.slice(0, 200),
      verificationStatus: payload.verificationStatus,
      sourceReference: payload.sourceReference.slice(0, 300),
      licenseNotice: payload.licenseNotice.slice(0, 300),
      fileType: payload.fileType,
      ownerId: uid,
      isPublic: payload.isPublic,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.boardRevision) record.boardRevision = payload.boardRevision.slice(0, 80);
    if (payload.docDate) record.docDate = payload.docDate.slice(0, 40);
    if (payload.version) record.version = payload.version.slice(0, 40);
    if (payload.fileUrl) record.fileUrl = payload.fileUrl.slice(0, 1000);
    if (payload.storagePath) record.storagePath = payload.storagePath.slice(0, 400);
    if (payload.notes) record.notes = payload.notes.slice(0, 2000);

    await setDoc(doc(db, 'schematics', id), record);
    return { ...(record as unknown as SchematicDocument), id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteSchematicRecord(id: string): Promise<void> {
  const path = `schematics/${id}`;
  try {
    await deleteDoc(doc(db, 'schematics', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// === CHAT SESSIONS ===
export async function fetchChatSessions(uid: string): Promise<ChatSession[]> {
  const path = 'chatSessions';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as ChatSession), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createChatSession(
  uid: string,
  title: string,
  deviceContext?: string
): Promise<ChatSession> {
  const id = createSafeId('chat');
  const path = `chatSessions/${id}`;
  try {
    const data: Record<string, unknown> = {
      ownerId: uid,
      title: title.slice(0, 160),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (deviceContext) data.deviceContext = deviceContext.slice(0, 200);
    await setDoc(doc(db, 'chatSessions', id), data);
    return { ...(data as unknown as ChatSession), id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchSessionMessages(uid: string, sessionId: string): Promise<ChatMessage[]> {
  const path = `chatSessions/${sessionId}/messages`;
  try {
    const q = query(
      collection(db, 'chatSessions', sessionId, 'messages'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'asc'),
      limit(80)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as ChatMessage), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function appendChatMessage(
  uid: string,
  sessionId: string,
  role: 'user' | 'assistant',
  content: string,
  confidence: 'high' | 'medium' | 'low' | 'n/a' = 'n/a'
): Promise<ChatMessage> {
  const msgId = createSafeId('msg');
  const path = `chatSessions/${sessionId}/messages/${msgId}`;
  try {
    const msg = {
      sessionId,
      ownerId: uid,
      role,
      content: content.slice(0, 20000),
      confidence,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'chatSessions', sessionId, 'messages', msgId), msg);
    await updateDoc(doc(db, 'chatSessions', sessionId), {
      updatedAt: serverTimestamp(),
    });
    return { ...msg, id: msgId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteChatSession(sessionId: string): Promise<void> {
  const path = `chatSessions/${sessionId}`;
  try {
    await deleteDoc(doc(db, 'chatSessions', sessionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// === DIAGNOSTICS ===
export async function fetchDiagnostics(uid: string): Promise<DiagnosticCase[]> {
  const path = 'diagnostics';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as DiagnosticCase), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveDiagnosticCase(
  uid: string,
  payload: Omit<DiagnosticCase, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<DiagnosticCase> {
  const id = createSafeId('diag');
  const path = `diagnostics/${id}`;
  try {
    const record: Record<string, unknown> = {
      ownerId: uid,
      brand: payload.brand.slice(0, 80),
      model: payload.model.slice(0, 140),
      deviceType: payload.deviceType.slice(0, 80),
      faultCategory: payload.faultCategory.slice(0, 80),
      symptom: payload.symptom.slice(0, 1200),
      reportMarkdown: payload.reportMarkdown.slice(0, 25000),
      status: payload.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.variant) record.variant = payload.variant.slice(0, 80);
    if (payload.history) record.history = payload.history.slice(0, 2000);
    if (payload.relatedDocIds && payload.relatedDocIds.length > 0) {
      record.relatedDocIds = payload.relatedDocIds.slice(0, 10);
    }
    await setDoc(doc(db, 'diagnostics', id), record);
    return { ...(record as unknown as DiagnosticCase), id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateDiagnosticStatus(
  id: string,
  status: 'open' | 'resolved' | 'archived'
): Promise<void> {
  const path = `diagnostics/${id}`;
  try {
    await updateDoc(doc(db, 'diagnostics', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// === BOARD ANALYSES ===
export async function fetchBoardAnalyses(uid: string): Promise<BoardAnalysis[]> {
  const path = 'boardAnalyses';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as BoardAnalysis), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveBoardAnalysis(
  uid: string,
  payload: Omit<BoardAnalysis, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
): Promise<BoardAnalysis> {
  const id = createSafeId('pcb');
  const path = `boardAnalyses/${id}`;
  try {
    const record: Record<string, unknown> = {
      ownerId: uid,
      title: payload.title.slice(0, 160),
      summary: payload.summary.slice(0, 12000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.boardLabel) record.boardLabel = payload.boardLabel.slice(0, 160);
    if (payload.imageUrl) record.imageUrl = payload.imageUrl.slice(0, 1000);
    if (payload.storagePath) record.storagePath = payload.storagePath.slice(0, 400);
    if (payload.annotations) record.annotations = payload.annotations.slice(0, 30);

    await setDoc(doc(db, 'boardAnalyses', id), record);
    return { ...(record as unknown as BoardAnalysis), id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// === KNOWLEDGE ARTICLES ===
export async function fetchKnowledgeArticles(uid: string): Promise<KnowledgeArticle[]> {
  const path = 'knowledgeArticles';
  try {
    const publicQ = query(collection(db, path), where('isPublic', '==', true), limit(50));
    const privateQ = query(collection(db, path), where('ownerId', '==', uid), limit(50));
    const [publicSnap, privateSnap] = await Promise.all([getDocs(publicQ), getDocs(privateQ)]);
    const map = new Map<string, KnowledgeArticle>();
    publicSnap.docs.forEach((d) => map.set(d.id, { ...(d.data() as KnowledgeArticle), id: d.id }));
    privateSnap.docs.forEach((d) => map.set(d.id, { ...(d.data() as KnowledgeArticle), id: d.id }));
    return Array.from(map.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createKnowledgeArticle(
  uid: string,
  payload: Omit<KnowledgeArticle, 'id' | 'ownerId' | 'isBuiltIn'>
): Promise<KnowledgeArticle> {
  const id = createSafeId('kb');
  const path = `knowledgeArticles/${id}`;
  try {
    const record: Record<string, unknown> = {
      ownerId: uid,
      title: payload.title.slice(0, 200),
      category: payload.category.slice(0, 80),
      summary: payload.summary.slice(0, 1000),
      content: payload.content.slice(0, 20000),
      verificationStatus: payload.verificationStatus,
      sources: (payload.sources || []).slice(0, 10),
      isPublic: payload.isPublic,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.brand) record.brand = payload.brand.slice(0, 80);
    if (payload.model) record.model = payload.model.slice(0, 140);
    await setDoc(doc(db, 'knowledgeArticles', id), record);
    return { ...(record as unknown as KnowledgeArticle), id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
