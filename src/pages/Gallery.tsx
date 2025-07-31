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
import { dataService } from '@/lib/dataService';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface GalleryItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  category: 'events' | 'students' | 'campus' | 'activities';
  uploadedBy: string;
  uploadedAt: string;
  tags: string[];
}

export const Gallery: React.FC = () => {
  const { user } = useAuth();
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<GalleryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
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
  });

  useEffect(() => {
    loadGalleryItems();
  }, []);

  useEffect(() => {
    filterItems();
  }, [galleryItems, searchTerm, selectedCategory]);

  const loadGalleryItems = () => {
    // School-oriented gallery items
    const schoolItems: GalleryItem[] = [
      {
        id: '1',
        title: 'Class of 2024 Graduation',
        description: 'Celebrating the achievements of our graduating class',
        imageUrl: '/img1.jpeg', // Using the requested image
        category: 'events',
        uploadedBy: 'Admin',
        uploadedAt: '2024-01-15T10:00:00Z',
        tags: ['graduation', 'class-2024', 'celebration']
      },
      {
        id: '2',
        title: 'Science Lab Activities',
        description: 'Students conducting experiments in our modern science laboratory',
        imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&h=300&fit=crop',
        category: 'activities',
        uploadedBy: 'Science Teacher',
        uploadedAt: '2024-01-14T09:30:00Z',
        tags: ['science', 'lab', 'experiments']
      },
      {
        id: '3',
        title: 'Library Study Session',
        description: 'Students utilizing our comprehensive library resources',
        imageUrl: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=400&h=300&fit=crop',
        category: 'students',
        uploadedBy: 'Librarian',
        uploadedAt: '2024-01-13T14:20:00Z',
        tags: ['library', 'study', 'education']
      },
      {
        id: '4',
        title: 'Robotics Club Showcase',
        description: 'Students presenting their robotics projects and innovations',
        imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=300&fit=crop',
        category: 'activities',
        uploadedBy: 'Robotics Coach',
        uploadedAt: '2024-01-12T16:45:00Z',
        tags: ['robotics', 'technology', 'innovation']
      },
      {
        id: '5',
        title: 'Computer Lab Session',
        description: 'Students learning programming and digital skills',
        imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop',
        category: 'activities',
        uploadedBy: 'IT Teacher',
        uploadedAt: '2024-01-11T11:15:00Z',
        tags: ['computer', 'technology', 'programming']
      },
      {
        id: '6',
        title: 'Campus Garden',
        description: 'Our beautiful campus garden maintained by students',
        imageUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=300&fit=crop',
        category: 'campus',
        uploadedBy: 'Grounds Staff',
        uploadedAt: '2024-01-10T08:30:00Z',
        tags: ['garden', 'campus', 'nature']
      },
      {
        id: '7',
        title: 'Art Class Creativity',
        description: 'Students expressing creativity in our art studio',
        imageUrl: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=300&fit=crop',
        category: 'activities',
        uploadedBy: 'Art Teacher',
        uploadedAt: '2024-01-09T13:45:00Z',
        tags: ['art', 'creativity', 'painting']
      },
      {
        id: '8',
        title: 'School Assembly',
        description: 'Weekly assembly promoting school values and announcements',
        imageUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop',
        category: 'events',
        uploadedBy: 'Principal',
        uploadedAt: '2024-01-08T07:20:00Z',
        tags: ['assembly', 'school', 'community']
      }
    ];
    setGalleryItems(schoolItems);
  };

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
      const newItem: GalleryItem = {
        id: Date.now().toString(),
        title: uploadData.title,
        description: uploadData.description,
        imageUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop', // Placeholder
        category: uploadData.category,
        uploadedBy: user?.name || 'Unknown',
        uploadedAt: new Date().toISOString(),
        tags: uploadData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      };

      setGalleryItems(prev => [...prev, newItem]);
      toast({
        title: language === 'en' ? "Success" : "வெற்றி",
        description: language === 'en' ? "Image uploaded successfully" : "படம் வெற்றிகரமாக பதிவேற்றப்பட்டது",
      });
      setIsUploadDialogOpen(false);
      setUploadData({ title: '', description: '', category: 'events', tags: '' });
      speakText(language === 'en' ? 'Image uploaded successfully' : 'படம் வெற்றிகரமாக பதிவேற்றப்பட்டது');
    } catch (error) {
      toast({
        title: language === 'en' ? "Error" : "பிழை",
        description: language === 'en' ? "Failed to upload image" : "படத்தை பதிவேற்ற முடியவில்லை",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (item: GalleryItem) => {
    if (window.confirm(language === 'en' ? "Are you sure you want to delete this image?" : "இந்த படத்தை நீக்க விரும்புகிறீர்களா?")) {
      setGalleryItems(prev => prev.filter(i => i.id !== item.id));
      toast({
        title: language === 'en' ? "Success" : "வெற்றி",
        description: language === 'en' ? "Image deleted successfully" : "படம் வெற்றிகரமாக நீக்கப்பட்டது",
      });
      speakText(language === 'en' ? 'Image deleted successfully' : 'படம் வெற்றிகரமாக நீக்கப்பட்டது');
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
    <div className="space-y-4 p-3 md:space-y-6 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4">
        <div>
          <h1 className="text-2xl font-bold">{language === 'en' ? 'Gallery' : 'படக்காட்சி'}</h1>
          <p className="text-muted-foreground">
            {language === 'en' ? 'Browse and manage school photos' : 'பள்ளி புகைப்படங்களை உலாவி நிர்வகிக்கவும்'}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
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
          <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={isLoading} className="w-full sm:w-auto">
                {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                {language === 'en' ? 'Upload Image' : 'படத்தை பதிவேற்றவும்'}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-full w-full sm:max-w-md">
              <DialogHeader>
                <DialogTitle>{language === 'en' ? 'Upload New Image' : 'புதிய படத்தை பதிவேற்றவும்'}</DialogTitle>
                <DialogDescription>
                  {language === 'en' ? 'Add a new image to the gallery' : 'காட்சிக்கு புதிய படத்தை சேர்க்கவும்'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleUpload} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">{language === 'en' ? 'Title' : 'தலைப்பு'} *</Label>
                  <Input
                    id="title"
                    value={uploadData.title}
                    onChange={(e) => setUploadData(prev => ({ ...prev, title: e.target.value }))}
                    required
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">{language === 'en' ? 'Description' : 'விளக்கம்'}</Label>
                  <Input
                    id="description"
                    value={uploadData.description}
                    onChange={(e) => setUploadData(prev => ({ ...prev, description: e.target.value }))}
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">{language === 'en' ? 'Category' : 'வகை'} *</Label>
                  <Select value={uploadData.category} onValueChange={(value: any) => setUploadData(prev => ({ ...prev, category: value }))} disabled={isLoading}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="events">{language === 'en' ? 'Events' : 'நிகழ்வுகள்'}</SelectItem>
                      <SelectItem value="students">{language === 'en' ? 'Students' : 'மாணவர்கள்'}</SelectItem>
                      <SelectItem value="campus">{language === 'en' ? 'Campus' : 'வளாகம்'}</SelectItem>
                      <SelectItem value="activities">{language === 'en' ? 'Activities' : 'செயல்பாடுகள்'}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tags">{language === 'en' ? 'Tags' : 'குறிச்சொற்கள்'}</Label>
                  <Input
                    id="tags"
                    value={uploadData.tags}
                    onChange={(e) => setUploadData(prev => ({ ...prev, tags: e.target.value }))}
                    placeholder={language === 'en' ? 'Separate tags with commas' : 'குறிச்சொற்களை கமாவுடன் பிரிக்கவும்'}
                    disabled={isLoading}
                  />
                </div>
              </form>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)} disabled={isLoading}>
                  {language === 'en' ? 'Cancel' : 'ரத்து'}
                </Button>
                <Button onClick={handleUpload} disabled={isLoading}>
                  {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  {language === 'en' ? 'Upload' : 'பதிவேற்றவும்'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'en' ? 'Filters' : 'வடிப்பான்கள்'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-4">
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
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'Total Images' : 'மொத்த படங்கள்'}</CardTitle>
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{galleryItems.length}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Uploaded images' : 'பதிவேற்றப்பட்ட படங்கள்'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'Events' : 'நிகழ்வுகள்'}</CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {galleryItems.filter(item => item.category === 'events').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Event photos' : 'நிகழ்வு படங்கள்'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'Activities' : 'செயல்பாடுகள்'}</CardTitle>
            <Users className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              {galleryItems.filter(item => item.category === 'activities').length}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Activity photos' : 'செயல்பாட்டு படங்கள்'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{language === 'en' ? 'This Month' : 'இந்த மாதம்'}</CardTitle>
            <GraduationCap className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">
              {galleryItems.filter(item => {
                const uploadDate = new Date(item.uploadedAt);
                const thisMonth = new Date();
                return uploadDate.getMonth() === thisMonth.getMonth() && 
                       uploadDate.getFullYear() === thisMonth.getFullYear();
              }).length}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'New uploads' : 'புதிய பதிவேற்றங்கள்'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Gallery Grid */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'en' ? 'Photo Gallery' : 'புகைப்பட காட்சி'}</CardTitle>
          <CardDescription>
            {filteredItems.length} {language === 'en' ? 'images found' : 'படங்கள் கண்டுபிடிக்கப்பட்டன'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredItems.map((item) => (
                <Card key={item.id} className="overflow-hidden">
                  <div className="relative aspect-square">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop';
                      }}
                    />
                    <div className="absolute top-2 right-2 flex gap-1">
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-8 w-8 bg-white/90 hover:bg-white"
                        onClick={() => {
                          setSelectedItem(item);
                          setIsViewDialogOpen(true);
                          speakText(language === 'en' ? `Viewing ${item.title}` : `${item.title} பார்க்கிறது`);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="h-8 w-8 bg-white/90 hover:bg-white text-destructive"
                        onClick={() => handleDelete(item)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <Badge className={`absolute top-2 left-2 ${getCategoryColor(item.category)}`}>
                      {getCategoryLabel(item.category)}
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-medium text-sm mb-1">{item.title}</h3>
                    <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{item.description}</p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{item.uploadedBy}</span>
                      <span>{new Date(item.uploadedAt).toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!isLoading && filteredItems.length === 0 && (
            <div className="text-center py-12">
              <div className="text-muted-foreground">
                <ImageIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">
                  {language === 'en' ? 'No images found' : 'படங்கள் எதுவும் கிடைக்கவில்லை'}
                </h3>
                <p className="text-sm">
                  {searchTerm || selectedCategory !== 'all'
                    ? (language === 'en' ? 'Try adjusting your search or filters' : 'உங்கள் தேடல் அல்லது வடிப்பான்களை சரிசெய்ய முயற்சிக்கவும்')
                    : (language === 'en' ? 'No images have been uploaded yet' : 'இன்னும் படங்கள் பதிவேற்றப்படவில்லை')
                  }
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* View Image Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-full w-full sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{selectedItem?.title}</DialogTitle>
            <DialogDescription>{selectedItem?.description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <img
                src={selectedItem?.imageUrl}
                alt={selectedItem?.title}
                className="w-full max-h-96 object-contain rounded-lg"
                onError={(e) => {
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop';
                }}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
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
                    <Badge key={index} variant="outline" className="text-xs">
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