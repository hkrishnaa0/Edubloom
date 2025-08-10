import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, User, Eye, Edit, Trash2, AlertTriangle, Bell, Info, CheckCircle, Tag } from 'lucide-react';
import type { Notice } from '@/lib/types';

type Variant = 'full' | 'mini';

export interface NoticeCardProps {
  notice: Notice;
  variant?: Variant;
  canModify?: boolean;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

function formatLabel(label: string): string {
  if (!label) return '';
  return label.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function getPriorityColor(priority: Notice['priority']): string {
  switch (priority) {
    case 'urgent':
      return 'bg-destructive text-destructive-foreground hover:bg-destructive/90';
    case 'high':
      return 'bg-warning text-warning-foreground hover:bg-warning/90';
    case 'medium':
      return 'bg-secondary text-secondary-foreground hover:bg-secondary/80';
    case 'low':
    default:
      return 'bg-muted text-muted-foreground hover:bg-muted/80';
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

export const NoticeCard: React.FC<NoticeCardProps> = ({
  notice,
  variant = 'full',
  canModify = false,
  onView,
  onEdit,
  onDelete,
}) => {
  if (variant === 'mini') {
    return (
      <Card className="min-w-[260px] w-[260px] md:min-w-[300px] md:w-[300px] hover:shadow-sm transition-shadow">
        <CardHeader className="py-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <Badge className={getPriorityColor(notice.priority)}>
                  {getPriorityIcon(notice.priority)}
                  <span className="ml-1 capitalize">{formatLabel(notice.priority)}</span>
                </Badge>
                <Badge variant="secondary" className="truncate max-w-[100px]">
                  {formatLabel(notice.category)}
                </Badge>
              </div>
              <CardTitle className="text-[var(--text-base)] font-semibold truncate">{notice.title}</CardTitle>
            </div>
            {onView && (
              <Button variant="outline" size="icon" onClick={onView} aria-label="View notice">
                <Eye className="w-4 h-4" />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0 pb-3">
          <div className="flex items-center gap-3 text-[var(--text-xs)] text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {new Date(notice.createdAt).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1 truncate">
              <User className="w-3.5 h-3.5" /> {notice.author}
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge className={getPriorityColor(notice.priority)}>
                {getPriorityIcon(notice.priority)}
                <span className="ml-1 capitalize">{formatLabel(notice.priority)}</span>
              </Badge>
              <Badge variant="secondary">{formatLabel(notice.category)}</Badge>
              <span className="flex items-center gap-1 text-[var(--text-sm)] text-muted-foreground">
                <Calendar className="w-4 h-4" />
                {new Date(notice.createdAt).toLocaleDateString()}
              </span>
              <span className="flex items-center gap-1 text-[var(--text-sm)] text-muted-foreground">
                <User className="w-4 h-4" />
                {notice.author}
              </span>
            </div>
            <CardTitle className="text-[var(--text-xl)] break-words">{notice.title}</CardTitle>
          </div>
          <div className="flex gap-2">
            {onView && (
              <Button variant="outline" size="icon" onClick={onView} aria-label="View notice">
                <Eye className="w-4 h-4" />
              </Button>
            )}
            {canModify && (
              <>
                {onEdit && (
                  <Button variant="outline" size="icon" onClick={onEdit} aria-label="Edit notice">
                    <Edit className="w-4 h-4" />
                  </Button>
                )}
                {onDelete && (
                  <Button variant="destructive" size="icon" onClick={onDelete} aria-label="Delete notice">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-[var(--text-sm)] text-muted-foreground line-clamp-3 whitespace-pre-wrap break-words">
          {notice.content}
        </p>
        {Array.isArray(notice.tags) && notice.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {notice.tags.map((tag, idx) => (
              <Badge key={`${tag}-${idx}`} variant="outline" className="text-[var(--text-xs)]">
                <Tag className="w-3 h-3 mr-1" />
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NoticeCard;

