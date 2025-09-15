import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { getActivityPlans, upsertActivityPlan, deleteActivityPlan, getActivities, getSkills, getStudentCategories, notifyParentsOfActivityPlan } from '@/lib/firestoreService';
import type { ActivityPlan, ActivityItem, Skill, StudentCategory } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Plus, CalendarDays, Pencil, Trash2, ListChecks, Brain, Search, Minus, PlusCircle, BookOpen } from 'lucide-react';

// Utils
function dedupeById<T extends { id: string }>(arr: T[]): T[] {
  return Array.from(new Map(arr.map((it) => [it.id, it])).values());
}

export default function ActivitiesPlanner() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState<ActivityPlan[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [categories, setCategories] = useState<StudentCategory[]>([]);
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Editor state
  const emptyPlan = useMemo((): Omit<ActivityPlan, 'id'> => ({
    institutionId: user?.institutionId || '',
    title: '',
    notes: undefined,
    date: new Date().toISOString().slice(0, 10),
    activityIds: [],
    activityCounts: {},
    skillIds: [],
    skillCounts: {},
    customActivities: [],
    customSkills: [],
    customActivitiesLocalized: [],
    customSkillsLocalized: [],
    bandIds: undefined,
    domainIds: undefined,
    categories: [],
    teacherId: user?.uid || '',
    createdBy: user?.uid || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }), [user?.institutionId, user?.uid]);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [draft, setDraft] = useState(emptyPlan as Omit<ActivityPlan, 'id'>);
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [customActivityInput, setCustomActivityInput] = useState('');

  const institutionId = user?.institutionId || undefined;
  const teacherId = undefined; // teacher role removed; default to all plans for institution

  const todayISO = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [searchTerm, setSearchTerm] = useState('');
  const [activityFilter, setActivityFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');

  // (dedupeById defined at module scope)

  // Memoized unique lists to prevent duplicates and stabilize references
  const uniqueActivities = useMemo(() => {
    return Array.from(new Map(activities.map(a => [a.id, a])).values());
  }, [activities]);
  const uniqueSkills = useMemo(() => {
    return Array.from(new Map(skills.map(s => [s.id, s])).values());
  }, [skills]);

  useEffect(() => {
    let mounted = true;
    async function init() {
      try {
        setLoading(true);
        // Load base data
        const [p, a, s, c] = await Promise.all([
          getActivityPlans(institutionId, teacherId),
          getActivities(institutionId),
          getSkills(institutionId),
          institutionId ? getStudentCategories(institutionId) : Promise.resolve([]),
        ]);
        if (!mounted) return;
        setPlans(p);
        // De-duplicate by id to avoid duplicate buttons (avoid generic call syntax in TSX)
        setActivities(dedupeById(a as ActivityItem[]));
        setSkills(dedupeById(s as Skill[]));
        setCategories(c);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    init();
    return () => { mounted = false; };
  }, [institutionId, teacherId]);

  const openCreate = () => {
    setEditingId(null);
    const base = { ...emptyPlan, date: filterDate || todayISO };
    setDraft(base);
    setEditorOpen(true);
  };

  const openEdit = (p: ActivityPlan) => {
    setEditingId(p.id);
    setDraft({
      institutionId: p.institutionId,
      title: p.title,
      notes: p.notes,
      date: p.date,
      activityIds: [...p.activityIds],
      activityCounts: { ...(p as any).activityCounts || {} },
      skillIds: [...p.skillIds],
      skillCounts: { ...(p as any).skillCounts || {} },
      customActivities: [...(p.customActivities || [])],
      customSkills: [...(p.customSkills || [])],
      customActivitiesLocalized: [...(p.customActivitiesLocalized || [])],
      customSkillsLocalized: [...(p.customSkillsLocalized || [])],
      bandIds: p.bandIds,
      domainIds: p.domainIds,
      categories: p.categories || [],
      teacherId: p.teacherId,
      createdBy: p.createdBy,
      createdAt: p.createdAt,
      updatedAt: new Date().toISOString(),
    });
    setEditorOpen(true);
  };

  const saveDraft = async () => {
    // Validate required fields
    if (!draft.categories || draft.categories.length === 0) {
      toast({ 
        title: language === 'en' ? 'Validation Error' : 'சரிபார்ப்பு பிழை',
        description: language === 'en' ? 'Please select at least one category' : 'குறைந்தது ஒரு வகையையாவது தேர்ந்தெடுக்கவும்',
        variant: 'destructive'
      });
      return;
    }

    const id = await upsertActivityPlan(editingId, draft);
    // Notify parents only when creating a new plan
    if (!editingId && user?.institutionId) {
      void notifyParentsOfActivityPlan(
        user.institutionId,
        id,
        draft.title || t('activitiesPlanner'),
        draft.date,
        draft.categories,
      );
    }
    // refresh list locally
    setPlans(prev => {
      const without = prev.filter(p => p.id !== (editingId || id));
      return [{ id: editingId || id, ...draft }, ...without].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    });
    setEditorOpen(false);
    setEditingId(null);
    toast({ title: t('success') });
  };

  const removePlan = async (id: string) => {
    await deleteActivityPlan(id);
    setPlans(prev => prev.filter(p => p.id !== id));
    toast({ title: t('success') });
  };

  const toggleActivity = (id: string) => {
    setDraft(d => ({
      ...d,
      activityIds: d.activityIds.includes(id) ? d.activityIds.filter(x => x !== id) : [...d.activityIds, id],
      updatedAt: new Date().toISOString(),
    }));
  };
  const incrementActivityCount = (id: string, delta: number) => {
    setDraft(d => {
      const map = { ...((d as any).activityCounts || {}) } as Record<string, number>
      const cur = map[id] || 0
      const val = Math.max(0, cur + delta)
      if (val === 0) delete map[id]; else map[id] = val
      return { ...(d as any), activityCounts: map, updatedAt: new Date().toISOString() } as any
    })
  }

  const toggleSkill = (id: string) => {
    setDraft(d => ({
      ...d,
      skillIds: d.skillIds.includes(id) ? d.skillIds.filter(x => x !== id) : [...d.skillIds, id],
      updatedAt: new Date().toISOString(),
    }));
  };

  const incrementSkillCount = (id: string, delta: number) => {
    setDraft(d => {
      const map = { ...((d as any).skillCounts || {}) } as Record<string, number>
      const cur = map[id] || 0
      const val = Math.max(0, cur + delta)
      if (val === 0) delete map[id]; else map[id] = val
      return { ...(d as any), skillCounts: map, updatedAt: new Date().toISOString() } as any
    })
  }

  if (loading) {
    return (
      <div className="p-4 md:p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-3">
            <div className="h-8 w-8 animate-spin mx-auto border-2 border-primary border-t-transparent rounded-full" />
            <p className="text-muted-foreground">Loading activity plans...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Enhanced Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">{t('activitiesPlanner')}</h1>
          </div>
          <p className="text-muted-foreground">{t('planActivities')}</p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>{plans.length} plans</span>
            <span>•</span>
            <span>{activities.length} activities</span>
            <span>•</span>
            <span>{skills.length} skills</span>
          </div>
        </div>
        <div className="flex flex-row flex-wrap gap-2 w-full sm:w-auto">
          {/* Search Sheet trigger */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto shrink-0" aria-label={t('search')}>
                <Search className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('search')}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 sm:w-80">
              <SheetHeader>
                <SheetTitle>{t('search')}</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="plans-search" className="text-sm">{t('searchPlans')}</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="plans-search"
                      placeholder={t('searchPlans')}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date-filter" className="text-sm">{t('date')}</Label>
                  <Input
                    id="date-filter"
                    type="date"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category-filter" className="text-sm">{language === 'en' ? 'Category' : 'வகை'}</Label>
                  <select
                    id="category-filter"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="w-full border rounded px-3 py-2 text-sm bg-background"
                  >
                    <option value="all">{language === 'en' ? 'All Categories' : 'அனைத்து வகைகளும்'}</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.displayName}>
                        {category.displayName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="whitespace-nowrap"
                    onClick={async () => {
                      setSearchTerm('');
                      setFilterDate('');
                      const p = await getActivityPlans(institutionId, teacherId, undefined);
                      setPlans(p);
                    }}
                  >
                    {t('clearFilters')}
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          {(user?.role === 'abs-admin' || user?.role === 'institute') && (
            <>
              <Button variant="outline" onClick={openCreate} className="w-full sm:w-auto shrink-0 whitespace-nowrap">
                <Plus className="w-4 h-4 mr-2" />
                {t('add')}
              </Button>
            </>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-muted-foreground">{t('loading')}</div>
      ) : (
        <div className="space-y-6">
          {/* Search moved to Sheet in header */}

          {/* Plans grid */}
          {plans.filter(p => {
            const q = searchTerm.trim().toLowerCase();
            if (!q) return true;
            return (
              (p.title || '').toLowerCase().includes(q) ||
              (p.notes || '').toLowerCase().includes(q)
            );
          }).length === 0 ? (
            <div className="text-sm text-muted-foreground">{t('noData')}</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.filter(p => {
                const q = searchTerm.trim().toLowerCase();
                if (!q) return true;
                return (
                  (p.title || '').toLowerCase().includes(q) ||
                  (p.notes || '').toLowerCase().includes(q)
                );
              }).map((p) => (
                <div key={p.id} className="rounded-lg border p-4 bg-card">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-base truncate">{p.title}</div>
                      <div className="text-xs text-muted-foreground">{p.date}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="whitespace-nowrap"
                        aria-label={t('edit')}
                        onClick={() => openEdit(p)}
                      >
                        <Pencil className="w-4 h-4 sm:mr-1.5" />
                        <span className="hidden sm:inline">{t('edit')}</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="whitespace-nowrap"
                        aria-label={t('delete')}
                        onClick={() => removePlan(p.id)}
                      >
                        <Trash2 className="w-4 h-4 sm:mr-1.5" />
                        <span className="hidden sm:inline">{t('delete')}</span>
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="relative" title={`${(p as any).activityCounts ? Object.values((p as any).activityCounts as any).reduce((a:any,b:any)=>a+(b as any),0) : p.activityIds.length} ${t('activities')}`} aria-label={`${(p as any).activityCounts ? Object.values((p as any).activityCounts as any).reduce((a:any,b:any)=>a+(b as any),0) : p.activityIds.length} ${t('activities')}`}>
                      <ListChecks className="w-5 h-5" />
                      <span className="absolute -top-1 -right-2 inline-flex items-center justify-center h-4 min-w-4 rounded-full bg-primary text-primary-foreground text-[10px] px-1">{(p as any).activityCounts ? (Object.values((p as any).activityCounts as any) as any[]).reduce((a:any,b:any)=>a+(b as any),0) : p.activityIds.length}</span>
                    </div>
                    <div className="relative" title={`${(p as any).skillCounts ? Object.values((p as any).skillCounts as any).reduce((a:any,b:any)=>a+(b as any),0) : p.skillIds.length} ${t('skills') || 'Skills'}`} aria-label={`${(p as any).skillCounts ? Object.values((p as any).skillCounts as any).reduce((a:any,b:any)=>a+(b as any),0) : p.skillIds.length} ${t('skills') || 'Skills'}`}>
                      <Brain className="w-5 h-5" />
                      <span className="absolute -top-1 -right-2 inline-flex items-center justify-center h-4 min-w-4 rounded-full bg-secondary text-secondary-foreground text-[10px] px-1">{(p as any).skillCounts ? (Object.values((p as any).skillCounts as any) as any[]).reduce((a:any,b:any)=>a+(b as any),0) : p.skillIds.length}</span>
                    </div>
                  </div>
                  {p.notes && <p className="mt-3 text-sm text-muted-foreground whitespace-pre-wrap break-words">{p.notes}</p>}

                  {/* Activity Counts (if any) */}
                  {(p as any).activityCounts && Object.keys((p as any).activityCounts).length > 0 && (
                    <details className="mt-3 rounded border p-2">
                      <summary className="cursor-pointer text-sm select-none">{t('activities')} counts</summary>
                      <ul className="mt-2 list-disc pl-5 space-y-1 text-sm">
                        {Object.entries((p as any).activityCounts as Record<string, number>).map(([id, cnt]) => (
                          <li key={id}>{(activities.find(a => a.id === id)?.titleKey && t(activities.find(a => a.id === id)!.titleKey)) || id} × {cnt}</li>
                        ))}
                      </ul>
                    </details>
                  )}

                  {/* Custom localized Activities */}
                  {((p.customActivitiesLocalized && p.customActivitiesLocalized.length) || (p.customActivities && p.customActivities.length)) ? (
                    <details className="mt-3 rounded border p-2">
                      <summary className="cursor-pointer text-sm select-none">
                        📝 {t('activities')} ({
                          (p.customActivitiesLocalized?.length || 0) || (p.customActivities?.length || 0)
                        })
                      </summary>
                      <ul className="mt-2 list-disc pl-5 space-y-1 text-sm">
                        {(p.customActivitiesLocalized && p.customActivitiesLocalized.length
                          ? p.customActivitiesLocalized.map((ln) => (language === 'ta' && ln.ta) ? ln.ta : (ln.en || ''))
                          : (p.customActivities || [])
                        ).filter(Boolean).map((line, idx) => (
                          <li key={idx} className="whitespace-pre-wrap break-words">{line}</li>
                        ))}
                      </ul>
                    </details>
                  ) : null}

                  {/* Skill Counts (if any) */}
                  {(p as any).skillCounts && Object.keys((p as any).skillCounts).length > 0 && (
                    <details className="mt-2 rounded border p-2">
                      <summary className="cursor-pointer text-sm select-none">{t('skills') || 'Skills'} counts</summary>
                      <ul className="mt-2 list-disc pl-5 space-y-1 text-sm">
                        {Object.entries((p as any).skillCounts as Record<string, number>).map(([id, cnt]) => (
                          <li key={id}>{(skills.find(s => s.id === id)?.titleKey && t(skills.find(s => s.id === id)!.titleKey)) || id} × {cnt}</li>
                        ))}
                      </ul>
                    </details>
                  )}

                  {/* Custom localized Skills */}
                  {((p.customSkillsLocalized && p.customSkillsLocalized.length) || (p.customSkills && p.customSkills.length)) ? (
                    <details className="mt-2 rounded border p-2">
                      <summary className="cursor-pointer text-sm select-none">
                        📝 {t('skills') || 'Skills'} ({
                          (p.customSkillsLocalized?.length || 0) || (p.customSkills?.length || 0)
                        })
                      </summary>
                      <ul className="mt-2 list-disc pl-5 space-y-1 text-sm">
                        {(p.customSkillsLocalized && p.customSkillsLocalized.length
                          ? p.customSkillsLocalized.map((ln) => (language === 'ta' && ln.ta) ? ln.ta : (ln.en || ''))
                          : (p.customSkills || [])
                        ).filter(Boolean).map((line, idx) => (
                          <li key={idx} className="whitespace-pre-wrap break-words">{line}</li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                </div>
              ))}
            </div>
          )}

          {/* Editor dialog */}
          <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
            <DialogContent className="max-w-full w-full sm:max-w-xl md:max-w-2xl max-h-[85vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingId ? t('edit') : t('add')}</DialogTitle>
                <DialogDescription>{t('activitiesPlanner')}</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">{t('title')}</label>
                  <Input value={draft.title} onChange={(e) => setDraft(d => ({ ...d, title: e.target.value }))} />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">{t('date') || 'Date'}</label>
                  <Input type="date" value={draft.date} onChange={(e) => setDraft(d => ({ ...d, date: e.target.value }))} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-muted-foreground mb-1">{t('description')}</label>
                  <textarea
                    className="w-full border rounded px-3 py-2 bg-background"
                    rows={3}
                    value={draft.notes || ''}
                    placeholder={t('description')}
                    onChange={(e) => setDraft(d => ({ ...d, notes: e.target.value }))}
                  />
                </div>
              </div>


              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Activities selector */}
                <div className="rounded border p-3">
                  <div className="font-medium text-sm mb-2 flex items-center gap-2">
                    <ListChecks className="w-4 h-4" /> {t('activities')}
                  </div>
                  <div className="mb-2">
                    <textarea
                      className="w-full border rounded px-3 py-2 bg-background text-xs"
                      rows={3}
                      value={(draft.customActivities || []).join('\n')}
                      onChange={(e) => {
                        const lines = e.target.value.split('\n').map(s => s.trim()).filter(Boolean);
                        setDraft(d => ({
                          ...d,
                          customActivities: lines,
                          updatedAt: new Date().toISOString(),
                        }));
                      }}
                      placeholder={`${t('activities')} (${t('custom') || 'Custom'})`}
                    />
                  </div>
                  {/* Quick add individual custom activity tokens */}
                  <div className="mb-2 flex gap-2">
                    <Input
                      value={customActivityInput}
                      onChange={(e) => setCustomActivityInput(e.target.value)}
                      placeholder={(t('activities') || 'Activities') + '… (Enter to add)'}
                      className="h-9 text-sm"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          const line = customActivityInput.trim()
                          if (line) {
                            setDraft(d => ({ ...d, customActivities: [...(d.customActivities || []), line], updatedAt: new Date().toISOString() }))
                            setCustomActivityInput('')
                          }
                        }
                      }}
                    />
                    <Button
                      variant="outline"
                      className="h-9"
                      onClick={() => {
                        const line = customActivityInput.trim()
                        if (line) {
                          setDraft(d => ({ ...d, customActivities: [...(d.customActivities || []), line], updatedAt: new Date().toISOString() }))
                          setCustomActivityInput('')
                        }
                      }}
                    >Add</Button>
                  </div>
                  {(draft.customActivities || []).length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {(draft.customActivities || []).map((s, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border">
                          {s}
                          <button
                            type="button"
                            className="text-muted-foreground hover:text-foreground"
                            onClick={() => setDraft(d => ({ ...d, customActivities: (d.customActivities || []).filter((_, i) => i !== idx), updatedAt: new Date().toISOString() }))}
                            aria-label="Remove"
                          >×</button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 max-h-48 overflow-auto">
                    {uniqueActivities.map(a => {
                      const active = draft.activityIds.includes(a.id);
                      const count = (draft as any).activityCounts?.[a.id] || 0
                      return (
                        <div key={a.id} className={`flex items-center gap-2 text-xs px-2 py-1 rounded border ${active ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'}`} title={a.descKey ? t(a.descKey) : ''}>
                          <button type="button" onClick={() => toggleActivity(a.id)} aria-label="Toggle" className="select-none">{t(a.titleKey)}</button>
                          {active && (
                            <div className="ml-1 inline-flex items-center gap-1">
                              <button type="button" onClick={() => incrementActivityCount(a.id, -1)} aria-label="Decrement"><Minus className="w-3 h-3" /></button>
                              <span className="min-w-4 text-center">{count}</span>
                              <button type="button" onClick={() => incrementActivityCount(a.id, +1)} aria-label="Increment"><PlusCircle className="w-3 h-3" /></button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                {/* Skills selector */}
                <div className="rounded border p-3">
                  <div className="font-medium text-sm mb-2 flex items-center gap-2">
                    <Brain className="w-4 h-4" /> {t('skills') || 'Skills'}
                  </div>
                  <div className="mb-2">
                    <textarea
                      className="w-full border rounded px-3 py-2 bg-background text-xs"
                      rows={3}
                      value={(draft.customSkills || []).join('\n')}
                      onChange={(e) => {
                        const lines = e.target.value.split('\n').map(s => s.trim()).filter(Boolean);
                        setDraft(d => ({
                          ...d,
                          customSkills: lines,
                          updatedAt: new Date().toISOString(),
                        }));
                      }}
                      placeholder={`${t('skills') || 'Skills'} (${t('custom') || 'Custom'})`}
                    />
                  </div>
                  {/* Quick add individual custom skill tokens */}
                  <div className="mb-2 flex gap-2">
                    <Input
                      value={customSkillInput}
                      onChange={(e) => setCustomSkillInput(e.target.value)}
                      placeholder={(t('skills') || 'Skills') + '… (Enter to add)'}
                      className="h-9 text-sm"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          const line = customSkillInput.trim()
                          if (line) {
                            setDraft(d => ({ ...d, customSkills: [...(d.customSkills || []), line], updatedAt: new Date().toISOString() }))
                            setCustomSkillInput('')
                          }
                        }
                      }}
                    />
                    <Button
                      variant="outline"
                      className="h-9"
                      onClick={() => {
                        const line = customSkillInput.trim()
                        if (line) {
                          setDraft(d => ({ ...d, customSkills: [...(d.customSkills || []), line], updatedAt: new Date().toISOString() }))
                          setCustomSkillInput('')
                        }
                      }}
                    >Add</Button>
                  </div>
                  {(draft.customSkills || []).length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {(draft.customSkills || []).map((s, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded border">
                          {s}
                          <button
                            type="button"
                            className="text-muted-foreground hover:text-foreground"
                            onClick={() => setDraft(d => ({ ...d, customSkills: (d.customSkills || []).filter((_, i) => i !== idx), updatedAt: new Date().toISOString() }))}
                            aria-label="Remove"
                          >×</button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 max-h-48 overflow-auto">
                    {uniqueSkills.map(s => {
                      const active = draft.skillIds.includes(s.id);
                      const count = (draft as any).skillCounts?.[s.id] || 0
                      return (
                        <div key={s.id} className={`flex items-center gap-2 text-xs px-2 py-1 rounded border ${active ? 'bg-secondary text-secondary-foreground border-secondary' : 'bg-background hover:bg-muted'}`} title={s.descKey ? t(s.descKey) : ''}>
                          <button type="button" onClick={() => toggleSkill(s.id)} aria-label="Toggle" className="select-none">{t(s.titleKey) || s.id}</button>
                          {active && (
                            <div className="ml-1 inline-flex items-center gap-1">
                              <button type="button" onClick={() => incrementSkillCount(s.id, -1)} aria-label="Decrement"><Minus className="w-3 h-3" /></button>
                              <span className="min-w-4 text-center">{count}</span>
                              <button type="button" onClick={() => incrementSkillCount(s.id, +1)} aria-label="Increment"><PlusCircle className="w-3 h-3" /></button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                {/* Category targeting */}
                <div className="rounded border p-3">
                  <div className="font-medium text-sm mb-2 flex items-center gap-2">
                    <ListChecks className="w-4 h-4" /> 
                    {language === 'en' ? 'Target Categories' : 'இலக்கு வகைகள்'}
                    <span className="text-red-500">*</span>
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">
                    {language === 'en' ? 'Select which student categories this activity plan targets' : 'இந்த செயல்பாட்டு திட்டம் எந்த மாணவர் வகைகளை இலக்காகக் கொண்டுள்ளது என்பதைத் தேர்ந்தெடுக்கவும்'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {categories.map(category => {
                      const active = draft.categories?.includes(category.displayName) || false;
                      return (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => {
                            const currentCategories = draft.categories || [];
                            const newCategories = active 
                              ? currentCategories.filter(c => c !== category.displayName)
                              : [...currentCategories, category.displayName];
                            setDraft(d => ({
                              ...d,
                              categories: newCategories,
                              updatedAt: new Date().toISOString(),
                            }));
                          }}
                          className={`text-xs px-3 py-1 rounded border ${active ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted'}`}
                        >
                          {category.displayName}
                        </button>
                      );
                    })}
                  </div>
                  {(!categories || categories.length === 0) && (
                    <div className="text-xs text-muted-foreground italic">
                      {language === 'en' ? 'No categories available. Create categories in the Students section.' : 'வகைகள் எதுவும் கிடைக்கவில்லை. மாணவர் பிரிவில் வகைகளை உருவாக்கவும்.'}
                    </div>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => { setEditorOpen(false); setEditingId(null); }}>{t('cancel')}</Button>
                <Button onClick={saveDraft}>{t('save')}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Removed bottom Activities browser to reduce length and avoid confusion */}
        </div>
      )}
    </div>
  );
}
