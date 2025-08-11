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
      className="space-y-4 sm:space-y-6"
    >
      <TabsList className="flex w-full overflow-x-auto rounded-none bg-transparent border-b p-0 sticky top-0 z-10">
        <TabsTrigger
          value="students"
          className="px-4 py-2 text-sm sm:text-base whitespace-nowrap rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
        >
          {t('students')}
        </TabsTrigger>
        <TabsTrigger
          value="attendance"
          className="px-4 py-2 text-sm sm:text-base whitespace-nowrap rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
        >
          {t('attendance')}
        </TabsTrigger>
        <TabsTrigger
          value="reports"
          className="px-4 py-2 text-sm sm:text-base whitespace-nowrap rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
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
