import React, { useEffect, useState } from 'react';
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
import { useLanguage } from '@/contexts/LanguageContext';
import { translateIfTamilMissing } from '@/lib/dynamicTranslate';
import Lightbox from '@/components/ui/lightbox';

export interface TimelineNoticeProps {
  notice: Notice;
  canModify?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  variant?: 'full' | 'mini';
  enableDynamicTranslate?: boolean;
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

// Cache translations per notice id to avoid repeated async work on list re-renders
const translationCache = new Map<string, { title: string; content: string }>();

/**
 * Remove cached translations for a notice. If no id is provided, clear all cached values.
 */
export function clearNoticeTranslationCache(id?: string) {
  if (id) translationCache.delete(id);
  else translationCache.clear();
}

const TimelineNoticeInner: React.FC<TimelineNoticeProps> = ({
  notice,
  canModify = false,
  onEdit,
  onDelete,
  variant = 'full',
  enableDynamicTranslate = true,
}) => {
  const { language, t } = useLanguage();
  const baseTitle = (language === 'ta' && (notice as any)?.title_ta) ? (notice as any).title_ta : notice.title;
  const baseContent = (language === 'ta' && (notice as any)?.content_ta) ? (notice as any).content_ta : notice.content;
  const [titleDisplay, setTitleDisplay] = useState<string>(baseTitle);
  const [contentDisplay, setContentDisplay] = useState<string>(baseContent);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (language === 'ta' && enableDynamicTranslate) {
        const cacheKey = notice.id;
        const cached = cacheKey ? translationCache.get(cacheKey) : undefined;
        if (cached) {
          if (mounted) {
            setTitleDisplay(cached.title);
            setContentDisplay(cached.content);
          }
          return;
        }
        const titleTa = await translateIfTamilMissing(notice.title, 'ta', (notice as any)?.title_ta);
        const contentTa = await translateIfTamilMissing(notice.content, 'ta', (notice as any)?.content_ta);
        if (cacheKey) translationCache.set(cacheKey, { title: titleTa, content: contentTa });
        if (mounted) {
          setTitleDisplay(titleTa);
          setContentDisplay(contentTa);
        }
      } else {
        if (mounted) {
          setTitleDisplay(notice.title);
          setContentDisplay(notice.content);
        }
      }
    })();
    return () => { mounted = false; };
  }, [language, enableDynamicTranslate, notice.id, notice.title, notice.content, (notice as any)?.title_ta, (notice as any)?.content_ta]);
  if (variant === 'mini') {
    return (
      <div
        data-component="notice-card"
        className="min-w-[200px] w-[200px] sm:min-w-[220px] sm:w-[220px] md:min-w-[240px] md:w-[240px] p-2 sm:p-3 border rounded-md hover:shadow-sm transition-shadow bg-background flex flex-col h-auto"
        style={{ contentVisibility: 'auto', containIntrinsicSize: '240px' }}
      >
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
            <h3 className="text-base font-semibold break-words whitespace-pre-wrap">{titleDisplay}</h3>
          </div>
          <div className="flex items-center gap-0.5">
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
                      <Edit className="w-4 h-4 mr-2" /> {t('edit')}
                    </DropdownMenuItem>
                  )}
                  {onDelete && (
                    <DropdownMenuItem onClick={onDelete}>
                      <Trash2 className="w-4 h-4 mr-2" /> {t('delete')}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <IconButton
              variant="ghost"
              aria-label="Play notice"
              onClick={() => speak(`${titleDisplay}. ${contentDisplay}`)}
              className="h-9 w-9"
            >
              <Volume2 className="h-4 w-4" />
            </IconButton>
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
    <div className="flex gap-6 w-full" style={{ contentVisibility: 'auto', containIntrinsicSize: '240px' }}>
      <div className="flex flex-col items-center">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getPriorityColor(notice.priority)}`}>
          {getPriorityIcon(notice.priority)}
        </div>
        <div className="flex-1 w-px bg-border mt-2"></div>
      </div>
      <div data-component="notice-card" className="flex-1 pb-5 min-w-0 relative bg-card rounded-lg p-5 md:p-6 border min-h-[200px]">
        <div className="absolute top-2 right-2 flex items-center gap-0.5">
          {canModify && (onEdit || onDelete) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton
                  variant="ghost"
                  aria-label="More options"
                  className="h-9 w-9"
                >
                  <MoreVertical className="h-4 w-4" />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {onEdit && (
                  <DropdownMenuItem onClick={onEdit}>
                    <Edit className="w-4 h-4 mr-2" /> {t('edit')}
                  </DropdownMenuItem>
                )}
                {onDelete && (
                  <DropdownMenuItem onClick={onDelete}>
                    <Trash2 className="w-4 h-4 mr-2" /> {t('delete')}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <IconButton
            variant="ghost"
            aria-label="Play notice"
            onClick={() => speak(`${titleDisplay}. ${contentDisplay}`)}
            className="h-9 w-9"
          >
            <Volume2 className="h-4 w-4" />
          </IconButton>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-3">
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" /> {formatDate(notice.createdAt)}
          </span>
        </div>
        <h3 className="text-lg font-semibold mb-2 break-words whitespace-pre-wrap">{titleDisplay}</h3>
        <p className="text-sm text-muted-foreground whitespace-pre-wrap break-words line-clamp-3">
          {contentDisplay}
        </p>
        {notice.mediaUrl && (
          notice.mediaType === 'video' ? (
            <video
              src={notice.mediaUrl}
              controls
              preload="metadata"
              className="mt-5 w-full rounded-md max-h-96 object-cover"
            />
          ) : (
            <>
              <img
                src={notice.mediaUrl}
                alt={notice.title || 'Notice media'}
                loading="lazy"
                decoding="async"
                onClick={() => setLightboxOpen(true)}
                className="mt-5 w-full rounded-md object-cover max-h-96 cursor-zoom-in"
              />
              {lightboxOpen && (
                <Lightbox
                  images={[{ src: notice.mediaUrl, alt: notice.title || 'Notice media' }]}
                  onClose={() => setLightboxOpen(false)}
                />
              )}
            </>
          )
        )}
      </div>
    </div>
  );
};

// Memoize to reduce re-renders of all cards when one item changes.
const TimelineNotice = React.memo(TimelineNoticeInner, (prev, next) => {
  // Ignore function prop identity; compare core data used for render
  const sameNotice = prev.notice.id === next.notice.id
    && prev.notice.title === next.notice.title
    && prev.notice.content === next.notice.content
    && prev.notice.priority === next.notice.priority
    && prev.notice.category === next.notice.category
    && prev.notice.mediaUrl === next.notice.mediaUrl
    && prev.notice.mediaType === next.notice.mediaType;
  return sameNotice
    && prev.canModify === next.canModify
    && prev.variant === next.variant
    && prev.enableDynamicTranslate === next.enableDynamicTranslate;
});

export default TimelineNotice;
