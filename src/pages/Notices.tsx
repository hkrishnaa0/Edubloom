import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Megaphone,
  Plus,
  Search,
  Filter,
  Calendar,
  User,
  Tag,
  Eye,
  Edit,
  Trash2,
  Bell,
  AlertTriangle,
  Info,
  CheckCircle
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
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

interface Notice {
  id: string;
  title: string;
  content: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  author: string;
  createdAt: string;
  updatedAt: string;
  isPublished: boolean;
  tags: string[];
  targetRoles: string[];
}

export const Notices: React.FC = () => {
  const { t, speakText, language } = useLanguage();
  const { user } = useAuth();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [filteredNotices, setFilteredNotices] = useState<Notice[]>([]);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [noticeData, setNoticeData] = useState({
    title: '',
    content: '',
    category: '',
    priority: 'medium' as Notice['priority'],
    tags: '',
    targetRoles: [] as string[]
  });

  useEffect(() => {
    loadNotices();
  }, []);

  useEffect(() => {
    filterNotices();
  }, [notices, searchTerm, selectedCategory, selectedPriority]);

  const loadNotices = () => {
    const storedNotices = localStorage.getItem('notices');
    if (storedNotices) {
      setNotices(JSON.parse(storedNotices));
    } else {
      const sampleNotices: Notice[] = [
        {
          id: '1',
          title: 'School Holiday Announcement',
          content: 'The school will be closed on Monday, January 22nd, 2024 for Martin Luther King Jr. Day. Classes will resume on Tuesday, January 23rd.',
          category: 'General',
          priority: 'medium',
          author: 'Admin',
          createdAt: '2024-01-15T10:00:00Z',
          updatedAt: '2024-01-15T10:00:00Z',
          isPublished: true,
          tags: ['holiday', 'announcement'],
          targetRoles: ['admin', 'teacher', 'student', 'parent']
        },
        {
          id: '2',
          title: 'Parent-Teacher Conference',
          content: 'Parent-teacher conferences will be held on February 15th and 16th. Please schedule your appointment through the online portal.',
          category: 'Events',
          priority: 'high',
          author: 'Principal',
          createdAt: '2024-01-14T14:30:00Z',
          updatedAt: '2024-01-14T14:30:00Z',
          isPublished: true,
          tags: ['conference', 'parents'],
          targetRoles: ['admin', 'teacher', 'parent']
        },
        {
          id: '3',
          title: 'Science Fair Registration Deadline',
          content: 'Registration for the annual science fair closes on January 30th. All interested students must submit their project proposals by this date.',
          category: 'Academic',
          priority: 'high',
          author: 'Science Department',
          createdAt: '2024-01-13T09:00:00Z',
          updatedAt: '2024-01-13T09:00:00Z',
          isPublished: true,
          tags: ['science', 'fair', 'registration'],
          targetRoles: ['admin', 'teacher', 'student']
        }
      ];
      setNotices(sampleNotices);
      localStorage.setItem('notices', JSON.stringify(sampleNotices));
    }
  };

  const filterNotices = () => {
    let filtered = notices.filter(notice => 
      notice.targetRoles.includes(user?.role || '') || notice.targetRoles.includes('all')
    );

    if (searchTerm) {
      filtered = filtered.filter(notice =>
        notice.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notice.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notice.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(notice => notice.category === selectedCategory);
    }

    if (selectedPriority !== 'all') {
      filtered = filtered.filter(notice => notice.priority === selectedPriority);
    }

    setFilteredNotices(filtered);
  };

  const handleCreate = () => {
    if (!noticeData.title || !noticeData.content || !noticeData.category) {
      toast({
        title: t('error'),
        description: t('fillInRequiredFields'),
        variant: "destructive",
      });
      return;
    }

    const newNotice: Notice = {
      id: Date.now().toString(),
      title: noticeData.title,
      content: noticeData.content,
      category: noticeData.category,
      priority: noticeData.priority,
      author: user?.name || 'Unknown',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPublished: true,
      tags: noticeData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      targetRoles: noticeData.targetRoles.length > 0 ? noticeData.targetRoles : ['all']
    };

    const updatedNotices = [newNotice, ...notices];
    setNotices(updatedNotices);
    localStorage.setItem('notices', JSON.stringify(updatedNotices));
    
    setIsCreateOpen(false);
    setNoticeData({ title: '', content: '', category: '', priority: 'medium', tags: '', targetRoles: [] });
    
    toast({
      title: t('success'),
      description: t('noticeCreatedSuccessfully'),
    });
  };

  const handleEdit = () => {
    if (!selectedNotice) return;

    const updatedNotices = notices.map(notice =>
      notice.id === selectedNotice.id
        ? {
            ...notice,
            title: noticeData.title,
            content: noticeData.content,
            category: noticeData.category,
            priority: noticeData.priority,
            tags: noticeData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
            targetRoles: noticeData.targetRoles.length > 0 ? noticeData.targetRoles : ['all'],
            updatedAt: new Date().toISOString()
          }
        : notice
    );

    setNotices(updatedNotices);
    localStorage.setItem('notices', JSON.stringify(updatedNotices));
    
    setIsEditOpen(false);
    setSelectedNotice(null);
    setNoticeData({ title: '', content: '', category: '', priority: 'medium', tags: '', targetRoles: [] });
    
    toast({
      title: t('success'),
      description: t('noticeUpdatedSuccessfully'),
    });
  };

  const handleDelete = (noticeId: string) => {
    const updatedNotices = notices.filter(notice => notice.id !== noticeId);
    setNotices(updatedNotices);
    localStorage.setItem('notices', JSON.stringify(updatedNotices));
    
    toast({
      title: t('success'),
      description: t('noticeDeletedSuccessfully'),
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-destructive text-destructive-foreground';
      case 'high': return 'bg-warning text-warning-foreground';
      case 'medium': return 'bg-primary text-primary-foreground';
      case 'low': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'urgent': return <AlertTriangle className="h-4 w-4" />;
      case 'high': return <Bell className="h-4 w-4" />;
      case 'medium': return <Info className="h-4 w-4" />;
      case 'low': return <CheckCircle className="h-4 w-4" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  const categories = ['General', 'Events', 'Academic', 'Sports', 'Administrative', 'Other'];
  const priorities = ['low', 'medium', 'high', 'urgent'];
  const roles = ['admin', 'teacher', 'student', 'parent'];

  const canCreateNotices = user?.role === 'admin' || user?.role === 'teacher';

  return (
    <div className="space-y-4 p-3 md:space-y-6 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t('noticesAndAnnouncements')}</h1>
          <p className="text-muted-foreground">{t('stayUpdatedWithSchoolAnnouncements')}</p>
        </div>
        {canCreateNotices && (
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto">
                <Plus className="w-4 h-4 mr-2" />
                {t('createNotice')}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-full w-full sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>{t('createNewNotice')}</DialogTitle>
                <DialogDescription>{t('postANewAnnouncementForTheSchoolCommunity')}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">{t('title')} *</Label>
                  <Input
                    id="title"
                    value={noticeData.title}
                    onChange={(e) => setNoticeData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder={t('enterNoticeTitle')}
                  />
                </div>
                <div>
                  <Label htmlFor="content">{t('content')} *</Label>
                  <Textarea
                    id="content"
                    value={noticeData.content}
                    onChange={(e) => setNoticeData(prev => ({ ...prev, content: e.target.value }))}
                    placeholder={t('enterNoticeContent')}
                    rows={4}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="category">{t('category')} *</Label>
                    <Select value={noticeData.category} onValueChange={(value) => setNoticeData(prev => ({ ...prev, category: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder={t('selectCategory')} />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(category => (
                          <SelectItem key={category} value={category}>{t(category.toLowerCase())}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="priority">{t('priority')}</Label>
                    <Select value={noticeData.priority} onValueChange={(value: any) => setNoticeData(prev => ({ ...prev, priority: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {priorities.map(priority => (
                          <SelectItem key={priority} value={priority}>{t(priority)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="tags">{t('tags')}</Label>
                  <Input
                    id="tags"
                    value={noticeData.tags}
                    onChange={(e) => setNoticeData(prev => ({ ...prev, tags: e.target.value }))}
                    placeholder={t('enterTagsComma')}
                  />
                </div>
                <div>
                  <Label>{t('targetRoles')}</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {roles.map(role => (
                      <Button
                        key={role}
                        variant={noticeData.targetRoles.includes(role) ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          const updatedRoles = noticeData.targetRoles.includes(role)
                            ? noticeData.targetRoles.filter(r => r !== role)
                            : [...noticeData.targetRoles, role];
                          setNoticeData(prev => ({ ...prev, targetRoles: updatedRoles }));
                        }}
                      >
                        {t(role)}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  {t('cancel')}
                </Button>
                <Button onClick={handleCreate}>
                  {t('createNotice')}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>{t('filters')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">{t('searchNotices')}</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder={t('searchNoticesPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">{t('category')}</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allCategories')}</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>{t(category.toLowerCase())}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">{t('priority')}</Label>
              <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('allPriorities')}</SelectItem>
                  {priorities.map(priority => (
                    <SelectItem key={priority} value={priority}>{t(priority)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t('quickActions')}</Label>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('all');
                    setSelectedPriority('all');
                  }}
                >
                  {t('clearFilters')}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notices List */}
      <div className="space-y-4">
        {filteredNotices.map((notice) => (
          <Card key={notice.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold">{notice.title}</h3>
                    <Badge className={getPriorityColor(notice.priority)}>
                      {getPriorityIcon(notice.priority)}
                      <span className="ml-1 capitalize">{t(notice.priority)}</span>
                    </Badge>
                    <Badge variant="secondary">{t(notice.category.toLowerCase())}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <User className="w-4 h-4" />
                      {notice.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(notice.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedNotice(notice);
                      setIsViewOpen(true);
                    }}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  {canCreateNotices && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedNotice(notice);
                          setNoticeData({
                            title: notice.title,
                            content: notice.content,
                            category: notice.category,
                            priority: notice.priority,
                            tags: notice.tags.join(', '),
                            targetRoles: notice.targetRoles
                          });
                          setIsEditOpen(true);
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(notice.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4 line-clamp-3">
                {notice.content}
              </p>
              <div className="flex flex-wrap gap-2">
                {notice.tags.map((tag, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    <Tag className="w-3 h-3 mr-1" />
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredNotices.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-muted-foreground">
                <Megaphone className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">{t('noNoticesFound')}</h3>
                <p className="text-sm">
                  {searchTerm || selectedCategory !== 'all' || selectedPriority !== 'all'
                    ? t('tryAdjustingYourSearchOrFilters')
                    : t('noNoticesHaveBeenPostedYet')
                  }
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Notice Viewer Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="max-w-full w-full sm:max-w-2xl">
          {selectedNotice && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Badge className={getPriorityColor(selectedNotice.priority)}>
                  {getPriorityIcon(selectedNotice.priority)}
                  <span className="ml-1 capitalize">{t(selectedNotice.priority)}</span>
                </Badge>
                <Badge variant="secondary">{t(selectedNotice.category.toLowerCase())}</Badge>
              </div>
              <h3 className="text-xl font-bold">{selectedNotice.title}</h3>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                <span className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  {selectedNotice.author}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(selectedNotice.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="prose max-w-none">
                <p className="whitespace-pre-wrap">{selectedNotice.content}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedNotice.tags.map((tag, index) => (
                  <Badge key={index} variant="outline">
                    <Tag className="w-3 h-3 mr-1" />
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Notice Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-full w-full sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t('editNotice')}</DialogTitle>
            <DialogDescription>{t('updateNoticeInfo')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-title">{t('title')} *</Label>
              <Input
                id="edit-title"
                value={noticeData.title}
                onChange={(e) => setNoticeData(prev => ({ ...prev, title: e.target.value }))}
                placeholder={t('enterNoticeTitle')}
              />
            </div>
            <div>
              <Label htmlFor="edit-content">{t('content')} *</Label>
              <Textarea
                id="edit-content"
                value={noticeData.content}
                onChange={(e) => setNoticeData(prev => ({ ...prev, content: e.target.value }))}
                placeholder={t('enterNoticeContent')}
                rows={4}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-category">{t('category')} *</Label>
                <Select value={noticeData.category} onValueChange={(value) => setNoticeData(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('selectCategory')} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>{t(category.toLowerCase())}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-priority">{t('priority')}</Label>
                <Select value={noticeData.priority} onValueChange={(value: any) => setNoticeData(prev => ({ ...prev, priority: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {priorities.map(priority => (
                      <SelectItem key={priority} value={priority}>{t(priority)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="edit-tags">{t('tags')}</Label>
              <Input
                id="edit-tags"
                value={noticeData.tags}
                onChange={(e) => setNoticeData(prev => ({ ...prev, tags: e.target.value }))}
                placeholder={t('enterTagsComma')}
              />
            </div>
            <div>
              <Label>{t('targetRoles')}</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {roles.map(role => (
                  <Button
                    key={role}
                    variant={noticeData.targetRoles.includes(role) ? "default" : "outline"}
                    size="sm"
                    onClick={() => {
                      const updatedRoles = noticeData.targetRoles.includes(role)
                        ? noticeData.targetRoles.filter(r => r !== role)
                        : [...noticeData.targetRoles, role];
                      setNoticeData(prev => ({ ...prev, targetRoles: updatedRoles }));
                    }}
                  >
                    {t(role)}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              {t('cancel')}
            </Button>
            <Button onClick={handleEdit}>
              {t('updateNotice')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}; 