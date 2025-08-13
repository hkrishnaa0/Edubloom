import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export interface StatCardProps {
  title: React.ReactNode;
  value: React.ReactNode;
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  iconClassName?: string;
  description?: React.ReactNode;
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, iconClassName = '', description }) => {
  return (
    <Card className="relative p-2 md:p-3 lg:p-3">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-0 m-0">
        <div className="min-w-0 flex-1">
          <CardTitle className="text-[10px] sm:text-xs font-medium leading-snug pr-2 whitespace-normal break-words">
            {title}
          </CardTitle>
        </div>
        {Icon ? (
          <div className="flex-shrink-0 p-1.5 rounded-md bg-muted/50">
            <Icon className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${iconClassName}`} aria-hidden="true" />
          </div>
        ) : null}
      </CardHeader>
      <CardContent className="p-0 mt-2 flex flex-col items-center text-center">
        <div className="text-xl sm:text-2xl font-bold leading-tight">{value}</div>
        {description ? (
          <p className="text-[11px] sm:text-xs text-muted-foreground whitespace-normal break-words mt-1">
            {description}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
};

export default StatCard;
