import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Persistence layer for Hearth & Hive.
 *
 * Uses Supabase when NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY
 * are set (see .env.local). Otherwise falls back to localStorage so the
 * demo works immediately with zero setup.
 *
 * Supabase tables needed (created once):
 *   program_submissions (id text pk, data jsonb, status text default 'pending', created_at timestamptz default now())
 *   match_requests      (id text pk, data jsonb, status text default 'pending', created_at timestamptz default now())
 *   reviews             (id text pk, program_id text, data jsonb, created_at timestamptz default now())
 *   waitlist            (id text pk, data jsonb, created_at timestamptz default now())
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export function isSupabaseActive() {
  return supabase !== null;
}

const PREFIX = 'hearthhive_';

const LS_KEYS = {
  submissions: PREFIX + 'program_submissions',
  matchRequests: PREFIX + 'match_requests',
  reviews: PREFIX + 'reviews',
  waitlist: PREFIX + 'waitlist',
} as const;

function readLS<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeLS<T>(key: string, items: T[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    /* storage full or blocked — non-fatal */
  }
}

/* ------------------------------------------------------------------ */
/* Program submissions                                                 */
/* ------------------------------------------------------------------ */

export interface ProgramSubmission {
  id: string;
  name: string;
  type: string;
  city: string;
  neuroSupports: string;
  description: string;
  email: string;
  status: 'pending' | 'published' | 'rejected';
  createdAt: string;
}

export async function saveProgramSubmission(
  sub: Omit<ProgramSubmission, 'id' | 'status' | 'createdAt'>
): Promise<ProgramSubmission> {
  const record: ProgramSubmission = {
    ...sub,
    id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  if (supabase) {
    await supabase.from('program_submissions').insert({ id: record.id, data: record });
  } else {
    const all = readLS<ProgramSubmission>(LS_KEYS.submissions);
    all.push(record);
    writeLS(LS_KEYS.submissions, all);
  }
  return record;
}

export async function getSubmissions(): Promise<ProgramSubmission[]> {
  if (supabase) {
    const { data } = await supabase
      .from('program_submissions')
      .select('data, status, created_at')
      .order('created_at', { ascending: false });
    return (data ?? []) as unknown as ProgramSubmission[];
  }
  return readLS<ProgramSubmission>(LS_KEYS.submissions);
}

/* ------------------------------------------------------------------ */
/* Match requests                                                      */
/* ------------------------------------------------------------------ */

export interface MatchRequestRecord {
  id: string;
  data: unknown;
  status: 'pending' | 'matched' | 'contacted' | 'closed';
  createdAt: string;
}

export async function saveMatchRequest(
  id: string,
  data: unknown
): Promise<void> {
  const record: MatchRequestRecord = {
    id,
    data,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  if (supabase) {
    await supabase.from('match_requests').upsert({ id, data: record.data, status: 'pending' });
  } else {
    const all = readLS<MatchRequestRecord>(LS_KEYS.matchRequests);
    all.push(record);
    writeLS(LS_KEYS.matchRequests, all);
  }
}

/* ------------------------------------------------------------------ */
/* Reviews                                                             */
/* ------------------------------------------------------------------ */

export interface Review {
  id: string;
  programId: string;
  parentName: string;
  rating: number; // 1-5
  text: string;
  createdAt: string;
}

export async function addReview(review: Omit<Review, 'id' | 'createdAt'>): Promise<Review> {
  const record: Review = {
    ...review,
    id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  if (supabase) {
    await supabase.from('reviews').insert({ id: record.id, program_id: review.programId, data: record });
  } else {
    const all = readLS<Review>(LS_KEYS.reviews);
    all.push(record);
    writeLS(LS_KEYS.reviews, all);
  }
  return record;
}

export async function getReviews(programId: string): Promise<Review[]> {
  if (supabase) {
    const { data } = await supabase
      .from('reviews')
      .select('data')
      .eq('program_id', programId)
      .order('created_at', { ascending: false });
    return ((data ?? []) as { data: Review }[]).map(r => r.data);
  }
  return readLS<Review>(LS_KEYS.reviews).filter(r => r.programId === programId);
}

/* ------------------------------------------------------------------ */
/* Waitlist (new specialists / scarce matches)                         */
/* ------------------------------------------------------------------ */

export interface WaitlistEntry {
  id: string;
  email: string;
  city: string;
  needs: string[];
  services: string[];
  createdAt: string;
}

export async function joinWaitlist(
  entry: Omit<WaitlistEntry, 'id' | 'createdAt'>
): Promise<WaitlistEntry> {
  const record: WaitlistEntry = {
    ...entry,
    id: `wl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };
  if (supabase) {
    await supabase.from('waitlist').insert({ id: record.id, data: record });
  } else {
    const all = readLS<WaitlistEntry>(LS_KEYS.waitlist);
    all.push(record);
    writeLS(LS_KEYS.waitlist, all);
  }
  return record;
}
