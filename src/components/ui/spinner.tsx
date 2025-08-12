import React from 'react';
import { Loader2 } from 'lucide-react';

type SpinnerProps = {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
  center?: boolean;
};

const sizeMap = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

export function Spinner({ size = 'md', label, className = '', center = true }: SpinnerProps) {
  const iconClass = `${sizeMap[size]} animate-spin mr-2`;
  const wrapperClass = center ? 'flex items-center justify-center' : 'inline-flex items-center';
  return (
    <div className={`${wrapperClass} text-muted-foreground ${className}`.trim()}>
      <Loader2 className={iconClass} />
      {label ? <span>{label}</span> : null}
    </div>
  );
}

