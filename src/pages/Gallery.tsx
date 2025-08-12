import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button, IconButton } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
// Tags removed: Badge no longer used here
import {
  Image as ImageIcon,
  Plus,
  Upload,
  Download,
  Search,
  Filter,
  Calendar,
  Users,
  GraduationCap,
  Loader2,
  ChevronDown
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
} from '@/lib/firestoreService';
import { uploadMedia, deleteMedia } from '@/lib/galleryApi';
import { getSignedUrl } from '@/lib/galleryApi';
import TimelineMedia from '@/components/TimelineMedia';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { formatDate } from '@/lib/utils';

  interface GalleryItem {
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
}

export const Gallery: React.FC = () => {
  const { user } = useAuth();
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [displayUrls, setDisplayUrls] = useState<Record<string, string>>({});
  const [filteredItems, setFilteredItems] = useState<GalleryItem[]>([]);
  const [visibleCount, setVisibleCount] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  // Removed view dialog / selected item state
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState('en');
  const [uploadData, setUploadData] = useState({
    title: '',
    description: '',
    category: 'events' as GalleryItem['category'],
    files: [] as File[],
    isGlobal: false,
    tags: '' as string,
  });

  useEffect(() => {
    loadGalleryItems();
  }, [user?.institutionId]);

  useEffect(() => {
    filterItems();
    setVisibleCount(10);
  }, [galleryItems, searchTerm, selectedCategory]);

  const loadGalleryItems = async () => {
    setIsLoading(true);
    try {
      const list = await getGalleryFs(user?.institutionId);
      const items = (list as unknown as GalleryItem[]).sort(
        (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
      );
      setGalleryItems(items);
      await resolveSignedUrls(items).catch(() => {});
    } finally {
      setIsLoading(false);
    }
  };

  async function resolveSignedUrls(items: GalleryItem[]) {
    const tasks: Promise<[string, string]>[] = [];
    for (const it of items) {
      if (Array.isArray(it.media) && it.media.length) {
        it.media.forEach((m, idx) => {
          if (m.storageKey) {
            tasks.push(
              getSignedUrl(m.storageKey).then((url) => [`${it.id}:${idx}`, url]).catch(() => [`${it.id}:${idx}`, m.url])
            );
          }
        });
      } else if (it.storageKey) {
        tasks.push(
          getSignedUrl(it.storageKey).then((url) => [it.id, url]).catch(() => [it.id, it.mediaUrl || ''])
        );
      }
    }
    if (tasks.length === 0) return;
    const entries = await Promise.all(tasks);
    setDisplayUrls((prev) => {
      const next = { ...prev } as Record<string, string>;
      for (const [k, v] of entries) next[k] = v;
      return next;
    });
  }

  // Periodically refresh signed URLs for currently loaded items (TTL/2)
    useEffect(() => {
    const ttlSec = Number((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_SIGNED_TTL || 3600);
    const intervalMs = Math.max(30000, Math.floor((ttlSec * 1000) / 2));
    if (!galleryItems.length) return;
    const id = setInterval(() => {
      resolveSignedUrls(galleryItems).catch(() => {});
    }, intervalMs);
    return () => clearInterval(id);
  }, [galleryItems]);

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

  const speakText = (_text: string) => {};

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
        title: uploadData.title,
        description: uploadData.description,
        mediaUrl: first?.url,
        storageKey: first?.storageKey,
        mediaType: first?.type,
        media: uploadedAssets,
        category: uploadData.category,
        uploadedBy: user?.name || 'Unknown',
        uploadedAt: new Date().toISOString(),
        isGlobal: user?.role === 'abs-admin' ? uploadData.isGlobal : false,
      };
      await addGalleryFs(
        newItem,
        user?.institutionId,
        user?.role === 'abs-admin' ? uploadData.isGlobal : false,
      );
      await loadGalleryItems();
      toast({
        title: language === 'en' ? 'Success' : 'வெற்றி',
        description:
          language === 'en'
            ? 'Media uploaded successfully'
            : 'ஊடகம் வெற்றிகரமாக பதிவேற்றப்பட்டது',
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
      speakText(
        language === 'en'
          ? 'Media uploaded successfully'
          : 'ஊடகம் வெற்றிகரமாக பதிவேற்றப்பட்டது',
      );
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
          detail = error?.message || '';
      }
      const baseDesc = language === 'en' ? 'Failed to upload media' : 'ஊடகத்தை பதிவேற்ற முடியவில்லை';
      const extra = [code, detail].filter(Boolean).join(' — ');
      console.error('Upload failed:', { code, error });
      toast({
        title: language === 'en' ? 'Error' : 'பிழை',
        description: extra ? `${baseDesc}: ${extra}` : baseDesc,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const canDelete = user?.role === 'abs-admin' || user?.role === 'institute';

  const handleDelete = async (item: GalleryItem) => {
    if (!canDelete) {
      toast({
        title: language === 'en' ? 'Permission denied' : 'அனுமதி மறுக்கப்பட்டது',
        description: language === 'en' ? 'You do not have access to delete.' : 'நீக்க உங்களுக்கு அனுமதி இல்லை.',
        variant: 'destructive',
      });
      return;
    }
    if (!window.confirm(language === 'en' ? "Are you sure you want to delete this media?" : "இந்த ஊடகத்தை நீக்க விரும்புகிறீர்களா?")) return;
    try {
      // Delete binaries first to avoid orphans
      const keys: (string | undefined)[] = [];
      if (Array.isArray(item.media) && item.media.length) {
        keys.push(...item.media.map((m) => m.storageKey));
      } else if (item.storageKey) {
        keys.push(item.storageKey);
      }
      for (const key of keys) {
        if (!key) continue;
        const ok = await deleteMedia(key);
        if (!ok) {
          toast({
            title: language === 'en' ? 'Error' : 'பிழை',
            description: language === 'en' ? 'Failed to delete file from storage.' : 'கோப்பை சேமிப்பிலிருந்து நீக்க இயலவில்லை.',
            variant: 'destructive',
          });
          return;
        }
      }
      // Then delete Firestore metadata
      await deleteGalleryFs(item.id);
      await loadGalleryItems();
      toast({
        title: language === 'en' ? 'Success' : 'வெற்றி',
        description: language === 'en' ? 'Media deleted successfully' : 'ஊடகம் வெற்றிகரமாக நீக்கப்பட்டது',
      });
      speakText(language === 'en' ? 'Media deleted successfully' : 'ஊடகம் வெற்றிகரமாக நீக்கப்பட்டது');
    } catch (err) {
      toast({
        title: language === 'en' ? 'Error' : 'பிழை',
        description: language === 'en' ? 'Failed to delete media.' : 'ஊடகத்தை நீக்க இயலவில்லை.',
        variant: 'destructive',
      });
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'events': return language === 'en' ? 'Events' : 'நிகழ்வுகள்';
      case 'students': return language === 'en' ? 'Students' : 'மாணவர்கள்';
      case 'campus': return language === 'en' ? 'Campus' : 'வளாகம்';
      case 'activities': return language === 'en' ? 'Activities' : 'செயல்பாடுகள்';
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

  // Virtualizer for the feed (window-based)
  const virtualizer = useWindowVirtualizer({
    count: filteredItems.length,
    estimateSize: () => 420,
    overscan: 8,
  });

  return (
    <div className="p-4 sm:p-6 md:grid md:grid-cols-[1fr_250px] md:gap-6">
      <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 md:gap-4">
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{language === 'en' ? 'Media Library' : 'ஊடக காட்சி'}</h1>
          <p className="text-muted-foreground">
            {filteredItems.length} {language === 'en' ? 'items' : 'உருப்படிகள்'}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <SheetTrigger asChild>
              <Button variant="secondary" className="sm:w-auto">
                <Filter className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">{language === 'en' ? 'Filters' : 'வடிப்பான்கள்'}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 sm:w-80">
              <SheetHeader>
                <SheetTitle>{language === 'en' ? 'Filters' : 'வடிப்பான்கள்'}</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="search">{language === 'en' ? 'Search Images' : 'படங்களைத் தேடுங்கள்'}</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="search"
                      placeholder={language === 'en' ? 'Search by title, description, or tags...' : 'தலைப்பு, விளக்கம் அல்லது குறிச்சொற்களால் தேடுங்கள்...'}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                      disabled={isLoading}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category-filter">{language === 'en' ? 'Category' : 'வகை'}</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory} disabled={isLoading}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{language === 'en' ? 'All Categories' : 'அனைத்து வகைகளும்'}</SelectItem>
                      <SelectItem value="events">{language === 'en' ? 'Events' : 'நிகழ்வுகள்'}</SelectItem>
                      <SelectItem value="students">{language === 'en' ? 'Students' : 'மாணவர்கள்'}</SelectItem>
                      <SelectItem value="campus">{language === 'en' ? 'Campus' : 'வளாகம்'}</SelectItem>
                      <SelectItem value="activities">{language === 'en' ? 'Activities' : 'செயல்பாடுகள்'}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{language === 'en' ? 'Quick Actions' : 'விரைவு செயல்கள்'}</Label>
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
                      {language === 'en' ? 'Clear Filters' : 'வடிப்பான்களை அழிக்கவும்'}
                    </Button>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          {user?.role !== 'parent' && (
            <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="primary" disabled={isLoading} className="hidden sm:inline-flex">
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 mr-2" />
                  )}
                  {language === 'en' ? 'Upload Media' : 'ஊடகத்தை பதிவேற்றவும்'}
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
                  <DialogTitle>
                    {language === 'en' ? 'Upload New Media' : 'புதிய ஊடகத்தை பதிவேற்றவும்'}
                  </DialogTitle>
                  <DialogDescription>
                    {language === 'en'
                      ? 'Add a new media item to the gallery'
                      : 'காட்சிக்கு புதிய ஊடகத்தை சேர்க்கவும்'}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleUpload} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">{language === 'en' ? 'Title' : 'தலைப்பு'} *</Label>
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
                    <Label htmlFor="description">
                      {language === 'en' ? 'Description' : 'விளக்கம்'} *
                    </Label>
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
                    <Label htmlFor="file">
                      {language === 'en' ? 'Media File' : 'ஊடக கோப்பு'}
                    </Label>
                    <Input
                      id="file"
                      type="file"
                      accept="image/*,video/*"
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
                    <Label htmlFor="category">{language === 'en' ? 'Category' : 'வகை'} *</Label>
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
                        <SelectItem value="events">
                          {language === 'en' ? 'Events' : 'நிகழ்வுகள்'}
                        </SelectItem>
                        <SelectItem value="students">
                          {language === 'en' ? 'Students' : 'மாணவர்கள்'}
                        </SelectItem>
                        <SelectItem value="campus">
                          {language === 'en' ? 'Campus' : 'வளாகம்'}
                        </SelectItem>
                        <SelectItem value="activities">
                          {language === 'en' ? 'Activities' : 'செயல்பாடுகள்'}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tags">
                      {language === 'en'
                        ? 'Tags (comma-separated)'
                        : 'குறிச்சொற்கள் (கமா- பிரித்து)'}
                    </Label>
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
                        {language === 'en'
                          ? 'Global content'
                          : 'உலகளாவிய உள்ளடக்கம்'}
                      </Label>
                    </div>
                  )}
                  <DialogFooter className="flex flex-col sm:flex-row gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => setIsUploadDialogOpen(false)}
                      disabled={isLoading}
                    >
                      {language === 'en' ? 'Cancel' : 'ரத்து'}
                    </Button>
                    <Button variant="primary" onClick={handleUpload} disabled={isLoading}>
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4 mr-2" />
                      )}
                      {language === 'en' ? 'Upload' : 'பதிவேற்றவும்'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {/* Gallery List (virtualized) */}
      <section>
          {isLoading ? (
            <Spinner label={language === 'en' ? 'Loading...' : 'ஏற்றுகிறது...'} size="lg" className="py-12" />
          ) : (
            <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
              {virtualizer.getVirtualItems().map((row) => {
                const item = filteredItems[row.index];
                if (!item) return null;
                const mediaArray = (item as any).media && Array.isArray((item as any).media)
                  ? ((item as any).media as any[]).map((m: any, idx: number) => ({
                      ...m,
                      url: m.storageKey ? (displayUrls[`${item.id}:${idx}`] || m.url) : m.url,
                    }))
                  : [{ url: displayUrls[item.id] || item.mediaUrl, type: item.mediaType, alt: item.title }];
                return (
                  <div
                    key={item.id}
                    data-index={row.index}
                    className="absolute top-0 left-0 w-full"
                    style={{ transform: `translateY(${row.start}px)` }}
                    ref={virtualizer.measureElement}
                  >
                    <TimelineMedia
                      item={{
                        id: item.id,
                        title: item.title,
                        description: item.description,
                        uploadedBy: item.uploadedBy,
                        uploadedAt: item.uploadedAt,
                        media: mediaArray,
                      } as any}
                      onDelete={canDelete ? () => handleDelete(item) : undefined}
                      canDelete={canDelete}
                    />
                  </div>
                );
              })}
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

      {/* View Media Dialog removed */}
      </div>

      <aside className="hidden md:block">
        <Collapsible defaultOpen>
          <CollapsibleTrigger asChild>
            <Button variant="outline" className="w-full justify-between">
              {language === 'en' ? 'Statistics' : 'புள்ளிவிபரங்கள்'}
              <ChevronDown className="h-4 w-4" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-4 space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-[var(--text-sm)] font-medium">{language === 'en' ? 'Total Media' : 'மொத்த ஊடகம்'}</CardTitle>
                <ImageIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-[var(--text-2xl)] font-bold">{galleryItems.length}</div>
                <p className="text-[var(--text-xs)] text-muted-foreground">
                  {language === 'en' ? 'Uploaded media' : 'பதிவேற்றப்பட்ட ஊடகம்'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-[var(--text-sm)] font-medium">{language === 'en' ? 'Events' : 'நிகழ்வுகள்'}</CardTitle>
                <Calendar className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-[var(--text-2xl)] font-bold text-primary">
                  {galleryItems.filter(item => item.category === 'events').length}
                </div>
                <p className="text-[var(--text-xs)] text-muted-foreground">
                  {language === 'en' ? 'Event media' : 'நிகழ்வு ஊடகம்'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-[var(--text-sm)] font-medium">{language === 'en' ? 'Activities' : 'செயல்பாடுகள்'}</CardTitle>
                <Users className="h-4 w-4 text-success" />
              </CardHeader>
              <CardContent>
                <div className="text-[var(--text-2xl)] font-bold text-success">
                  {galleryItems.filter(item => item.category === 'activities').length}
                </div>
                <p className="text-[var(--text-xs)] text-muted-foreground">
                  {language === 'en' ? 'Activity media' : 'செயல்பாட்டு ஊடகம்'}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-[var(--text-sm)] font-medium">{language === 'en' ? 'This Month' : 'இந்த மாதம்'}</CardTitle>
                <GraduationCap className="h-4 w-4 text-warning" />
              </CardHeader>
              <CardContent>
                <div className="text-[var(--text-2xl)] font-bold text-warning">
                  {galleryItems.filter(item => {
                    const uploadDate = new Date(item.uploadedAt);
                    const thisMonth = new Date();
                    return (
                      uploadDate.getMonth() === thisMonth.getMonth() &&
                      uploadDate.getFullYear() === thisMonth.getFullYear()
                    );
                  }).length}
                </div>
                <p className="text-[var(--text-xs)] text-muted-foreground">
                  {language === 'en' ? 'New uploads' : 'புதிய பதிவேற்றங்கள்'}
                </p>
              </CardContent>
            </Card>
          </CollapsibleContent>
        </Collapsible>
      </aside>
    </div>
  );
};
