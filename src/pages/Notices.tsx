import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Megaphone,
  Plus,
  Search,
  Calendar,
  User,
  Tag,
  Eye,
  Edit,
  Trash2,
  Bell,
  AlertTriangle,
  Info,
  CheckCircle,
  Filter
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet';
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
import { getNotices as getNoticesFs, addNotice as addNoticeFs, updateNotice as updateNoticeFs, deleteNotice as deleteNoticeFs } from '@/lib/firestoreService';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import type { Notice } from '@/lib/types';
import TimelineNotice from '@/components/NoticeCard';

import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

// Utility to convert snake_case or lowercase to Title Case
function formatLabel(label: string): string {
  if (!label) return '';
  return label
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export const Notices: React.FC = () => {
  // Hooks and State
  const { t } = useLanguage();
  const { user } = useAuth();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [filteredNotices, setFilteredNotices] = useState<Notice[]>([]);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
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

  // Constants
  const categories = ['General', 'Academic', 'Sports', 'Administrative', 'Other'];
  const priorities = ['low', 'medium', 'high', 'urgent'];
  const roles = ['abs-admin', 'teacher', 'parent', 'institute'];
  const canCreateNotices = user?.role === 'abs-admin' || user?.role === 'teacher' || user?.role === 'institute';

  // Effects
  useEffect(() => {
    loadNotices();
  }, [user?.institutionId]);

  useEffect(() => {
    filterNotices();
  }, [notices, searchTerm, selectedCategory, selectedPriority]);

  // Data Functions
  const loadNotices = async () => {
    if (!user?.institutionId) { setNotices([]); return; }
    const list = await getNoticesFs(user.institutionId);
    setNotices(list as unknown as Notice[]);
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

  const handleCreate = async () => {
    if (!noticeData.title || !noticeData.content || !noticeData.category) {
      toast({
        title: t('error'),
        description: t('fillInRequiredFields'),
        variant: "destructive",
      });
      return;
    }

    const payload = {
      title: noticeData.title,
      content: noticeData.content,
      category: noticeData.category,
      priority: noticeData.priority,
      author: user?.name || 'Unknown',
      isPublished: true,
      tags: noticeData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      targetRoles: noticeData.targetRoles.length > 0 ? noticeData.targetRoles : ['all']
    };
    await addNoticeFs(payload, user?.institutionId || '');
    await loadNotices();
    
    setIsCreateOpen(false);
    setNoticeData({ title: '', content: '', category: '', priority: 'medium', tags: '', targetRoles: [] });
    
    toast({
      title: t('success'),
      description: t('noticeCreatedSuccessfully'),
    });
  };

  const handleEdit = async () => {
    if (!selectedNotice) return;
    await updateNoticeFs(selectedNotice.id, {
      title: noticeData.title,
      content: noticeData.content,
      category: noticeData.category,
      priority: noticeData.priority,
      tags: noticeData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
      targetRoles: noticeData.targetRoles.length > 0 ? noticeData.targetRoles : ['all'],
    });
    await loadNotices();

    setIsEditOpen(false);
    setSelectedNotice(null);
    setNoticeData({ title: '', content: '', category: '', priority: 'medium', tags: '', targetRoles: [] });
    toast({ title: t('success'), description: t('noticeUpdatedSuccessfully') });
  };

  const handleDelete = async (noticeId: string) => {
    await deleteNoticeFs(noticeId);
    await loadNotices();
    toast({ title: t('success'), description: t('noticeDeletedSuccessfully') });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-destructive text-destructive-foreground hover:bg-destructive/90';
      case 'high': return 'bg-warning text-warning-foreground hover:bg-warning/90';
      case 'medium': return 'bg-secondary text-secondary-foreground hover:bg-secondary/80';
      case 'low': return 'bg-muted text-muted-foreground hover:bg-muted/80';
      default: return 'bg-muted text-muted-foreground hover:bg-muted/80';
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

  return (
    <div className="space-y-4 p-3 md:space-y-6 md:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4">
        <div className="flex items-center gap-2">
          <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <SheetTrigger asChild>
              <Button variant="secondary" className="sm:w-auto">
                <Filter className="w-4 h-4 mr-2" />
                {t('filters')}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 sm:w-80">
              <SheetHeader>
                <SheetTitle>{t('filters')}</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-4">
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
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map(category => (
                        <SelectItem key={category} value={category}>{formatLabel(category)}</SelectItem>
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
                      <SelectItem value="all">All Priorities</SelectItem>
                      {priorities.map(priority => (
                        <SelectItem key={priority} value={priority}>{formatLabel(priority)}</SelectItem>
                      ))}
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
                        setSelectedPriority('all');
                      }}
                    >
                      {t('clearFilters')}
                    </Button>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          <div>
            <h1 className="text-2xl font-bold">{t('noticesAndAnnouncements')}</h1>
            <p className="text-muted-foreground">{t('stayUpdatedWithSchoolAnnouncements')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {canCreateNotices && (
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button variant="primary" className="hidden sm:inline-flex">
                  <Plus className="w-4 h-4 mr-2" />
                  {t('createNotice')}
                </Button>
              </DialogTrigger>
              <DialogTrigger asChild>
                <Button
                  variant="primary"
                  size="icon"
                  className="sm:hidden fixed bottom-16 right-4 rounded-full h-14 w-14"
                >
                  <Plus className="h-6 w-6" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-full w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto">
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
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="category">{t('category')} *</Label>
                      <Select value={noticeData.category} onValueChange={(value) => setNoticeData(prev => ({ ...prev, category: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder={t('selectCategory')} />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(category => (
                            <SelectItem key={category} value={category}>{formatLabel(category)}</SelectItem>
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
                            <SelectItem key={priority} value={priority}>{formatLabel(priority)}</SelectItem>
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
                          {formatLabel(role)}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="secondary" onClick={() => setIsCreateOpen(false)}>
                    {t('cancel')}
                  </Button>
                  <Button variant="primary" onClick={handleCreate}>
                    {t('createNotice')}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {/* Notices List */}
      <div className="space-y-6">
        {filteredNotices.map((notice) => (
          <TimelineNotice
            key={notice.id}
            notice={notice}
            canModify={canCreateNotices}
            onView={() => {
              setSelectedNotice(notice);
              setIsViewOpen(true);
            }}
            onEdit={canCreateNotices ? () => {
              setSelectedNotice(notice);
              setNoticeData({
                title: notice.title,
                content: notice.content,
                category: notice.category,
                priority: notice.priority,
                tags: (notice.tags || []).join(', '),
                targetRoles: notice.targetRoles || [],
              });
              setIsEditOpen(true);
            } : undefined}
            onDelete={canCreateNotices ? () => handleDelete(notice.id) : undefined}
          />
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
        <DialogContent className="max-w-full w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedNotice && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4 flex-wrap">
                <Badge className={getPriorityColor(selectedNotice.priority)}>
                  {getPriorityIcon(selectedNotice.priority)}
                  <span className="ml-1 capitalize">{formatLabel(selectedNotice.priority)}</span>
                </Badge>
                <Badge variant="secondary">{formatLabel(selectedNotice.category)}</Badge>
              </div>
              <h3 className="text-xl font-bold break-words">{selectedNotice.title}</h3>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4 flex-wrap">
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
                <p className="whitespace-pre-wrap break-words">{selectedNotice.content}</p>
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
        <DialogContent className="max-w-full w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-category">{t('category')} *</Label>
                <Select value={noticeData.category} onValueChange={(value) => setNoticeData(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('selectCategory')} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(category => (
                      <SelectItem key={category} value={category}>{formatLabel(category)}</SelectItem>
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
                      <SelectItem key={priority} value={priority}>{formatLabel(priority)}</SelectItem>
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
                    {formatLabel(role)}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setIsEditOpen(false)}>
              {t('cancel')}
            </Button>
            <Button variant="primary" onClick={handleEdit}>
              {t('updateNotice')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
  );
};
