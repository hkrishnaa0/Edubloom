import React, { useState } from 'react';
import { IconButton } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Trash2, Calendar, MoreVertical, Image as ImageIcon, Video, Loader2 } from 'lucide-react';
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
  onDelete?: () => void;
  canDelete?: boolean;
}

const TimelineMedia: React.FC<TimelineMediaProps> = ({ item, onDelete, canDelete }) => {
  const [mediaLoaded, setMediaLoaded] = useState(false);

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
      <div className="flex-1 pb-8 relative">
        {(canDelete && onDelete) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton
                variant="ghost"
                size="icon"
                aria-label="More options"
                className="absolute top-0 right-0"
              >
                <MoreVertical className="h-4 w-4" />
              </IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onDelete}>
                <Trash2 className="w-4 h-4 mr-2" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" /> {formatDate(item.uploadedAt)}
          </span>
        </div>
        <h3 className="mt-1 font-semibold break-words">{item.title}</h3>
        {item.description && (
          <p className="text-sm text-muted-foreground mt-1 break-words">{item.description}</p>
        )}
        <div className="mt-3 w-full h-auto rounded-md object-contain max-h-96 relative">
          {!mediaLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-muted rounded-md text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin mb-2" />
              <span className="text-xs">Loading media...</span>
            </div>
          )}
          {item.mediaType === 'video' ? (
            <video
              src={item.mediaUrl}
              controls
              onLoadedData={() => setMediaLoaded(true)}
              className="w-full h-auto rounded-md object-contain max-h-96"
            />
          ) : (
            <img
              src={item.mediaUrl}
              alt={item.title}
              loading="lazy"
              onLoad={() => setMediaLoaded(true)}
              className="w-full h-auto rounded-md object-cover max-h-96"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default TimelineMedia;
