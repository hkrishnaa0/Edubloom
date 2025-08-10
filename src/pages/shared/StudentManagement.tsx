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
    <Tabs
      value={currentTab}
      onValueChange={handleTabChange}
      className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6"
    >
      <TabsList className="flex w-full overflow-x-auto">
        <TabsTrigger
          value="students"
          className="px-3 py-1 text-sm sm:px-4 sm:py-2 sm:text-base whitespace-nowrap"
        >
          {t('students')}
        </TabsTrigger>
        <TabsTrigger
          value="attendance"
          className="px-3 py-1 text-sm sm:px-4 sm:py-2 sm:text-base whitespace-nowrap"
        >
          {t('attendance')}
        </TabsTrigger>
        <TabsTrigger
          value="reports"
          className="px-3 py-1 text-sm sm:px-4 sm:py-2 sm:text-base whitespace-nowrap"
        >
          {t('reports')}
        </TabsTrigger>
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
