import React, { useState, useEffect, useRef, useMemo, useCallback, useDeferredValue } from 'react';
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
import TimelineNotice, { clearNoticeTranslationCache } from '@/components/NoticeCard';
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
  const deferredNotices = useDeferredValue(filteredNotices);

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
  const getItemKey = useCallback((index: number) => deferredNotices[index]?.id ?? index, [deferredNotices]);
  const rowVirtualizer = useVirtualizer({
    count: deferredNotices.length,
    getScrollElement: () => parentRef.current,
    getItemKey,
    estimateSize: () => 240, // fixed average height to avoid layout reads
    overscan: 6,
  });
  // Always virtualize to minimize DOM work during insertions/deletions
  const useVirtual = true;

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
    // Non-blocking, optimistic UI update
    setIsDeleting(true);
    const prevNotices = notices;
    React.startTransition(() => {
      setNotices((ns) => ns.filter((n) => n.id !== noticeId));
      clearNoticeTranslationCache(noticeId);
    });

    // Fire-and-forget delete; rollback on failure
    void (async () => {
      try {
        await deleteNoticeFs(noticeId);
        // Force full app reload to ensure everything is reset
        window.location.reload();
        toast({
          title: t('success'),
          description: t('noticeDeletedSuccessfully') || 'Notice deleted successfully',
        });
      } catch (error) {
        console.error('Error deleting notice:', error);
        React.startTransition(() => {
          setNotices(prevNotices);
        });
        toast({
          title: t('error'),
          description: t('somethingWentWrong') || 'Failed to delete notice',
          variant: 'destructive',
        });
      } finally {
        setIsDeleting(false);
      }
    })();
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

  if (isLoading) {
    return (
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-3">
            <div className="h-8 w-8 animate-spin mx-auto border-2 border-primary border-t-transparent rounded-full" />
            <p className="text-muted-foreground">Loading notices...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Enhanced Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Megaphone className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">{t('notices')}</h1>
          </div>
          <p className="text-muted-foreground">{t('stayUpdatedWithSchoolAnnouncements')}</p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{notices.length} total notices</span>
            {filteredNotices.length !== notices.length && (
              <>
                <span>•</span>
                <span>{filteredNotices.length} filtered</span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 pr-3 border-r">
            <Label htmlFor="dyn-trans-switch" className="text-sm whitespace-nowrap">Dynamic Translate</Label>
            <Switch id="dyn-trans-switch" checked={enableDynamicTranslate} onCheckedChange={setEnableDynamicTranslate} />
          </div>
          <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <SheetTrigger asChild>
              <Button variant="outline">
                <Search className="w-4 h-4 mr-2" />
                Filter & Search
                {(searchTerm || selectedCategory !== 'all' || selectedPriority !== 'all') && (
                  <Badge variant="secondary" className="ml-2 h-5 w-5 p-0 text-xs">
                    {[searchTerm, selectedCategory !== 'all' ? '1' : '', selectedPriority !== 'all' ? '1' : ''].filter(Boolean).length}
                  </Badge>
                )}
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
                  <Label htmlFor="filter-category">{t('category')}</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger id="filter-category">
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
                  <Label htmlFor="filter-priority">{t('priority')}</Label>
                  <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                    <SelectTrigger id="filter-priority">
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
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Notice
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
                      <Label htmlFor="create-category">{t('category')} *</Label>
                      <Select value={noticeData.category} onValueChange={(value) => setNoticeData(prev => ({ ...prev, category: value }))}>
                        <SelectTrigger id="create-category">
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
                      <Label htmlFor="create-priority">{t('priority')}</Label>
                      <Select value={noticeData.priority} onValueChange={(value: Notice['priority']) => setNoticeData(prev => ({ ...prev, priority: value }))}>
                        <SelectTrigger id="create-priority">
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
        {!isLoading && deferredNotices.length > 0 && (
          useVirtual ? (
            <div ref={parentRef} className="h-[70vh] overflow-auto">
              <div style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}>
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const notice = deferredNotices[virtualRow.index];
                  // Guard against transient undefined item during list mutations
                  if (!notice) return null;
                  return (
                    <div
                      key={notice.id}
                      data-index={virtualRow.index}
                      // no measureElement to avoid layout reads during deletes/scroll
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        transform: `translateY(${virtualRow.start}px)`,
                        willChange: 'transform',
                      }}
                    >
                      <div className="py-3">
                        <TimelineNotice
                          notice={notice}
                          canModify={canCreateNotices}
                          onEdit={canCreateNotices ? (() => {
                            // create a stable callback per item without recreating large closures
                            const n = notice;
                            return () => {
                              setSelectedNotice(n);
                              setNoticeData({
                                title: n.title,
                                content: n.content,
                                category: n.category,
                                priority: n.priority,
                              });
                              setIsEditOpen(true);
                            };
                          })() : undefined}
                          onDelete={canCreateNotices ? (() => {
                            const id = notice.id;
                            return () => setDeleteId(id);
                          })() : undefined}
                          enableDynamicTranslate={enableDynamicTranslate && !isDeleting}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="max-h-[70vh] overflow-auto">
              <div className="relative">
                {deferredNotices.map((notice) => (
                  <div key={notice.id} className="py-3">
                    <TimelineNotice
                      notice={notice}
                      canModify={canCreateNotices}
                      onEdit={canCreateNotices ? (() => {
                        const n = notice;
                        return () => {
                          setSelectedNotice(n);
                          setNoticeData({
                            title: n.title,
                            content: n.content,
                            category: n.category,
                            priority: n.priority,
                          });
                          setIsEditOpen(true);
                        };
                      })() : undefined}
                      onDelete={canCreateNotices ? (() => {
                        const id = notice.id;
                        return () => setDeleteId(id);
                      })() : undefined}
                      enableDynamicTranslate={enableDynamicTranslate}
                    />
                  </div>
                ))}
              </div>
            </div>
          )
        )}
        {!isLoading && deferredNotices.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Megaphone className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">
                {searchTerm || selectedCategory !== 'all' || selectedPriority !== 'all'
                  ? 'No notices match your filters'
                  : 'No notices posted yet'
                }
              </h3>
              <p className="text-muted-foreground text-center mb-4">
                {searchTerm || selectedCategory !== 'all' || selectedPriority !== 'all'
                  ? 'Try adjusting your search criteria or filters to find more notices.'
                  : 'Create your first notice to start sharing announcements with the community.'
                }
              </p>
              {!searchTerm && selectedCategory === 'all' && selectedPriority === 'all' && canCreateNotices && (
                <Button onClick={() => setIsCreateOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Notice
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Notice viewer removed */}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <DialogContent className="max-w-full w-full sm:max-w-sm md:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('delete')}</DialogTitle>
            <DialogDescription>{t('areYouSure') || 'Are you sure you want to delete this notice?'}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button variant="secondary" onClick={() => setDeleteId(null)}>{t('cancel')}</Button>
            <Button 
              variant="destructive" 
              disabled={isDeleting}
              onClick={async () => { 
                if (deleteId) { 
                  setDeleteId(null); // Close dialog immediately
                  await handleDelete(deleteId); 
                } 
              }}
            >
              {isDeleting ? t('deleting') || 'Deleting...' : t('delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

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
                  <SelectTrigger id="edit-category">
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
                  <SelectTrigger id="edit-priority">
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
