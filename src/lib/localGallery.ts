// Local gallery loader using Vite's import.meta.glob
// Place your files under: src/assets/localGallery/YYYY-MM-DD/
// Supported media: images (png,jpg,jpeg,webp,gif), videos (mp4,webm)

export type LocalMediaType = 'photo' | 'video';

export interface LocalGalleryItem {
  id: string;
  title: string;
  description: string;
  mediaUrl: string;
  mediaType: LocalMediaType;
  category: 'events' | 'students' | 'campus' | 'activities';
  uploadedBy: string;
  uploadedAt: string; // ISO string
  tags: string[];
  media?: Array<{ url: string; type: LocalMediaType; alt?: string }>
}

// Eagerly import as URLs so values are string paths we can use in <img src>
// Key shape example: '../assets/localGallery/2025-08-20/pic1.jpg'
// Import both images and videos
const allAssets = import.meta.glob('../assets/localGallery/**/*.{png,jpg,jpeg,webp,gif,heic,HEIC,mp4,webm,mov}', {
  eager: true,
  as: 'url',
}) as Record<string, string>;

function inferTypeFromExt(path: string): LocalMediaType {
  const lower = path.toLowerCase();
  if (lower.endsWith('.mp4') || lower.endsWith('.webm') || lower.endsWith('.mov')) {
    return 'video';
  }
  return 'photo';
}

function fileNameFromPath(path: string): string {
  const parts = path.split('/');
  return parts[parts.length - 1] || 'media';
}

function getFixedLocalMediaDate(): string | null {
  try {
    const env = (import.meta as unknown as { env?: Record<string, string> }).env as Record<string, string> | undefined;
    const raw = env?.VITE_LOCAL_MEDIA_FIXED_DATE || '';
    if (!raw) return null;
    // Expect YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    console.warn('[localGallery] Ignoring invalid VITE_LOCAL_MEDIA_FIXED_DATE:', raw);
    return null;
  } catch {
    return null;
  }
}

// Load all media that live under a directory named exactly the provided date (YYYY-MM-DD)
export async function getLocalGalleryByDate(dateISO: string): Promise<LocalGalleryItem[]> {
  if (!dateISO) return [];
  const dirFragment = `/localGallery/${dateISO}/`;

  const entries = Object.entries(allAssets)
    .filter(([key]) => key.includes(dirFragment));

  const items: LocalGalleryItem[] = entries.map(([key, url], idx) => {
    const type = inferTypeFromExt(url);
    const title = dateISO; // Title should be the date per requirement
    const id = `local-${dateISO}-${idx}`;
    const media = [{ url, type, alt: title }];
    return {
      id,
      title,
      description: '',
      mediaUrl: url,
      mediaType: type,
      category: 'activities',
      uploadedBy: 'Local',
      uploadedAt: new Date(dateISO).toISOString(),
      tags: [],
      media,
    };
  });

  // Sort by filename to keep it stable
  items.sort((a, b) => a.title.localeCompare(b.title));
  return items;
}

interface LocalMediaMetadata {
  date?: string;
  title?: string;
  description?: string;
}

// Get metadata for a file from metadata.json if available
async function getLocalMediaMetadata(filePath: string): Promise<LocalMediaMetadata | null> {
  try {
    const metadata = await import('../assets/localGallery/metadata.json');
    const fileName = fileNameFromPath(filePath);
    const fileMetadata = metadata.files?.[fileName];
    
    if (fileMetadata) {
      return {
        date: fileMetadata.date && /^\d{4}-\d{2}-\d{2}$/.test(fileMetadata.date) ? fileMetadata.date : undefined,
        title: fileMetadata.title || undefined,
        description: fileMetadata.description || undefined
      };
    }
    return null;
  } catch (err) {
    console.warn('Failed to load metadata:', err);
    return null;
  }
}

// Load all local images under src/assets/localGallery, using the parent folder name (YYYY-MM-DD)
// as the item's title and uploadedAt date, or custom date from metadata.json if available
export async function getAllLocalGallery(): Promise<LocalGalleryItem[]> {
  const items: LocalGalleryItem[] = [];
  const dateRegex = /\/localGallery\/(\d{4}-\d{2}-\d{2})\//;
  const fixed = getFixedLocalMediaDate();
  let idx = 0;
  for (const [key, url] of Object.entries(allAssets)) {
    // Get metadata for the file
    const metadata = await getLocalMediaMetadata(key);
    const match = key.match(dateRegex);
    const dateStr = metadata?.date || fixed || match?.[1] || new Date().toISOString().slice(0, 10);
    const type = inferTypeFromExt(url);
    const fileName = fileNameFromPath(key);
    const title = metadata?.title || dateStr; // Use custom title if available, fallback to date
    const description = metadata?.description || ''; // Use custom description if available
    const id = `local-${dateStr}-${idx++}`;
    const media = [{ url, type, alt: title }];
    items.push({
      id,
      title,
      description,
      mediaUrl: url,
      mediaType: type,
      category: 'activities',
      uploadedBy: 'Local',
      uploadedAt: new Date(dateStr).toISOString(),
      tags: [],
      media,
    });
  }
  // Sort by uploadedAt desc, then by URL to stabilize
  items.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime() || a.mediaUrl.localeCompare(b.mediaUrl));
  return items;
}
