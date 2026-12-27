import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { LIMITS } from './firebase';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const SUPABASE_KEY =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  '';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

let client: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return client;
}

export interface SupabaseInquiryPayload {
  client_ref: string;
  full_name: string;
  email: string;
  phone: string;
  business_name: string;
  service: string;
  package_plan: string | null;
  message: string;
  source: 'contact_form';
  firebase_uid: string | null;
  status: 'new';
}

const PENDING_QUEUE_KEY = 'hower_pending_supabase_inquiries';
const MAX_QUEUE_SIZE = 50;

export function generateClientRef(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `hc-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function buildSupabaseInquiryPayload(input: {
  clientRef?: string;
  fullName: string;
  email: string;
  phone: string;
  businessName: string;
  service: string;
  packagePlan?: string;
  message: string;
  firebaseUid?: string | null;
}): SupabaseInquiryPayload {
  return {
    client_ref: (input.clientRef || generateClientRef()).slice(0, 80),
    full_name: input.fullName.trim().slice(0, LIMITS.DISPLAY_NAME_MAX),
    email: input.email.trim().toLowerCase().slice(0, LIMITS.EMAIL_MAX),
    phone: input.phone.trim().slice(0, LIMITS.PHONE_MAX),
    business_name: input.businessName.trim().slice(0, LIMITS.BUSINESS_NAME_MAX),
    service: input.service.trim().slice(0, LIMITS.SERVICE_MAX),
    package_plan: input.packagePlan?.trim()
      ? input.packagePlan.trim().slice(0, LIMITS.PACKAGE_PLAN_MAX)
      : null,
    message: input.message.trim().slice(0, LIMITS.MESSAGE_MAX),
    source: 'contact_form',
    firebase_uid: input.firebaseUid || null,
    status: 'new',
  };
}

function readQueue(): SupabaseInquiryPayload[] {
  try {
    const raw = window.localStorage.getItem(PENDING_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SupabaseInquiryPayload[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(items: SupabaseInquiryPayload[]): void {
  try {
    const bounded = items.slice(-MAX_QUEUE_SIZE);
    if (bounded.length === 0) {
      window.localStorage.removeItem(PENDING_QUEUE_KEY);
    } else {
      window.localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(bounded));
    }
  } catch {
    // Ignore storage quota errors safely
  }
}

export function getPendingSupabaseQueueCount(): number {
  if (typeof window === 'undefined') return 0;
  return readQueue().length;
}

export function enqueuePendingInquiry(payload: SupabaseInquiryPayload): void {
  const current = readQueue();
  if (current.some((item) => item.client_ref === payload.client_ref)) return;
  writeQueue([...current, payload]);
}

export interface SaveSupabaseResult {
  saved: boolean;
  queued: boolean;
  notConfigured: boolean;
  error?: string;
}

export async function saveInquiryToSupabase(
  payload: SupabaseInquiryPayload,
  queueOnFailure = true
): Promise<SaveSupabaseResult> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    if (queueOnFailure) {
      enqueuePendingInquiry(payload);
    }
    return {
      saved: false,
      queued: queueOnFailure,
      notConfigured: true,
      error: 'Supabase environment variables are not configured yet.',
    };
  }

  try {
    // Plain INSERT works cleanly with an INSERT-only RLS policy (no SELECT permission needed).
    // If a retry hits unique violation 23505 on client_ref, the query is already safely saved.
    const { error } = await supabase.from('inquiries').insert(payload);

    if (error && error.code !== '23505') {
      if (queueOnFailure) {
        enqueuePendingInquiry(payload);
      }
      return {
        saved: false,
        queued: queueOnFailure,
        notConfigured: false,
        error: error.message,
      };
    }

    return {
      saved: true,
      queued: false,
      notConfigured: false,
    };
  } catch (err) {
    if (queueOnFailure) {
      enqueuePendingInquiry(payload);
    }
    return {
      saved: false,
      queued: queueOnFailure,
      notConfigured: false,
      error: err instanceof Error ? err.message : 'Network error saving to Supabase.',
    };
  }
}

let flushInFlight = false;

export async function flushPendingSupabaseInquiries(): Promise<number> {
  if (flushInFlight || !isSupabaseConfigured || typeof window === 'undefined') {
    return 0;
  }
  const queue = readQueue();
  if (queue.length === 0) return 0;

  flushInFlight = true;
  try {
    const remaining: SupabaseInquiryPayload[] = [];
    let syncedCount = 0;

    for (const item of queue) {
      const result = await saveInquiryToSupabase(item, false);
      if (result.saved) {
        syncedCount += 1;
      } else {
        remaining.push(item);
      }
    }

    writeQueue(remaining);
    return syncedCount;
  } finally {
    flushInFlight = false;
  }
}
