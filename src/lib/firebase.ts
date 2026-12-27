import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_EMAIL = 'howercommerce@gmail.com';

// --- Mandatory Startup Connection Validation ---
export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('the client is offline')) {
      console.error('Please check your Firebase configuration: client appears offline.');
    }
  }
}

// --- Structured Error Handling ---
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --- Shared Validation Constants (Mirrored verbatim from firebase-blueprint.json) ---
export const LIMITS = {
  ID_REGEX: /^[a-zA-Z0-9_\-]+$/,
  EMAIL_REGEX: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  DISPLAY_NAME_MAX: 120,
  EMAIL_MAX: 200,
  PHONE_MIN: 7,
  PHONE_MAX: 40,
  BUSINESS_NAME_MAX: 140,
  SERVICE_MAX: 120,
  PACKAGE_PLAN_MAX: 100,
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 2000,
  ADMIN_NOTE_MAX: 1000,
  CLIENT_NOTE_MAX: 500,
  PORTFOLIO_TITLE_MAX: 120,
  PORTFOLIO_DESC_MAX: 600,
  PORTFOLIO_DELIV_MAX: 240,
} as const;

export type InquiryStatus = 'new' | 'in_review' | 'contacted' | 'closed' | 'cancelled';

export interface UserProfileRecord {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  companyName?: string;
  phone?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface InquiryRecord {
  id: string;
  ownerUid: string;
  fullName: string;
  email: string;
  phone: string;
  businessName: string;
  service: string;
  packagePlan?: string;
  message: string;
  status: InquiryStatus;
  adminNote?: string;
  clientNote?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SavedPackageRecord {
  id: string;
  ownerUid: string;
  itemId: string;
  title: string;
  category: 'pricing' | 'service';
  priceLabel?: string;
  createdAt?: Timestamp;
}

export interface PortfolioItemRecord {
  id: string;
  title: string;
  category:
    | 'Shopify Development'
    | 'Amazon Projects'
    | 'Website Development'
    | 'Social Media Marketing'
    | 'Branding & Graphics'
    | 'Advertising Campaigns';
  description: string;
  deliverables?: string;
  isSample: boolean;
  createdBy: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export function generateDocId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${random}`.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
}

// --- Auth Helpers ---
export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signInAdminWithEmail(email: string, password: string): Promise<User> {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== ADMIN_EMAIL) {
    throw new Error('Access denied. Only the authorized admin email can open the Admin Portal.');
  }
  const result = await signInWithEmailAndPassword(auth, normalizedEmail, password);
  if (result.user.email?.toLowerCase() !== ADMIN_EMAIL) {
    await signOut(auth);
    throw new Error('Access denied. Only the authorized admin email can open the Admin Portal.');
  }
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

// --- Firestore Data Access ---
export async function ensureUserProfile(user: User): Promise<UserProfileRecord> {
  const ref = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfileRecord;
    }
    const displayName = (user.displayName || user.email?.split('@')[0] || 'Client')
      .trim()
      .slice(0, LIMITS.DISPLAY_NAME_MAX);
    const email = (user.email || '').trim().slice(0, LIMITS.EMAIL_MAX);
    const payload: Record<string, unknown> = {
      uid: user.uid,
      displayName,
      email,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (user.photoURL && user.photoURL.length <= 500) {
      payload.photoURL = user.photoURL;
    }
    await setDoc(ref, payload);
    const created = await getDoc(ref);
    return created.data() as UserProfileRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: { displayName: string; companyName?: string; phone?: string }
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const payload: Record<string, unknown> = {
    displayName: updates.displayName.trim().slice(0, LIMITS.DISPLAY_NAME_MAX),
    updatedAt: serverTimestamp(),
  };
  if (typeof updates.companyName === 'string') {
    payload.companyName = updates.companyName.trim().slice(0, 120);
  }
  if (typeof updates.phone === 'string') {
    payload.phone = updates.phone.trim().slice(0, LIMITS.PHONE_MAX);
  }
  try {
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function checkIsAdminRecord(user: User): Promise<boolean> {
  if (!user.emailVerified) return false;
  return user.email?.toLowerCase() === ADMIN_EMAIL;
}

export async function createInquiry(
  ownerUid: string,
  input: {
    fullName: string;
    email: string;
    phone: string;
    businessName: string;
    service: string;
    packagePlan?: string;
    message: string;
  }
): Promise<string> {
  const id = generateDocId('inq');
  const path = `inquiries/${id}`;
  const payload: Record<string, unknown> = {
    ownerUid,
    fullName: input.fullName.trim().slice(0, LIMITS.DISPLAY_NAME_MAX),
    email: input.email.trim().slice(0, LIMITS.EMAIL_MAX),
    phone: input.phone.trim().slice(0, LIMITS.PHONE_MAX),
    businessName: input.businessName.trim().slice(0, LIMITS.BUSINESS_NAME_MAX),
    service: input.service.trim().slice(0, LIMITS.SERVICE_MAX),
    message: input.message.trim().slice(0, LIMITS.MESSAGE_MAX),
    status: 'new',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (input.packagePlan && input.packagePlan.trim().length > 0) {
    payload.packagePlan = input.packagePlan.trim().slice(0, LIMITS.PACKAGE_PLAN_MAX);
  }
  try {
    await setDoc(doc(db, 'inquiries', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyInquiries(uid: string): Promise<InquiryRecord[]> {
  const path = 'inquiries';
  try {
    const q = query(
      collection(db, path),
      where('ownerUid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllInquiriesAdmin(): Promise<InquiryRecord[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateInquiryAdmin(
  inquiryId: string,
  status: InquiryStatus,
  adminNote: string
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
      adminNote: adminNote.trim().slice(0, LIMITS.ADMIN_NOTE_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function addClientNoteToInquiry(inquiryId: string, clientNote: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      clientNote: clientNote.trim().slice(0, LIMITS.CLIENT_NOTE_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelClientInquiry(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryAdmin(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchSavedPackages(uid: string): Promise<SavedPackageRecord[]> {
  const path = `users/${uid}/savedPackages`;
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SavedPackageRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function savePackage(
  uid: string,
  item: { itemId: string; title: string; category: 'pricing' | 'service'; priceLabel?: string }
): Promise<void> {
  const safeId = item.itemId.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 80);
  const path = `users/${uid}/savedPackages/${safeId}`;
  const payload: Record<string, unknown> = {
    ownerUid: uid,
    itemId: safeId,
    title: item.title.trim().slice(0, 120),
    category: item.category,
    createdAt: serverTimestamp(),
  };
  if (item.priceLabel) {
    payload.priceLabel = item.priceLabel.trim().slice(0, 60);
  }
  try {
    await setDoc(doc(db, 'users', uid, 'savedPackages', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeSavedPackage(uid: string, itemId: string): Promise<void> {
  const safeId = itemId.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 80);
  const path = `users/${uid}/savedPackages/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'savedPackages', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPortfolioItems(): Promise<PortfolioItemRecord[]> {
  const path = 'portfolioItems';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PortfolioItemRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createPortfolioItem(
  adminUid: string,
  input: {
    title: string;
    category: PortfolioItemRecord['category'];
    description: string;
    deliverables?: string;
    isSample: boolean;
  }
): Promise<string> {
  const id = generateDocId('pf');
  const path = `portfolioItems/${id}`;
  const payload: Record<string, unknown> = {
    title: input.title.trim().slice(0, LIMITS.PORTFOLIO_TITLE_MAX),
    category: input.category,
    description: input.description.trim().slice(0, LIMITS.PORTFOLIO_DESC_MAX),
    isSample: input.isSample,
    createdBy: adminUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (input.deliverables && input.deliverables.trim().length > 0) {
    payload.deliverables = input.deliverables.trim().slice(0, LIMITS.PORTFOLIO_DELIV_MAX);
  }
  try {
    await setDoc(doc(db, 'portfolioItems', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deletePortfolioItem(itemId: string): Promise<void> {
  const path = `portfolioItems/${itemId}`;
  try {
    await deleteDoc(doc(db, 'portfolioItems', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
