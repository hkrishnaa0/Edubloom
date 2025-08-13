import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useSearchParams } from 'react-router-dom';
import TeacherList from './TeacherList';
import Requests from './Requests';
import { useLanguage } from '@/contexts/LanguageContext';

const Teachers: React.FC = () => {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'teachers';

  const handleTabChange = (value: string) => {
    if (value === 'teachers') {
      setSearchParams({});
    } else {
      setSearchParams({ tab: value });
    }
  };

  return (
    <Tabs value={currentTab} onValueChange={handleTabChange} className="px-2 sm:px-4 md:px-6 py-3 sm:py-4 md:py-6 space-y-4 sm:space-y-6">
      <TabsList>
        <TabsTrigger value="teachers">{t('teachers')}</TabsTrigger>
        <TabsTrigger value="approvals">{t('pendingApprovals')}</TabsTrigger>
      </TabsList>
      <TabsContent value="teachers">
        <TeacherList />
      </TabsContent>
      <TabsContent value="approvals">
        <Requests />
      </TabsContent>
    </Tabs>
  );
};

export default Teachers;
