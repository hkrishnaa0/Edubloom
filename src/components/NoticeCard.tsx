import React from 'react';
import { Badge } from '@/components/ui/badge';
import { IconButton } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Calendar, Edit, Trash2, MoreVertical, AlertTriangle, Bell, Info, CheckCircle, Volume2 } from 'lucide-react';
import type { Notice } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { speak } from '@/lib/tts';

export interface TimelineNoticeProps {
  notice: Notice;
  canModify?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  variant?: 'full' | 'mini';
}

function formatLabel(label: string): string {
  if (!label) return '';
  return label.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function getPriorityColor(priority: Notice['priority']): string {
  switch (priority) {
    case 'urgent':
      return 'bg-destructive text-destructive-foreground';
    case 'high':
      return 'bg-warning text-warning-foreground';
    case 'medium':
      return 'bg-secondary text-secondary-foreground';
    case 'low':
    default:
      return 'bg-muted text-muted-foreground';
  }
}

function getPriorityIcon(priority: Notice['priority']): React.ReactNode {
  switch (priority) {
    case 'urgent':
      return <AlertTriangle className="h-4 w-4" />;
    case 'high':
      return <Bell className="h-4 w-4" />;
    case 'medium':
      return <Info className="h-4 w-4" />;
    case 'low':
    default:
      return <CheckCircle className="h-4 w-4" />;
  }
}

export const TimelineNotice: React.FC<TimelineNoticeProps> = ({
  notice,
  canModify = false,
  onEdit,
  onDelete,
  variant = 'full',
}) => {
  if (variant === 'mini') {
    return (
      <div className="min-w-[200px] w-[200px] sm:min-w-[220px] sm:w-[220px] md:min-w-[240px] md:w-[240px] p-2 sm:p-3 border rounded-md hover:shadow-sm transition-shadow bg-background flex flex-col h-auto">
        <div className="flex items-start justify-between gap-3 flex-grow">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Badge className={`${getPriorityColor(notice.priority)} flex items-center`}>
                {getPriorityIcon(notice.priority)}
                <span className="ml-1 capitalize">{formatLabel(notice.priority)}</span>
              </Badge>
              <Badge variant="secondary" className="truncate max-w-[100px]">
                {formatLabel(notice.category)}
              </Badge>
            </div>
            <h3 className="text-base font-semibold truncate">{notice.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <IconButton
              variant="ghost"
              size="icon"
              aria-label="Play notice"
              onClick={() => speak(`${notice.title}. ${notice.content}`)}
            >
              <Volume2 className="h-4 w-4" />
            </IconButton>
            {canModify && (onEdit || onDelete) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <IconButton variant="outline" aria-label="More options">
                    <MoreVertical />
                  </IconButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {onEdit && (
                    <DropdownMenuItem onClick={onEdit}>
                      <Edit className="w-4 h-4 mr-2" /> Edit
                    </DropdownMenuItem>
                  )}
                  {onDelete && (
                    <DropdownMenuItem onClick={onDelete}>
                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap mt-1.5 pt-1.5 border-t border-border">
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" /> {formatDate(notice.createdAt)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-4 w-full">
      <div className="flex flex-col items-center">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getPriorityColor(notice.priority)}`}>
          {getPriorityIcon(notice.priority)}
        </div>
        <div className="flex-1 w-px bg-border mt-2"></div>
      </div>
      <div className="flex-1 pb-3 min-w-0 relative bg-card rounded-lg p-3 border">
        <div className="absolute top-2 right-2 flex items-center gap-1">
          <IconButton
            variant="ghost"
            size="icon"
            aria-label="Play notice"
            onClick={() => speak(`${notice.title}. ${notice.content}`)}
          >
            <Volume2 className="h-4 w-4" />
          </IconButton>
          {canModify && (onEdit || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton
                  variant="ghost"
                  size="icon"
                  aria-label="More options"
                >
                  <MoreVertical className="h-4 w-4" />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEdit && (
                  <DropdownMenuItem onClick={onEdit}>
                    <Edit className="w-4 h-4 mr-2" /> Edit
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem onClick={onDelete}>
                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-2">
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" /> {formatDate(notice.createdAt)}
          </span>
        </div>
        <h3 className="text-base font-semibold mb-1 line-clamp-1 break-words">{notice.title}</h3>
        <p className="text-xs text-muted-foreground whitespace-pre-wrap break-words line-clamp-2">
          {notice.content}
        </p>
        {notice.mediaUrl && (
          notice.mediaType === 'video' ? (
            <video
              src={notice.mediaUrl}
              controls
              className="mt-3 w-full rounded-md max-h-64 object-cover"
            />
          ) : (
            <img
              src={notice.mediaUrl}
              alt={notice.title || 'Notice media'}
              loading="lazy"
              className="mt-3 w-full rounded-md object-cover max-h-64"
            />
          )
        )}
      </div>
    </div>
  );
};

export default TimelineNotice;
