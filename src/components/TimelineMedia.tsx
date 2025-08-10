import React from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Eye, Trash2 } from 'lucide-react';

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
        <Avatar>
          <AvatarFallback>{item.uploadedBy?.charAt(0) || '?'}</AvatarFallback>
        </Avatar>
        <div className="flex-1 w-px bg-border mt-2"></div>
      </div>
      <div className="flex-1 pb-8">
        <div className="flex items-center justify-between flex-wrap gap-2 text-sm text-muted-foreground">
          <span>{item.uploadedBy}</span>
          <span>{new Date(item.uploadedAt).toLocaleDateString()}</span>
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
        {(onView || canDelete) && (
          <div className="flex gap-2 mt-3">
            {onView && (
              <Button variant="outline" size="icon" onClick={onView} aria-label="View media">
                <Eye className="h-4 w-4" />
              </Button>
            )}
            {canDelete && onDelete && (
              <Button variant="destructive" size="icon" onClick={onDelete} aria-label="Delete media">
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TimelineMedia;
