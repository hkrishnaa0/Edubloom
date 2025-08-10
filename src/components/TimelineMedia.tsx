import React from 'react';
import { IconButton } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Eye, Trash2, Calendar, MoreVertical, Image as ImageIcon, Video } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export interface TimelineMediaItem {
  id: string;
  title: string;
  description: string;
  mediaUrl: string;
  mediaType: 'photo' | 'video';
  uploadedBy: string;
  uploadedAt: string;
}

export interface TimelineMediaProps {
  item: TimelineMediaItem;
  onView?: () => void;
  onDelete?: () => void;
  canDelete?: boolean;
}

const TimelineMedia: React.FC<TimelineMediaProps> = ({ item, onView, onDelete, canDelete }) => {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
          {item.mediaType === 'video' ? (
            <Video className="w-4 h-4" />
          ) : (
            <ImageIcon className="w-4 h-4" />
          )}
        </div>
        <div className="flex-1 w-px bg-border mt-2"></div>
      </div>
      <div className="flex-1 pb-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" /> {formatDate(item.uploadedAt)}
          </span>
        </div>
        <h3 className="mt-1 font-semibold break-words">{item.title}</h3>
        {item.description && (
          <p className="text-sm text-muted-foreground mt-1 break-words">{item.description}</p>
        )}
        {item.mediaType === 'video' ? (
          <video
            src={item.mediaUrl}
            controls
            className="mt-3 w-full h-auto rounded-md object-contain max-h-96"
          />
        ) : (
          <img
            src={item.mediaUrl}
            alt={item.title}
            className="mt-3 w-full h-auto rounded-md object-cover max-h-96"
          />
        )}
        {(onView || (canDelete && onDelete)) && (
          <div className="flex gap-2 mt-3 items-center">
            {onView && (
              <IconButton variant="outline" onClick={onView} aria-label="View media">
                <Eye className="w-4 h-4" />
              </IconButton>
            )}
            {canDelete && onDelete && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <IconButton variant="outline" aria-label="More options">
                    <MoreVertical className="w-4 h-4" />
                  </IconButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={onDelete}>
                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TimelineMedia;
