import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { useAuth } from '@/contexts/AuthContext';
import { getTeachers } from '@/lib/firestoreService';
import type { User } from '@/lib/types';
import { useLanguage } from '@/contexts/LanguageContext';

const TeacherList: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [teachers, setTeachers] = useState<User[]>([]);

  useEffect(() => {
    const load = async () => {
      if (!user?.institutionId) return;
      const list = await getTeachers(user.institutionId);
      setTeachers(list);
    };
    load();
  }, [user?.institutionId]);

  return (
    <div className="p-4 md:p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{t('teachers')}</CardTitle>
          <CardDescription>{t('manageTeachers')}</CardDescription>
        </CardHeader>
        <CardContent>
          {teachers.length === 0 ? (
            <p>{t('noData')}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('name')}</TableHead>
                  <TableHead>{t('email')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teachers.map((teacher) => (
                  <TableRow key={teacher.uid}>
                    <TableCell>{teacher.name}</TableCell>
                    <TableCell>{teacher.email}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TeacherList;
