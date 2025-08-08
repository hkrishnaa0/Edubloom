import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useSearchParams } from 'react-router-dom';
import { Students } from './Students';
import { Attendance } from './Attendance';
import { Reports } from './Reports';
import { useLanguage } from '@/contexts/LanguageContext';

export const StudentManagement: React.FC = () => {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'students';

  const handleTabChange = (value: string) => {
    if (value === 'students') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: value });
    }
  };

  return (
    <Tabs value={currentTab} onValueChange={handleTabChange} className="p-6 space-y-6">
      <TabsList>
        <TabsTrigger value="students">{t('students')}</TabsTrigger>
        <TabsTrigger value="attendance">{t('attendance')}</TabsTrigger>
        <TabsTrigger value="reports">{t('reports')}</TabsTrigger>
      </TabsList>
      <TabsContent value="students">
        <Students />
      </TabsContent>
      <TabsContent value="attendance">
        <Attendance />
      </TabsContent>
      <TabsContent value="reports">
        <Reports />
      </TabsContent>
    </Tabs>
  );
};
