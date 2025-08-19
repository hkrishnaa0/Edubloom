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
import { getStudentById } from '@/lib/firestoreService';
import type { ActivityLog, Student, ActivityItem, Skill } from '@/lib/types';
import { dataService } from '@/lib/dataService';
import { Search, CalendarDays } from 'lucide-react';

const ChildActivities: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [children, setChildren] = useState<Student[]>([]);
  const [logsByChild, setLogsByChild] = useState<Record<string, ActivityLog[]>>({});
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);

  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedActivity, setSelectedActivity] = useState<string>('all');
  const [selectedSkill, setSelectedSkill] = useState<Skill['id'] | 'all'>('all');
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

        // Load activities/skills if dataService accessors exist; otherwise keep minimal
        if ((dataService as any).getActivities) {
          setActivities((dataService as any).getActivities(user.institutionId));
        }
        if ((dataService as any).getSkills) {
          setSkills((dataService as any).getSkills(user.institutionId));
        }

        // Load logs per child (read-only)
        const logsMap: Record<string, ActivityLog[]> = {};
        for (const s of fetchedChildren) {
          if ((dataService as any).getActivityLogsByStudent) {
            logsMap[s.id] = (dataService as any).getActivityLogsByStudent(s.id, user.institutionId);
          } else {
            logsMap[s.id] = [];
          }
        }
        setLogsByChild(logsMap);

        setSelectedDate(todayISO);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, todayISO]);

  const filteredLogs = (sid: string) => {
    const logs = logsByChild[sid] || [];
    const q = searchTerm.trim().toLowerCase();
    return logs.filter(l => {
      if (selectedDate && l.date !== selectedDate) return false;
      if (selectedActivity !== 'all' && l.activityId !== selectedActivity) return false;
      if (selectedSkill !== 'all' && !(l.skillIds || []).includes(selectedSkill)) return false;
      if (q) {
        const actTitle = l.activityId ? t(activities.find(a => a.id === l.activityId)?.titleKey || '').toLowerCase() : '';
        const notes = (l.observations || '').toLowerCase();
        if (!actTitle.includes(q) && !notes.includes(q)) return false;
      }
      return true;
    });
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
                      setSelectedDate(todayISO);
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
          {children.map((s) => {
            const logs = filteredLogs(s.id);
            return (
              <Card key={s.id}>
                <CardHeader>
                  <CardTitle className="text-base md:text-lg">{s.firstName} {s.lastName}</CardTitle>
                  <CardDescription className="text-xs md:text-sm">{selectedDate}</CardDescription>
                </CardHeader>
                <CardContent>
                  {logs.length === 0 ? (
                    <div className="text-sm text-muted-foreground">{t('noActivitiesLogged') || 'No activities logged for this date.'}</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="text-xs md:text-sm">{t('activity') || 'Activity'}</TableHead>
                            <TableHead className="text-xs md:text-sm">{t('skills') || 'Skills'}</TableHead>
                            <TableHead className="text-xs md:text-sm">{t('notes') || 'Notes'}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {logs.map(l => (
                            <TableRow key={l.id}>
                              <TableCell className="text-xs md:text-sm">
                                {l.activityId ? (t(activities.find(a => a.id === l.activityId)?.titleKey || '')) : (l.freeTextTitle || '-')}
                              </TableCell>
                              <TableCell className="text-xs md:text-sm">
                                <div className="flex flex-wrap gap-1">
                                  {(l.skillIds || []).map(id => (
                                    <Badge key={id} variant="secondary" className="text-[10px]">
                                      {t(skills.find(s => s.id === id)?.titleKey || '')}
                                    </Badge>
                                  ))}
                                </div>
                              </TableCell>
                              <TableCell className="text-xs md:text-sm">
                                {l.observations || '-'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ChildActivities;
