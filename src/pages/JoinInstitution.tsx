import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Institution } from '@/lib/types';
import { getInstitutions, requestJoinInstitution, getPendingJoinRequestForTeacher, getInstitution } from '@/lib/firestoreService';
import { useNavigate } from 'react-router-dom';

export const JoinInstitution: React.FC = () => {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [institutionId, setInstitutionId] = useState('');
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [existingInstitutionName, setExistingInstitutionName] = useState<string>('');

  useEffect(() => {
    (async () => {
      const list = await getInstitutions();
      setInstitutions(list);
    })();
  }, []);

  // Check if there's already a pending join request for this teacher and show status
  useEffect(() => {
    (async () => {
      if (!user) return;
      const existing = await getPendingJoinRequestForTeacher(user.uid);
      if (existing) {
        setSubmitted(true);
        setInstitutionId(existing.institutionId);
        const inst = await getInstitution(existing.institutionId);
        if (inst) setExistingInstitutionName(inst.name);
      }
    })();
  }, [user?.uid]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !institutionId) return;
    setPending(true);
    requestJoinInstitution(user.uid, institutionId)
      .then(() => {
        setSubmitted(true);
      })
      .finally(() => setPending(false));
  };

  return (
    <div className="p-4 md:p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{t('joinInstitution')}</CardTitle>
        </CardHeader>
        <CardContent>
          {submitted ? (
            <div className="space-y-3">
              <p>
                {t('requestPendingApproval')}
                {existingInstitutionName ? (
                  <> {t('for')} <span className="font-medium">{existingInstitutionName}</span></>
                ) : null}
                . {t('accessAfterApproval')}
              </p>
              <Button variant="ghost" onClick={async () => { await logout(); navigate('/'); }}>
                {t('logout')}
              </Button>
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-2">
                {t('pickInstitutionMessage')}
              </p>
              {institutions.length === 0 ? (
                <div className="text-sm text-muted-foreground">{t('noInstitutionsAvailable')}</div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Select value={institutionId} onValueChange={setInstitutionId}>
                    <SelectTrigger>
                      <SelectValue placeholder={t('selectInstitution')} />
                    </SelectTrigger>
                    <SelectContent>
                      {institutions.map(inst => (
                        <SelectItem key={inst.id} value={inst.id}>{inst.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button type="submit" disabled={pending || !institutionId}>
                    {pending ? t('requesting') : t('requestJoin')}
                  </Button>
                  <div>
                    <Button type="button" variant="ghost" onClick={async () => { await logout(); navigate('/'); }}>
                      {t('logout')}
                    </Button>
                  </div>
                </form>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default JoinInstitution;
