export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  mediaUrl: string;
  storageKey?: string;
  mediaType: 'photo' | 'video';
  category: 'events' | 'students' | 'campus' | 'activities';
  uploadedBy: string;
  uploadedAt: string;
  tags: string[];
  isGlobal?: boolean;
  media?: Array<{
    url: string;
    type: 'photo' | 'video';
    storageKey?: string;
    alt?: string;
  }>;
}
