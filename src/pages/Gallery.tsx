import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
// Tags removed: Badge no longer used here
import {
  Image as ImageIcon,
  Plus,
  Upload,
  Search,
  Loader2
} from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import {
  getGalleryItems as getGalleryFs,
  addGalleryItem as addGalleryFs,
  deleteGalleryItem as deleteGalleryFs,
  updateGalleryItem as updateGalleryFs,
  getMediaFiles,
  uploadGlobalMedia,
  deleteMediaFile,
} from '@/lib/firestoreService';
import { uploadMedia, deleteMedia } from '@/lib/galleryApi';
import { getSignedUrl } from '@/lib/galleryApi';
import { useLanguage } from '@/contexts/LanguageContext';
import { getAllLocalGallery } from '@/lib/localGallery';
import { GalleryItem } from '@/types/gallery';
import GalleryLightbox from '@/components/GalleryLightbox';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export const Gallery: React.FC = () => {
  const { user } = useAuth();
  const { t, language, speakText } = useLanguage();
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [displayUrls, setDisplayUrls] = useState<Record<string, string>>({});
  const [filteredItems, setFilteredItems] = useState<GalleryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  // Lightbox state
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  type Slide = { id: string; url: string; type: 'photo' | 'video'; item: GalleryItem };
  const [pendingDeleteSlide, setPendingDeleteSlide] = useState<Slide | null>(null);
  const [uploadData, setUploadData] = useState({
    title: '',
    description: '',
    category: 'events' as GalleryItem['category'],
    files: [] as File[],
    isGlobal: false,
    tags: '' as string,
  });

  const BATCH_SIZE = 20;
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount]
  );

  const slides = useMemo(() => {
    const arr: { id: string; url: string; type: 'photo' | 'video'; item: GalleryItem }[] = [];
    visibleItems.forEach((item) => {
      if (item.media && Array.isArray(item.media) && item.media.length) {
        item.media.forEach((m, idx) => {
          const key = `${item.id}:${idx}`;
          const url = m.storageKey ? (displayUrls[key] || m.url) : m.url;
          arr.push({ id: key, url, type: m.type, item });
        });
      } else {
        const url = item.storageKey ? (displayUrls[item.id] || item.mediaUrl) : item.mediaUrl;
        arr.push({ id: item.id, url, type: item.mediaType, item });
      }
    });
    return arr;
  }, [visibleItems, displayUrls]);

  useEffect(() => {
    loadGalleryItems();
  }, [user?.institutionId]);

  useEffect(() => {
    filterItems();
  }, [galleryItems, searchTerm, selectedCategory]);

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [filteredItems]);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, filteredItems.length));
      }
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, [filteredItems, visibleCount]);

  useEffect(() => {
    const need = visibleItems.filter((it) => {
      if (it.media && Array.isArray(it.media) && it.media.length) {
        return it.media.some(
          (m, idx) =>
            m.storageKey &&
            !m.storageKey.startsWith('global-media/') &&
            !displayUrls[`${it.id}:${idx}`]
        );
      }
      return it.storageKey && !it.storageKey.startsWith('global-media/') && !displayUrls[it.id];
    });
    if (need.length) {
      resolveSignedUrls(need).catch(() => {});
    }
  }, [visibleItems]);

  const loadGalleryItems = async () => {
    setIsLoading(true);
    try {
      // Remote media (institution-specific plus global via getMediaFiles)
      const mediaFiles = await getMediaFiles(user?.institutionId, true);
      const remoteItems: GalleryItem[] = mediaFiles.map((media: any) => ({
        id: media.id,
        title: media.fileName || media.originalName || 'Untitled',
        description: media.description || '',
        mediaUrl: media.url,
        storageKey: media.storageKey,
        mediaType: media.type === 'image' ? 'photo' : 'video',
        category: media.category || 'activities',
        uploadedBy: media.uploaderName || 'Unknown',
        uploadedAt: media.createdAt,
        tags: media.tags || [],
        isGlobal: media.isGlobal || false,
        media: [{
          url: media.url,
          type: media.type === 'image' ? 'photo' : 'video',
          storageKey: media.storageKey,
          alt: media.fileName
        }]
      }));

      // Legacy gallery items
      const legacyItems = await getGalleryFs(user?.institutionId);
      const serverItems = [...remoteItems, ...(legacyItems as unknown as GalleryItem[])];

      // Local media (visible to all users)
      const localItems = await getAllLocalGallery();

      const allItems = [...localItems as unknown as GalleryItem[], ...serverItems];
      const sortedItems = allItems.sort(
        (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
      );

      setGalleryItems(sortedItems);
    } finally {
      setIsLoading(false);
    }
  };

  async function resolveSignedUrls(items: GalleryItem[]) {
    const tasks: Promise<[string, string]>[] = [];
    for (const it of items) {
      if (it.media && Array.isArray(it.media) && it.media.length) {
        it.media.forEach((m, idx) => {
          // Skip Firebase Storage URLs (global media) - they're already proper download URLs
          if (m.storageKey && !m.storageKey.startsWith('global-media/')) {
            tasks.push(
              getSignedUrl(m.storageKey)
                .then((url) => [`${it.id}:${idx}`, url] as [string, string])
                .catch(() => [`${it.id}:${idx}`, m.url] as [string, string])
            );
          }
        });
      } else if (it.storageKey && !it.storageKey.startsWith('global-media/')) {
        // Skip Firebase Storage URLs (global media) - they're already proper download URLs
        tasks.push(
          getSignedUrl(it.storageKey)
            .then((url) => [it.id, url] as [string, string])
            .catch(() => [it.id, it.mediaUrl || ''] as [string, string])
        );
      }
    }
    if (tasks.length === 0) return;
    const results = await Promise.all(tasks);
    setDisplayUrls((prev) => {
      const map = { ...prev };
      for (const [key, url] of results) {
        map[key] = url;
      }
      return map;
    });
  }

  // Periodically refresh signed URLs for currently visible server items (TTL/2)
  useEffect(() => {
    const ttlSec = Number((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_SIGNED_TTL || 3600);
    const intervalMs = Math.max(30000, Math.floor((ttlSec * 1000) / 2));
    if (!visibleItems.length) return;
    const id = setInterval(() => {
      const serverItemsOnly = visibleItems.filter((it) => !!it.storageKey || (it.media?.some((m) => m.storageKey)));
      resolveSignedUrls(serverItemsOnly).catch(() => {});
    }, intervalMs);
    return () => clearInterval(id);
  }, [visibleItems]);

  const filterItems = () => {
    let filtered = galleryItems;

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    filtered = filtered.slice().sort((a, b) =>
      new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
    );

    setFilteredItems(filtered);
  };

  // using speakText from LanguageContext

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      if (!uploadData.files || uploadData.files.length === 0) {
        throw new Error('No file selected');
      }
      const uploadedAssets = await Promise.all(uploadData.files.map(async (file) => {
        const result = await uploadMedia(file, { institutionId: user?.institutionId });
        const type = file.type.startsWith('video') ? 'video' : 'photo';
        return { url: result.url, storageKey: result.key || result.id, type } as any;
      }));
      const first = uploadedAssets[0];
      const newItem: GalleryItem = {
        id: '', // This will be set by the addGalleryFs function
        title: uploadData.title,
        description: uploadData.description,
        mediaUrl: first?.url || '',
        storageKey: first?.storageKey,
        mediaType: first?.type || 'photo',
        media: uploadedAssets,
        category: uploadData.category,
        uploadedBy: user?.name || 'Unknown',
        uploadedAt: new Date().toISOString(),
        tags: uploadData.tags ? uploadData.tags.split(',').map(tag => tag.trim()) : [],
        isGlobal: uploadData.isGlobal,
      };
      // Use the new uploadGlobalMedia function for global uploads, otherwise use existing flow
      if (user?.role === 'abs-admin' && uploadData.isGlobal) {
        // Upload as global media using the new system
        for (const file of uploadData.files) {
          await uploadGlobalMedia(file, user.uid);
        }
      } else {
        // Use existing gallery system for local uploads
        await addGalleryFs(
          newItem,
          user?.institutionId,
          false, // Never global for non-admin users
        );
      }
      await loadGalleryItems();
      toast({
        title: t('success'),
        description: t('mediaUploadedSuccessfully'),
      });
      setIsUploadDialogOpen(false);
      setUploadData({
        title: '',
        description: '',
        category: 'events',
        files: [],
        isGlobal: false,
        tags: '',
      });
      speakText(t('mediaUploadedSuccessfully'));
      } catch (error: unknown) {
        const code: string | undefined = (error as { code?: string })?.code;
      let detail = '';
      switch (code) {
        case 'storage/unauthenticated':
          detail = 'Not signed in. Please log in.';
          break;
        case 'storage/unauthorized':
          detail = 'Permission denied by Storage rules. Check rules for write access.';
          break;
        case 'storage/quota-exceeded':
          detail = 'Project Storage quota exceeded.';
          break;
        case 'storage/invalid-argument':
          detail = 'Invalid request. Verify bucket configuration.';
          break;
        case 'storage/retry-limit-exceeded':
          detail = 'Network issue. Please retry.';
          break;
        default:
          detail = error instanceof Error ? error.message : t('failedToUploadMedia');
      }
      const baseDesc = t('failedToUploadMedia');
      const extra = [code, detail].filter(Boolean).join(' — ');
      console.error('Upload failed:', { code, error });
      toast({
        title: t('error'),
        description: extra ? `${baseDesc}: ${extra}` : baseDesc,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const canDeleteItem = (item: GalleryItem) => {
    // Local items are read-only
    if (item.uploadedBy === 'Local') return false;
    const canDelete = (user?.role === 'abs-admin' || user?.role === 'institute');
    if (!canDelete) return false;
    
    // Only abs-admin can delete global media
    if (item.isGlobal || (item.storageKey && item.storageKey.startsWith('global-media/'))) {
      return user?.role === 'abs-admin';
    }
    
    // Institute and teachers can delete their own institution's media
    return user?.role === 'abs-admin' || user?.role === 'institute';
  };

  const handleDelete = async (item: GalleryItem) => {
    if (!canDeleteItem(item)) {
      const isGlobalMedia = item.isGlobal || (item.storageKey && item.storageKey.startsWith('global-media/'));
      toast({
        title: t('permissionDenied'),
        description: isGlobalMedia 
          ? (language === 'en' ? 'Only administrators can delete global media' : 'உலகளாவிய ஊடகத்தை நிர்வாகிகள் மட்டுமே நீக்க முடியும்')
          : t('noAccessToDelete'),
        variant: 'destructive',
      });
      return;
    }
    try {
      // Handle different types of media deletion
      const keys: (string | undefined)[] = [];
      if (Array.isArray(item.media) && item.media.length) {
        keys.push(...item.media.map((m) => m.storageKey));
      } else if (item.storageKey) {
        keys.push(item.storageKey);
      }
      
      // Delete media files from appropriate storage
      for (const key of keys) {
        if (!key) continue;
        
        // Check if it's a global media file (Firebase Storage)
        if (key.startsWith('global-media/')) {
          // Delete from Firebase Storage and media collection
          const success = await deleteMediaFile(item.id, key);
          if (!success) {
            toast({
              title: t('error'),
              description: t('failedToDeleteMedia'),
              variant: 'destructive',
            });
            return;
          }
        } else {
          // Delete from Supabase storage
          const ok = await deleteMedia(key);
          if (!ok) {
            toast({
              title: t('error'),
              description: t('failedToDeleteMedia'),
              variant: 'destructive',
            });
            return;
          }
        }
      }
      
      // Delete from legacy gallery collection if it exists there
      try {
        await deleteGalleryFs(item.id);
      } catch (err) {
        // Item might not exist in gallery collection, which is fine
        console.log('Item not found in gallery collection, skipping');
      }
      
      await loadGalleryItems();
      toast({
        title: t('success'),
        description: t('mediaDeletedSuccessfully'),
      });
      speakText(t('mediaDeletedSuccessfully'));
      setIsViewOpen(false);
    } catch (err) {
      console.error('Delete error:', err);
      toast({
        title: t('error'),
        description: t('failedToDeleteMedia'),
        variant: 'destructive',
      });
    }
  };

  // Delete only the currently viewed slide (media entry), preserving other media in legacy items
  const handleDeleteSlide = (slide: Slide) => {
    setPendingDeleteSlide(slide);
  };

  const performDeleteSlide = async (slide: Slide) => {
    const item = slide.item;
    if (!canDeleteItem(item)) {
      const isGlobalMedia = item.isGlobal || (item.storageKey && item.storageKey.startsWith('global-media/'));
      toast({
        title: t('permissionDenied'),
        description: isGlobalMedia
          ? (language === 'en' ? 'Only administrators can delete global media' : t('noAccessToDelete'))
          : t('noAccessToDelete'),
        variant: 'destructive',
      });
      return;
    }
    try {
      // Determine which media index this slide represents
      const parts = String(slide.id).split(':');
      const mediaIndex = parts.length > 1 ? Number(parts[1]) : 0;

      // Resolve the specific storage key for this slide
      const mediaArray = Array.isArray(item.media) ? item.media : undefined;
      const mediaEntry = mediaArray && mediaArray[mediaIndex] ? mediaArray[mediaIndex] : undefined;
      const mediaKey = mediaEntry?.storageKey ?? item.storageKey;

      // Handle global media (stored in Firestore 'media' collection and Firebase Storage)
      const isGlobal = item.isGlobal || (mediaKey && mediaKey.startsWith('global-media/'));
      if (isGlobal) {
        const ok = await deleteMediaFile(item.id, mediaKey);
        if (!ok) throw new Error('Failed to delete media file');
      } else {
        // Supabase-backed storage
        if (mediaKey) {
          const ok = await deleteMedia(mediaKey);
          if (!ok) throw new Error('Failed to delete media from storage');
        }

        // If legacy gallery doc with multiple media, remove only this entry
        if (mediaArray && mediaArray.length > 1) {
          const newMedia = mediaArray.filter((_, i) => i !== mediaIndex);
          if (newMedia.length === 0) {
            // If nothing remains, delete the whole gallery item
            await deleteGalleryFs(item.id);
          } else {
            // Update top-level fields to reflect the first remaining media
            const first = newMedia[0];
            await updateGalleryFs(item.id, {
              media: newMedia,
              mediaUrl: first.url,
              mediaType: first.type,
              storageKey: first.storageKey,
            } as any);
          }
        } else {
          // Single media legacy gallery item: delete document
          await deleteGalleryFs(item.id);
        }
      }

      await loadGalleryItems();
      toast({ title: t('success'), description: t('mediaDeletedSuccessfully') });
      speakText(t('mediaDeletedSuccessfully'));
      setIsViewOpen(false);
      setPendingDeleteSlide(null);
    } catch (err) {
      console.error('Delete slide error:', err);
      toast({ title: t('error'), description: t('failedToDeleteMedia'), variant: 'destructive' });
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'events': return t('events');
      case 'students': return t('students');
      case 'campus': return t('campus');
      case 'activities': return t('activities');
      default: return category;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'events': return 'bg-primary text-primary-foreground';
      case 'students': return 'bg-success text-success-foreground';
      case 'campus': return 'bg-secondary text-secondary-foreground';
      case 'activities': return 'bg-warning text-warning-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };
  // Grouping helpers: group by local date (YYYY-MM-DD) and format heading
  const toLocalYMD = (iso: string) => {
    const d = new Date(iso);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const ordinal = (n: number) => {
    const s = ["th", "st", "nd", "rd"];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };
  const formatDayHeading = (iso: string) => {
    const d = new Date(iso);
    if (language === 'ta') {
      return d.toLocaleDateString('ta-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    const dayNum = d.getDate();
    const month = d.toLocaleString('en-US', { month: 'long' });
    const year = d.getFullYear();
    return `${ordinal(dayNum)} ${month} ${year}`;
  };
  const groupByDay = (items: GalleryItem[]) => {
    const map = new Map<string, GalleryItem[]>();
    for (const it of items) {
      const key = toLocalYMD(it.uploadedAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(it);
    }
    // Sort keys desc by date
    const keys = Array.from(map.keys()).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
    return keys.map((k) => ({ key: k, title: formatDayHeading(k), items: map.get(k)! }));
  };
  const openDetail = (item: GalleryItem) => {
    const idx = slides.findIndex((s) => s.item.id === item.id);
    setLightboxIndex(idx >= 0 ? idx : 0);
    setIsViewOpen(true);
  };
  if (isLoading) {
    return (
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-3">
            <div className="h-8 w-8 animate-spin mx-auto border-2 border-primary border-t-transparent rounded-full" />
            <p className="text-muted-foreground">Loading media library...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 md:grid md:grid-cols-[1fr_250px] md:gap-6">
      <div className="space-y-6">
        {/* Enhanced Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <ImageIcon className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold">{t('mediaLibrary')}</h1>
            </div>
            <p className="text-muted-foreground">Explore photos and videos from school activities</p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>{filteredItems.length} items</span>
              {searchTerm && (
                <>
                  <span>•</span>
                  <span>filtered by "{searchTerm}"</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
              <SheetTrigger asChild>
                <Button variant="outline">
                  <Search className="w-4 h-4 mr-2" />
                  Search & Filter
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 sm:w-80">
                <SheetHeader>
                  <SheetTitle>{t('search')}</SheetTitle>
                </SheetHeader>
                <div className="mt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="search">{t('searchImages')}</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="search"
                        placeholder={t('searchNoticesPlaceholder')}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="category-filter">{t('category')}</Label>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory} disabled={isLoading}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t('allCategories')}</SelectItem>
                        <SelectItem value="events">{t('events')}</SelectItem>
                        <SelectItem value="students">{t('students')}</SelectItem>
                        <SelectItem value="campus">{t('campus')}</SelectItem>
                        <SelectItem value="activities">{t('activities')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{t('quickActions')}</Label>
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setSearchTerm('');
                          setSelectedCategory('all');
                        }}
                        disabled={isLoading}
                      >
                        {t('clearFilters')}
                      </Button>
                    </div>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            {user?.role !== 'parent' && (
              <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
                <DialogTrigger asChild>
                  <Button disabled={isLoading}>
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4 mr-2" />
                    )}
                    Upload Media
                  </Button>
                </DialogTrigger>
                <DialogTrigger asChild>
                  <Button
                    variant="primary"
                    size="icon"
                    disabled={isLoading}
                    className="sm:hidden fixed bottom-16 right-4 rounded-full h-14 w-14"
                  >
                    {isLoading ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      <Plus className="h-6 w-6" />
                    )}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-full w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl">
                  <DialogHeader>
                    <DialogTitle>{t('uploadNewMedia')}</DialogTitle>
                    <DialogDescription>{t('addMediaToGallery')}</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleUpload} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">{t('title')} *</Label>
                      <Input
                        id="title"
                        value={uploadData.title}
                        onChange={(e) =>
                          setUploadData((prev) => ({ ...prev, title: e.target.value }))
                        }
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">{t('description')} *</Label>
                      <Input
                        id="description"
                        value={uploadData.description}
                        onChange={(e) =>
                          setUploadData((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="file">{t('mediaFile')}</Label>
                      <Input
                        id="file"
                        type="file"
                        accept="image/*,video/*,.heic,.HEIC"
                        multiple
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          setUploadData((prev) => ({
                            ...prev,
                            files,
                          }));
                        }}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="category">{t('category')} *</Label>
                      <Select
                        value={uploadData.category}
                        onValueChange={(value: GalleryItem['category']) =>
                          setUploadData((prev) => ({ ...prev, category: value }))
                        }
                        disabled={isLoading}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="events">{t('events')}</SelectItem>
                          <SelectItem value="students">{t('students')}</SelectItem>
                          <SelectItem value="campus">{t('campus')}</SelectItem>
                          <SelectItem value="activities">{t('activities')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tags">{t('tagsCommaSeparated')}</Label>
                      <Input
                        id="tags"
                        value={uploadData.tags}
                        onChange={(e) =>
                          setUploadData((prev) => ({ ...prev, tags: e.target.value }))
                        }
                        disabled={isLoading}
                      />
                    </div>
                    {user?.role === 'abs-admin' && (
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="isGlobal"
                          checked={uploadData.isGlobal}
                          onCheckedChange={(checked) =>
                            setUploadData((prev) => ({ ...prev, isGlobal: checked }))
                          }
                          disabled={isLoading}
                        />
                        <Label htmlFor="isGlobal">
                          {language === 'en' ? 'Share globally (visible to all institutions)' : 'உலகளாவிய பகிர்வு (அனைத்து நிறுவனங்களுக்கும் தெரியும்)'}
                        </Label>
                      </div>
                    )}
                    <DialogFooter className="flex flex-col sm:flex-row gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => setIsUploadDialogOpen(false)}
                        disabled={isLoading}
                      >
                        {t('cancel')}
                      </Button>
                      <Button variant="primary" onClick={handleUpload} disabled={isLoading}>
                        {isLoading ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4 mr-2" />
                        )}
                        {t('upload')}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Gallery Grid grouped by day */}
        <section>
          {isLoading ? (
            <Spinner label={t('loading')} size="lg" className="py-12" />
          ) : (
            <div className="space-y-8">
              {groupByDay(visibleItems).map((group) => (
                <div key={group.key} className="space-y-3">
                  <h2 className="text-lg font-semibold">{group.title}</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {group.items.map((item) => {
                      const mediaArray =
                        (item as any).media && Array.isArray((item as any).media)
                          ? ((item as any).media as any[]).map((m: any, idx: number) => ({
                              ...m,
                              url: m.storageKey ? (displayUrls[`${item.id}:${idx}`] || m.url) : m.url,
                            }))
                          : [
                              {
                                url: displayUrls[item.id] || item.mediaUrl,
                                type: item.mediaType,
                                alt: item.title,
                              },
                            ];
                      const thumb = mediaArray[0];
                      return (
                        <Card key={item.id} className="overflow-hidden cursor-pointer" onClick={() => openDetail(item)}>
                          <div className="aspect-square bg-muted flex items-center justify-center">
                            {thumb.type === 'video' ? (
                              <video
                                src={thumb.url}
                                className="h-full w-full object-cover"
                                muted
                                playsInline
                                preload="metadata"
                              />
                            ) : (
                              <img
                                src={thumb.url}
                                alt={thumb.alt || item.title}
                                className="h-full w-full object-cover"
                                loading="lazy"
                              />
                            )}
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ))}
              {visibleCount < filteredItems.length && <div ref={loadMoreRef} className="h-10" />}
            </div>
          )}

          {!isLoading && filteredItems.length === 0 && (
            <div className="text-center py-12">
              <div className="text-muted-foreground flex flex-col items-center space-y-4">
                <ImageIcon className="w-12 h-12 opacity-50" />
                <h3 className="font-medium text-[var(--text-lg)]">
                  {language === 'en' ? 'No media found' : 'ஊடகம் எதுவும் கிடைக்கவில்லை'}
                </h3>
                <p className="text-[var(--text-sm)]">
                  {searchTerm || selectedCategory !== 'all'
                    ? (language === 'en'
                        ? 'Try adjusting your search or filters'
                        : 'உங்கள் தேடல் அல்லது வடிப்பான்களை சரிசெய்ய முயற்சிக்கவும்')
                    : (language === 'en'
                        ? 'No media has been uploaded yet'
                        : 'இன்னும் ஊடகம் பதிவேற்றப்படவில்லை')}
                </p>
              </div>
            </div>
          )}
        </section>
        <GalleryLightbox
          open={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          slides={slides}
          startIndex={lightboxIndex}
          onDeleteSlide={handleDeleteSlide}
          canDeleteSlide={(slide) => canDeleteItem(slide.item)}
        />

        {/* Confirm deletion dialog */}
        <AlertDialog open={!!pendingDeleteSlide} onOpenChange={(o) => { if (!o) setPendingDeleteSlide(null); }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('areYouSure')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('areYouSureDeleteMedia')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
              <AlertDialogAction onClick={() => pendingDeleteSlide && performDeleteSlide(pendingDeleteSlide)}>
                {t('delete')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};
