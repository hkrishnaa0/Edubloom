import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Image as ImageIcon,
  Plus,
  Upload,
  Download,
  Eye,
  Trash2,
  Search,
  Filter,
  Calendar,
  Users,
  GraduationCap,
  Loader2,
  Volume2
} from 'lucide-react';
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
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import {
  getGalleryItems as getGalleryFs,
  addGalleryItem as addGalleryFs,
  deleteGalleryItem as deleteGalleryFs,
} from '@/lib/firestoreService';
import { uploadMedia, deleteMedia } from '@/lib/galleryApi';
import { getSignedUrl } from '@/lib/galleryApi';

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
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState('en');
  const [isTTSEnabled, setIsTTSEnabled] = useState(false);
  const [uploadData, setUploadData] = useState({
    title: '',
    description: '',
    category: 'events' as GalleryItem['category'],
    tags: '',
    file: null as File | null,
    mediaType: 'photo' as 'photo' | 'video',
    isGlobal: false,
  });

  useEffect(() => {
    loadGalleryItems();
  }, [user?.institutionId]);

  useEffect(() => {
    filterItems();
  }, [galleryItems, searchTerm, selectedCategory]);

  const loadGalleryItems = async () => {
    const list = await getGalleryFs(user?.institutionId);
    const items = list as unknown as GalleryItem[];
    setGalleryItems(items);
    resolveSignedUrls(items).catch(() => {});
  };

  async function resolveSignedUrls(items: GalleryItem[]) {
    const withKeys = items.filter((it) => it.storageKey);
    if (withKeys.length === 0) return;
    const entries = await Promise.all(withKeys.map(async (it) => {
      try {
        const url = await getSignedUrl(it.storageKey!);
        return [it.id, url] as const;
      } catch {
        return [it.id, it.mediaUrl] as const;
      }
    }));
    setDisplayUrls((prev) => {
      const next = { ...prev };
      for (const [id, url] of entries) next[id] = url;
      return next;
    });
  }

  // Periodically refresh signed URLs for currently loaded items (TTL/2)
  useEffect(() => {
    const ttlSec = Number((import.meta as any).env?.VITE_SUPABASE_SIGNED_TTL || 3600);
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
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    setFilteredItems(filtered);
  };

  const speakText = (text: string) => {
    if (isTTSEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'en' ? 'en-US' : 'ta-IN';
      speechSynthesis.speak(utterance);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      if (!uploadData.file) {
        throw new Error('No file selected');
      }
      const upload = await uploadMedia(uploadData.file, { institutionId: user?.institutionId });
      const mediaUrl = upload.url;
      const storageKey = upload.key || upload.id;
      const newItem: GalleryItem = {
        title: uploadData.title,
        description: uploadData.description,
        mediaUrl,
        storageKey,
        mediaType: uploadData.mediaType,
        category: uploadData.category,
        uploadedBy: user?.name || 'Unknown',
        uploadedAt: new Date().toISOString(),
        tags: uploadData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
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
        tags: '',
        file: null,
        mediaType: 'photo',
        isGlobal: false,
      });
      speakText(
        language === 'en'
          ? 'Media uploaded successfully'
          : 'ஊடகம் வெற்றிகரமாக பதிவேற்றப்பட்டது',
      );
    } catch (error: any) {
      const code: string | undefined = error?.code;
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
      // Delete binary first to avoid orphans
      if (item.storageKey) {
        const ok = await deleteMedia(item.storageKey);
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

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4">
        <div className="space-y-1">
          <h1 className="text-[var(--text-2xl)] font-bold">{language === 'en' ? 'Gallery' : 'படக்காட்சி'}</h1>
          <p className="text-muted-foreground">
            {language === 'en' ? 'Browse and manage school media' : 'பள்ளி ஊடகங்களை உலாவி நிர்வகிக்கவும்'}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto">
                <Filter className="w-4 h-4 mr-2" />
                {language === 'en' ? 'Filters' : 'வடிப்பான்கள்'}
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
                      variant="outline"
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
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setIsTTSEnabled(!isTTSEnabled);
              speakText(language === 'en' ?
                (isTTSEnabled ? 'Text to speech disabled' : 'Text to speech enabled') :
                (isTTSEnabled ? 'உரை முத்தல் பேச்சு முடக்கப்பட்டது' : 'உரை முத்தல் பேச்சு இயக்கப்பட்டது')
              );
            }}
            className={isTTSEnabled ? 'text-primary' : 'text-muted-foreground'}
            aria-label={language === 'en' ? 'Toggle text to speech' : 'உரை முத்தல் பேச்சை மாற்று'}
          >
            <Volume2 className="h-4 w-4" />
          </Button>
          {user?.role !== 'parent' && (
            <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
              <DialogTrigger asChild>
                <Button disabled={isLoading} className="w-full sm:w-auto">
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 mr-2" />
                  )}
                  {language === 'en' ? 'Upload Media' : 'ஊடகத்தை பதிவேற்றவும்'}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-full w-full sm:max-w-md">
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
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setUploadData((prev) => ({
                          ...prev,
                          file,
                          mediaType: file && file.type.startsWith('video') ? 'video' : 'photo',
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
                      variant="outline"
                      onClick={() => setIsUploadDialogOpen(false)}
                      disabled={isLoading}
                    >
                      {language === 'en' ? 'Cancel' : 'ரத்து'}
                    </Button>
                    <Button onClick={handleUpload} disabled={isLoading}>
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

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--text-xl)]">{language === 'en' ? 'Filters' : 'வடிப்பான்கள்'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <div className="space-y-2">
              <Label htmlFor="search">{language === 'en' ? 'Search Media' : 'ஊடகத்தைத் தேடுங்கள்'}</Label>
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
                  variant="outline" 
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
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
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
                return uploadDate.getMonth() === thisMonth.getMonth() &&
                       uploadDate.getFullYear() === thisMonth.getFullYear();
              }).length}
            </div>
            <p className="text-[var(--text-xs)] text-muted-foreground">
              {language === 'en' ? 'New uploads' : 'புதிய பதிவேற்றங்கள்'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gallery Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="text-[var(--text-xl)]">{language === 'en' ? 'Media Gallery' : 'ஊடக காட்சி'}</CardTitle>
          <CardDescription>
            {filteredItems.length} {language === 'en' ? 'media found' : 'ஊடகங்கள் கண்டுபிடிக்கப்பட்டன'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-4">
              {filteredItems.map((item) => (
                <Card key={item.id} className="overflow-hidden">
                  <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                    <div className="space-y-1">
                      <h3 className="font-medium text-[var(--text-base)]">{item.title}</h3>
                      <p className="text-[var(--text-sm)] text-muted-foreground">{item.description}</p>
                    </div>
                    <Badge className={getCategoryColor(item.category)}>
                      {getCategoryLabel(item.category)}
                    </Badge>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {item.mediaType === 'video' ? (
                      <video
                        src={displayUrls[item.id] || item.mediaUrl}
                        className="w-full rounded-lg"
                        controls
                      />
                    ) : (
                      <img
                        src={displayUrls[item.id] || item.mediaUrl}
                        alt={item.title}
                        className="w-full rounded-lg object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop';
                        }}
                      />
                    )}
                    <div className="flex items-center justify-between text-[var(--text-xs)] text-muted-foreground">
                      <span>{item.uploadedBy}</span>
                      <span>{new Date(item.uploadedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedItem(item);
                          if (item.storageKey) {
                            getSignedUrl(item.storageKey).then((url) => {
                              setDisplayUrls((prev) => ({ ...prev, [item.id]: url }));
                              setIsViewDialogOpen(true);
                            }).catch(() => setIsViewDialogOpen(true));
                          } else {
                            setIsViewDialogOpen(true);
                          }
                          speakText(language === 'en' ? `Viewing ${item.title}` : `${item.title} பார்க்கிறது`);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {canDelete && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => handleDelete(item)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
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
        </CardContent>
      </Card>

      {/* View Media Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-full w-full sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{selectedItem?.title}</DialogTitle>
            <DialogDescription>{selectedItem?.description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              {selectedItem?.mediaType === 'video' ? (
                <video
                  src={(selectedItem && (displayUrls[selectedItem.id] || selectedItem.mediaUrl)) || ''}
                  className="w-full max-h-96 object-contain rounded-lg"
                  controls
                />
              ) : (
                <img
                  src={(selectedItem && (displayUrls[selectedItem.id] || selectedItem.mediaUrl)) || ''}
                  alt={selectedItem?.title}
                  className="w-full max-h-96 object-contain rounded-lg"
                  onError={(e) => {
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop';
                  }}
                />
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[var(--text-sm)]">
              <div>
                <span className="font-medium">{language === 'en' ? 'Category:' : 'வகை:'}</span>
                <Badge className={`ml-2 ${getCategoryColor(selectedItem?.category || '')}`}>
                  {getCategoryLabel(selectedItem?.category || '')}
                </Badge>
              </div>
              <div>
                <span className="font-medium">{language === 'en' ? 'Uploaded by:' : 'பதிவேற்றியவர்:'}</span>
                <span className="ml-2">{selectedItem?.uploadedBy}</span>
              </div>
              <div>
                <span className="font-medium">{language === 'en' ? 'Upload date:' : 'பதிவேற்ற தேதி:'}</span>
                <span className="ml-2">{selectedItem?.uploadedAt ? new Date(selectedItem.uploadedAt).toLocaleDateString() : ''}</span>
              </div>
              <div>
                <span className="font-medium">{language === 'en' ? 'Tags:' : 'குறிச்சொற்கள்:'}</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedItem?.tags.map((tag, index) => (
                    <Badge key={index} variant="outline" className="text-[var(--text-xs)]">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
              {language === 'en' ? 'Close' : 'மூடு'}
            </Button>
            <Button onClick={() => {
              // Download functionality would go here
              speakText(language === 'en' ? 'Download started' : 'பதிவிறக்கம் தொடங்கியது');
            }}>
              <Download className="w-4 h-4 mr-2" />
              {language === 'en' ? 'Download' : 'பதிவிறக்கவும்'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}; 
