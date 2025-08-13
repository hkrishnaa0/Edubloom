import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'success' | 'warning' | 'error' | 'primary';
  className?: string;
}

const variantStyles = {
  default: {
    icon: 'text-muted-foreground',
    value: 'text-foreground',
    trend: 'text-muted-foreground'
  },
  success: {
    icon: 'text-emerald-600',
    value: 'text-emerald-600',
    trend: 'text-emerald-600'
  },
  warning: {
    icon: 'text-amber-600',
    value: 'text-amber-600',
    trend: 'text-amber-600'
  },
  error: {
    icon: 'text-red-600',
    value: 'text-red-600',
    trend: 'text-red-600'
  },
  primary: {
    icon: 'text-blue-600',
    value: 'text-blue-600',
    trend: 'text-blue-600'
  }
};

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  description,
  icon: Icon,
  trend,
  variant = 'default',
  className
}) => {
  const styles = variantStyles[variant];

  return (
    <Card className={cn(
      "relative overflow-hidden transition-all duration-200 hover:shadow-md p-2 md:p-3 lg:p-3",
      className
    )}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-0">
        <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground truncate pr-2">
          {title}
        </CardTitle>
        {Icon && (
          <div className={cn(
            "flex-shrink-0 p-1.5 rounded-lg bg-muted/50",
            styles.icon
          )}>
            <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
        )}
      </CardHeader>
      
      <CardContent className="p-0 space-y-1">
        <div className={cn(
          "text-xl sm:text-2xl font-bold tracking-tight",
          styles.value
        )}>
          {value}
        </div>
        
        <div className="flex items-center justify-between">
          {description && (
            <p className="text-xs text-muted-foreground truncate">
              {description}
            </p>
          )}
          
          {trend && (
            <div className={cn(
              "flex items-center text-xs font-medium flex-shrink-0 ml-2",
              trend.isPositive ? "text-emerald-600" : "text-red-600"
            )}>
              <span className="mr-1">
                {trend.isPositive ? "↗" : "↘"}
              </span>
              {Math.abs(trend.value)}%
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
