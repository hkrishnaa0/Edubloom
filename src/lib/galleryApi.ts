import { supabase, getBucket } from '@/lib/supabase';

export interface UploadResult { url: string; id?: string; key?: string; expiresIn?: number }

const DEFAULT_SIGNED_SECONDS = Number((import.meta as any).env?.VITE_SUPABASE_SIGNED_TTL || 3600);

export async function uploadMedia(file: File, opts?: { institutionId?: string }): Promise<UploadResult> {
  const bucket = getBucket();
  const folder = opts?.institutionId || 'global';
  const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, '_');
  const key = `gallery/${folder}/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage.from(bucket).upload(key, file, { contentType: file.type || undefined, upsert: false });
  if (error) throw new Error(error.message || 'Upload failed');
  const { data, error: signErr } = await supabase.storage.from(bucket).createSignedUrl(key, DEFAULT_SIGNED_SECONDS);
  if (signErr) throw new Error(signErr.message || 'Failed to sign URL');
  const url = data?.signedUrl || '';
  return { url, id: key, key, expiresIn: DEFAULT_SIGNED_SECONDS };
}

export async function deleteMedia(key?: string): Promise<boolean> {
  if (!key) return false;
  const bucket = getBucket();
  const { error } = await supabase.storage.from(bucket).remove([key]);
  return !error;
}

export async function getSignedUrl(key: string, expiresInSec: number = DEFAULT_SIGNED_SECONDS): Promise<string> {
  const bucket = getBucket();
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(key, expiresInSec);
  if (error) throw new Error(error.message || 'Failed to sign URL');
  return data?.signedUrl || '';
}
