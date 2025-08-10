import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = (import.meta as any).env?.VITE_SUPABASE_URL as string | undefined;
const anonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string | undefined;

if (!url || !anonKey) {
  // eslint-disable-next-line no-console
  console.warn('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Uploads will fail.');
}

export const supabase: SupabaseClient = createClient(url || '', anonKey || '');

export function getBucket(): string {
  return ((import.meta as any).env?.VITE_SUPABASE_BUCKET as string | undefined) || 'media';
}

