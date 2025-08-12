import React, { useMemo, useState } from 'react';
import { IconButton } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Trash2, Calendar, MoreVertical, Image as ImageIcon, Video, Loader2, Volume2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { speak } from '@/lib/tts';

export interface TimelineMediaAsset {
  url: string
  type: 'photo' | 'video'
  alt?: string
}

export interface TimelineMediaItem {
  id: string;
  title: string;
  description: string;
  mediaUrl?: string;
  mediaType?: 'photo' | 'video';
  media?: TimelineMediaAsset[];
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
  const mediaAssets: TimelineMediaAsset[] = useMemo(() => {
    if (Array.isArray(item.media) && item.media.length > 0) return item.media
    if (item.mediaUrl && item.mediaType) {
      return [{ url: item.mediaUrl, type: item.mediaType, alt: item.title }]
    }
    return []
  }, [item.media, item.mediaUrl, item.mediaType, item.title])

  const initials = useMemo(() => (item.uploadedBy || 'U')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase(), [item.uploadedBy]);
  const handle = useMemo(() => '@' + (item.uploadedBy || 'user').toLowerCase().replace(/\s+/g, ''), [item.uploadedBy]);

  return (
    <article className="p-3 sm:p-4 border rounded-lg bg-card relative">
      <div className="flex-1 relative min-w-0">
        <div className="absolute top-0 right-0 flex items-center gap-2">
          <IconButton
            variant="ghost"
            size="icon"
            aria-label="Play media description"
            onClick={() => speak(`${item.title}. ${item.description}`)}
          >
            <Volume2 className="h-4 w-4" />
          </IconButton>
          {(canDelete && onDelete) && (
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
                <DropdownMenuItem onClick={onDelete}>
                  <Trash2 className="w-4 h-4 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" /> {formatDate(item.uploadedAt)}
          </span>
        </div>
        {(item.title || item.description) && (
          <div className="mt-1 text-sm sm:text-base whitespace-pre-wrap break-words">
            {item.title && <div className="font-medium mb-0.5">{item.title}</div>}
            {item.description && <div className="text-muted-foreground">{item.description}</div>}
          </div>
        )}
        <div className="mt-3">
          {!mediaLoaded && mediaAssets.length > 0 && (
            <div className="relative overflow-hidden rounded-lg">
              <div className="aspect-[16/9] bg-muted flex flex-col items-center justify-center text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin mb-2" />
                <span className="text-xs">Loading media...</span>
              </div>
            </div>
          )}
          {mediaAssets.length > 0 && (
            mediaAssets.length === 1 ? (
              mediaAssets[0].type === 'video' ? (
                <AspectRatio ratio={16 / 9}>
                  <video
                    src={mediaAssets[0].url}
                    controls
                    onLoadedData={() => setMediaLoaded(true)}
                    className={`w-full h-full rounded-lg object-cover ${mediaLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity`}
                  />
                </AspectRatio>
              ) : (
                <div className="w-full max-h-[60vh] min-h-[240px] bg-muted/20 rounded-lg overflow-hidden flex items-center justify-center">
                  <img
                    src={mediaAssets[0].url}
                    alt={mediaAssets[0].alt || item.title}
                    loading="lazy"
                    onLoad={() => setMediaLoaded(true)}
                    className={`max-h-[60vh] w-auto h-auto object-contain ${mediaLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity`}
                  />
                </div>
              )
            ) : mediaAssets.length === 2 ? (
              <div className="grid grid-cols-2 gap-1">
                {mediaAssets.slice(0, 2).map((m, idx) => (
                  <AspectRatio key={idx} ratio={1}>
                    {m.type === 'video' ? (
                      <video
                        src={m.url}
                        controls
                        onLoadedData={() => setMediaLoaded(true)}
                        className="w-full h-full rounded-lg object-cover"
                      />
                    ) : (
                      <img
                        src={m.url}
                        alt={m.alt || item.title}
                        loading="lazy"
                        onLoad={() => setMediaLoaded(true)}
                        className="w-full h-full rounded-lg object-cover"
                      />
                    )}
                  </AspectRatio>
                ))}
              </div>
            ) : mediaAssets.length === 3 ? (
              <div className="grid grid-cols-3 gap-1">
                <div className="col-span-2 row-span-2">
                  <AspectRatio ratio={16/9}>
                    {mediaAssets[0].type === 'video' ? (
                      <video src={mediaAssets[0].url} controls className="w-full h-full rounded-lg object-cover" />
                    ) : (
                      <img src={mediaAssets[0].url} alt={mediaAssets[0].alt || item.title} loading="lazy" className="w-full h-full rounded-lg object-cover" />
                    )}
                  </AspectRatio>
                </div>
                <div className="col-span-1">
                  <AspectRatio ratio={1}>
                    {mediaAssets[1].type === 'video' ? (
                      <video src={mediaAssets[1].url} controls className="w-full h-full rounded-lg object-cover" />
                    ) : (
                      <img src={mediaAssets[1].url} alt={mediaAssets[1].alt || item.title} loading="lazy" className="w-full h-full rounded-lg object-cover" />
                    )}
                  </AspectRatio>
                </div>
                <div className="col-span-1">
                  <AspectRatio ratio={1}>
                    {mediaAssets[2].type === 'video' ? (
                      <video src={mediaAssets[2].url} controls className="w-full h-full rounded-lg object-cover" />
                    ) : (
                      <img src={mediaAssets[2].url} alt={mediaAssets[2].alt || item.title} loading="lazy" className="w-full h-full rounded-lg object-cover" />
                    )}
                  </AspectRatio>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-1">
                {mediaAssets.slice(0, 4).map((m, idx) => (
                  <div key={idx} className="relative">
                    <AspectRatio ratio={1}>
                      {m.type === 'video' ? (
                        <video src={m.url} controls className="w-full h-full rounded-lg object-cover" />
                      ) : (
                        <img src={m.url} alt={m.alt || item.title} loading="lazy" className="w-full h-full rounded-lg object-cover" />
                      )}
                    </AspectRatio>
                    {idx === 3 && mediaAssets.length > 4 && (
                      <div className="absolute inset-0 bg-black/50 text-white flex items-center justify-center rounded-lg text-xl font-semibold">
                        +{mediaAssets.length - 4}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )
          )}
        </div>
        {/* No social actions for ERP */}
      </div>
    </article>
  );
};

export default TimelineMedia;
