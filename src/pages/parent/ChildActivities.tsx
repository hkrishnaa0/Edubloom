import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { getStudentById, getActivities, getSkills, getActivityLogsByStudent, getActivityPlans } from '@/lib/firestoreService';
import type { ActivityLog, Student, ActivityItem, Skill, ActivityPlan } from '@/lib/types';
import { Search, CalendarDays, ListChecks, Brain } from 'lucide-react';

const ChildActivities: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState<Student[]>([]);
  const [logsByChild, setLogsByChild] = useState<Record<string, ActivityLog[]>>({});
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [plansByChild, setPlansByChild] = useState<Record<string, ActivityPlan[]>>({});

  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedActivity, setSelectedActivity] = useState<string>('all');
  const [selectedSkill, setSelectedSkill] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const todayISO = useMemo(() => new Date().toISOString().split('T')[0], []);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const childIds = user.role === 'parent' ? (user.childIds || []) : [];
        const fetchedChildren: Student[] = [];
        for (const id of childIds) {
          const s = await getStudentById(id);
          if (s) fetchedChildren.push(s as unknown as Student);
        }
        setChildren(fetchedChildren);

        // Load activities and skills from Firestore
        const [activitiesData, skillsData] = await Promise.all([
          getActivities(user.institutionId),
          getSkills(user.institutionId)
        ]);
        setActivities(activitiesData);
        setSkills(skillsData);

        // Load activity plans that target each child's category
        const plansMap: Record<string, ActivityPlan[]> = {};
        const allPlans = await getActivityPlans(user.institutionId);
        console.log('All activity plans:', allPlans);
        
        for (const child of fetchedChildren) {
          console.log(`Child ${child.firstName} category:`, child.category);
          if (child.category) {
            // Get all activity plans that target this child's category
            const childPlans = allPlans.filter(plan => {
              console.log(`Plan "${plan.title}" categories:`, plan.categories);
              return plan.categories && plan.categories.includes(child.category);
            });
            console.log(`Filtered plans for ${child.firstName}:`, childPlans);
            plansMap[child.id] = childPlans;
          } else {
            console.log(`Child ${child.firstName} has no category`);
            plansMap[child.id] = [];
          }
        }
        setPlansByChild(plansMap);

        setSelectedDate('');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, todayISO]);

  const filteredPlans = (sid: string) => {
    const plans = plansByChild[sid] || [];
    console.log(`Filtering plans for student ${sid}:`, plans);
    console.log('Selected date:', selectedDate);
    
    const q = searchTerm.trim().toLowerCase();
    const filtered = plans.filter(p => {
      console.log(`Checking plan "${p.title}" with date "${p.date}" against selected date "${selectedDate}"`);
      
      // Don't filter by date if no date is selected, or if plan has no date
      if (selectedDate && p.date && p.date !== selectedDate) {
        console.log(`Plan filtered out by date: ${p.date} !== ${selectedDate}`);
        return false;
      }
      if (selectedActivity !== 'all' && !p.activityIds.includes(selectedActivity)) return false;
      if (selectedSkill !== 'all' && !p.skillIds.includes(selectedSkill)) return false;
      if (q) {
        const title = (p.title || '').toLowerCase();
        const notes = (p.notes || '').toLowerCase();
        if (!title.includes(q) && !notes.includes(q)) return false;
      }
      return true;
    });
    
    console.log(`Filtered result for student ${sid}:`, filtered);
    return filtered;
  };

  return (
    <div className="space-y-4 p-3 md:space-y-6 md:p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold">{t('childActivities') || 'Child Activities'}</h1>
          <p className="text-sm md:text-base text-muted-foreground">{t('viewYourChildActivities') || 'View your child\'s daily activities'}</p>
        </div>
        <div className="flex flex-row flex-wrap gap-2 w-full sm:w-auto">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="w-full sm:w-auto" aria-label={t('search')}>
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
                  <Label htmlFor="logs-search" className="text-sm">{t('searchPlans')}</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="logs-search"
                      className="pl-10 text-sm"
                      placeholder={t('searchPlans')}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="logs-date" className="text-sm">{t('date') || 'Date'}</Label>
                  <div className="relative">
                    <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="logs-date"
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="pl-10 text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">{t('activities') || 'Activities'}</Label>
                  <Select value={selectedActivity} onValueChange={setSelectedActivity}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('all') || 'All'}</SelectItem>
                      {activities.map(a => (
                        <SelectItem key={a.id} value={a.id}>{t(a.titleKey)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">{t('skills') || 'Skills'}</Label>
                  <Select value={selectedSkill} onValueChange={setSelectedSkill}>
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{t('all') || 'All'}</SelectItem>
                      {skills.map(s => (
                        <SelectItem key={s.id} value={s.id}>{t(s.titleKey)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="whitespace-nowrap"
                    onClick={() => {
                      setSearchTerm('');
                      setSelectedDate('');
                      setSelectedActivity('all');
                      setSelectedSkill('all');
                    }}
                  >
                    {t('clearFilters')}
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Filters moved into Sheet in header for consistency */}

      {loading ? (
        <Spinner size="lg" className="py-8" />
      ) : (
        <div className="space-y-4">
          {children.length === 0 && (
            <div className="text-sm text-muted-foreground">{t('noChildrenFound') || 'No children linked to your account.'}</div>
          )}
          {children.map((child) => {
            const plans = filteredPlans(child.id);
            return (
              <div key={child.id} className="space-y-4">
                <div className="flex items-center gap-3 pb-2 border-b">
                  <h2 className="text-lg font-semibold">{child.firstName} {child.lastName}</h2>
                  {child.category && (
                    <Badge variant="outline" className="text-xs">
                      {child.category}
                    </Badge>
                  )}
                </div>
                
                {plans.length === 0 ? (
                  <div className="text-sm text-muted-foreground p-4 text-center border rounded-lg">
                    {t('noActivitiesPlanned') || 'No activities planned for this child.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {plans.map(plan => (
                      <div key={plan.id} className="rounded-lg border p-4 bg-card">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="font-semibold text-base truncate">{plan.title}</div>
                            <div className="text-xs text-muted-foreground">{plan.date}</div>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {plan.categories?.map(category => (
                              <Badge key={category} variant="secondary" className="text-[10px]">
                                {category}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="text-xs px-2 py-1 rounded bg-muted flex items-center gap-1">
                            <ListChecks className="w-3.5 h-3.5" />
                            {plan.activityIds.length + (plan.customActivities?.length || 0)} {t('activities')}
                          </span>
                          <span className="text-xs px-2 py-1 rounded bg-muted flex items-center gap-1">
                            <Brain className="w-3.5 h-3.5" />
                            {plan.skillIds.length + (plan.customSkills?.length || 0)} {t('skills') || 'Skills'}
                          </span>
                        </div>
                        
                        {plan.notes && (
                          <p className="mt-3 text-sm text-muted-foreground whitespace-pre-wrap break-words">
                            {plan.notes}
                          </p>
                        )}

                        {/* Activities Details */}
                        {(plan.activityIds.length > 0 || (plan.customActivities && plan.customActivities.length > 0)) && (
                          <details className="mt-3 rounded border p-2">
                            <summary className="cursor-pointer text-sm select-none">
                              📝 {t('activities')} ({plan.activityIds.length + (plan.customActivities?.length || 0)})
                            </summary>
                            <div className="mt-2 space-y-2">
                              {plan.activityIds.map(id => {
                                const activity = activities.find(a => a.id === id);
                                return activity ? (
                                  <div key={id} className="text-sm p-2 bg-muted/50 rounded">
                                    {t(activity.titleKey)}
                                  </div>
                                ) : null;
                              })}
                              {(plan.customActivities || []).map((custom, idx) => (
                                <div key={`custom-${idx}`} className="text-sm p-2 bg-muted/50 rounded">
                                  {custom}
                                </div>
                              ))}
                            </div>
                          </details>
                        )}

                        {/* Skills Details */}
                        {(plan.skillIds.length > 0 || (plan.customSkills && plan.customSkills.length > 0)) && (
                          <details className="mt-3 rounded border p-2">
                            <summary className="cursor-pointer text-sm select-none">
                              🧠 {t('skills') || 'Skills'} ({plan.skillIds.length + (plan.customSkills?.length || 0)})
                            </summary>
                            <div className="mt-2 space-y-2">
                              {plan.skillIds.map(id => {
                                const skill = skills.find(s => s.id === id);
                                return skill ? (
                                  <div key={id} className="text-sm p-2 bg-muted/50 rounded">
                                    {t(skill.titleKey)}
                                  </div>
                                ) : null;
                              })}
                              {(plan.customSkills || []).map((custom, idx) => (
                                <div key={`custom-${idx}`} className="text-sm p-2 bg-muted/50 rounded">
                                  {custom}
                                </div>
                              ))}
                            </div>
                          </details>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ChildActivities;
