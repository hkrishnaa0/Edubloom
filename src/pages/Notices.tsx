import React, { useState, useEffect, useRef, useMemo } from 'react';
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
  Edit,
  Trash2,
  Bell,
  AlertTriangle,
  Info,
  CheckCircle,
} from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from '@/components/ui/sheet';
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
import { Label } from '@/components/ui/label';
import { getNotices as getNoticesFs, addNotice as addNoticeFs, updateNotice as updateNoticeFs, deleteNotice as deleteNoticeFs, notifyParentsOfNotice } from '@/lib/firestoreService';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useVirtualizer } from '@tanstack/react-virtual';

import type { Notice } from '@/lib/types';
import TimelineNotice from '@/components/NoticeCard';
import { formatDate } from '@/lib/utils';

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
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  // Removed view dialog state
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [enableDynamicTranslate, setEnableDynamicTranslate] = useState(true);
  const [noticeData, setNoticeData] = useState({
    title: '',
    content: '',
    category: '',
    priority: 'medium' as Notice['priority'],
    // tags/targeting removed
  });

  // Constants
  const categories = ['General', 'Academic', 'Sports', 'Administrative', 'Other'];
  const priorities = ['low', 'medium', 'high', 'urgent'];
  // targeting removed
  const canCreateNotices = user?.role === 'abs-admin' || user?.role === 'institute';

  // Derived filtered list via useMemo to avoid extra render cycles
  const filteredNotices = useMemo(() => {
    let filtered = notices;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      filtered = filtered.filter(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q));
    }
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(n => n.category === selectedCategory);
    }
    if (selectedPriority !== 'all') {
      filtered = filtered.filter(n => n.priority === selectedPriority);
    }
    return filtered;
  }, [notices, searchTerm, selectedCategory, selectedPriority]);

  // Effects
  useEffect(() => {
    loadNotices();
  }, [user?.institutionId]);

  // remove extra effect; filtering handled by useMemo above

  // Data Functions
  const loadNotices = async () => {
    if (!user?.institutionId) { setNotices([]); return; }
    setIsLoading(true);
    try {
      const list = await getNoticesFs(user.institutionId);
      setNotices(list as unknown as Notice[]);
    } finally {
      setIsLoading(false);
    }
  };

  // Virtualization setup
  const parentRef = useRef<HTMLDivElement | null>(null);
  const rowVirtualizer = useVirtualizer({
    count: filteredNotices.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 240, // average card height
    overscan: 5,
    // measure dynamic height when available
    measureElement: (el) => el ? (el as HTMLElement).getBoundingClientRect().height : 240,
  });

  // removed filterNotices state setter; handled via useMemo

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
      // tags/targeting removed
    };
    const newId = await addNoticeFs(payload, user?.institutionId || '');
    // Fire-and-forget notification to parents in the institution
    if (user?.institutionId) {
      void notifyParentsOfNotice(
        user.institutionId,
        newId,
        noticeData.title,
        noticeData.content,
        noticeData.priority,
      );
    }
    await loadNotices();
    
    setIsCreateOpen(false);
    setNoticeData({ title: '', content: '', category: '', priority: 'medium' });
    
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
      // tags/targeting removed
    });
    await loadNotices();

    setIsEditOpen(false);
    setSelectedNotice(null);
    setNoticeData({ title: '', content: '', category: '', priority: 'medium' });
    toast({ title: t('success'), description: t('noticeUpdatedSuccessfully') });
  };

  const handleDelete = async (noticeId: string) => {
    // Optimistic update to avoid long freezes
    setIsDeleting(true);
    const prev = notices;
    React.startTransition(() => {
      setNotices((ns) => ns.filter((n) => n.id !== noticeId));
    });
    try {
      // Defer the remote delete to idle time to let the UI settle
      await new Promise<void>((resolve, reject) => {
        const run = async () => {
          try {
            await deleteNoticeFs(noticeId);
            resolve();
          } catch (err) {
            reject(err);
          }
        };
        const ric = (window as any).requestIdleCallback as undefined | ((cb: () => void) => number);
        if (ric) {
          ric(() => { void run(); });
        } else {
          setTimeout(() => { void run(); }, 0);
        }
      });
    } catch (e) {
      // Revert on failure
      React.startTransition(() => {
        setNotices(prev);
      });
      toast({ title: t('error'), description: t('somethingWentWrong'), variant: 'destructive' });
    } finally {
      setIsDeleting(false);
    }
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
        <div>
          <h1 className="text-2xl font-bold font-exo2">{t('notices')}</h1>
          <p className="text-muted-foreground">{t('stayUpdatedWithSchoolAnnouncements')}</p>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 pr-2 border-r">
            <Label htmlFor="dyn-trans-switch" className="text-sm whitespace-nowrap">Dynamic Translate</Label>
            <Switch id="dyn-trans-switch" checked={enableDynamicTranslate} onCheckedChange={setEnableDynamicTranslate} />
          </div>
          <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <SheetTrigger asChild>
              <Button variant="secondary" className="sm:w-auto">
                <Search className="w-4 h-4 mr-2" />
                <span className="hidden sm:inline">{t('search')}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 sm:w-80">
              <SheetHeader>
                <SheetTitle>{t('search')}</SheetTitle>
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
                      <SelectItem value="all">{t('allCategories')}</SelectItem>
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
                      <SelectItem value="all">{t('allPriorities')}</SelectItem>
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
                  className="sm:hidden fixed bottom-16 right-4 rounded-full h-14 w-14 z-50 shadow-lg"
                >
                  <Plus className="h-6 w-6" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-full w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl max-h-[90vh] overflow-y-auto">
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
                      <Select value={noticeData.priority} onValueChange={(value: Notice['priority']) => setNoticeData(prev => ({ ...prev, priority: value }))}>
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
                  {/* Tags and targeting removed */}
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

      {/* Notices List (virtualized) */}
      <div className="space-y-3">
        {isLoading && (
          <Spinner label={t('loading')} size="md" className="py-12" />
        )}
        {!isLoading && filteredNotices.length > 0 && (
          <div ref={parentRef} className="h-[70vh] overflow-auto">
            <div style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
              {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const notice = filteredNotices[virtualRow.index];
                return (
                  <div
                    key={notice.id}
                    data-index={virtualRow.index}
                    ref={isDeleting ? undefined : rowVirtualizer.measureElement}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                  >
                    <div className="py-3">
                      <TimelineNotice
                        notice={notice}
                        canModify={canCreateNotices}
                        onEdit={canCreateNotices ? () => {
                          setSelectedNotice(notice);
                          setNoticeData({
                            title: notice.title,
                            content: notice.content,
                            category: notice.category,
                            priority: notice.priority,
                          });
                          setIsEditOpen(true);
                        } : undefined}
                        onDelete={canCreateNotices ? () => setDeleteId(notice.id) : undefined}
                        enableDynamicTranslate={enableDynamicTranslate}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {!isLoading && filteredNotices.length === 0 && (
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

      {/* Notice viewer removed */}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={(o) => { if (!o && !isDeleting) setDeleteId(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('delete')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('areYouSure') || 'Are you sure you want to delete this notice?'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting} onClick={() => setDeleteId(null)}>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={() => {
                if (deleteId && !isDeleting) {
                  const id = deleteId;
                  void handleDelete(id);
                }
              }}
            >
              {isDeleting ? (
                <span className="inline-flex items-center gap-2">
                  <Spinner size="sm" /> {t('deleting')}
                </span>
              ) : t('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Edit Notice Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-full w-full sm:max-w-xl md:max-w-2xl lg:max-w-3xl max-h-[90vh] overflow-y-auto">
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
                      <Select value={noticeData.priority} onValueChange={(value: Notice['priority']) => setNoticeData(prev => ({ ...prev, priority: value }))}>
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
            {/* Tags and targeting removed in edit dialog */}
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
