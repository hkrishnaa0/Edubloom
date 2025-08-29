import React from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { GalleryItem } from '@/types/gallery';
import { getSignedUrl } from '@/lib/galleryApi';

interface Slide {
  id: string;
  url: string;
  type: 'photo' | 'video';
  item: GalleryItem;
}

interface GalleryLightboxProps {
  open: boolean;
  slides: Slide[];
  startIndex: number;
  onClose: () => void;
  onDeleteSlide?: (slide: Slide) => void;
  canDeleteSlide?: (slide: Slide) => boolean;
  onDelete?: (item: GalleryItem) => void;
  canDeleteItem?: (item: GalleryItem) => boolean;
}

export const GalleryLightbox: React.FC<GalleryLightboxProps> = ({
  open,
  slides,
  startIndex,
  onClose,
  onDeleteSlide,
  canDeleteSlide,
  onDelete,
  canDeleteItem,
}) => {
  const { t } = useLanguage();
  const [index, setIndex] = React.useState(startIndex);
  const [srcOverride, setSrcOverride] = React.useState<Record<string, string>>({});
  // Caption is rendered below the carousel; no overlay needed

  React.useEffect(() => {
    if (open) setIndex(startIndex);
  }, [open, startIndex]);

  const prev = React.useCallback(() => {
    setIndex((i) => (i - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const next = React.useCallback(() => {
    setIndex((i) => (i + 1) % slides.length);
  }, [slides.length]);

  React.useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, next, prev, onClose]);

  const slide = slides[index];
  const deletable =
    slide &&
    ((onDeleteSlide && (canDeleteSlide ? canDeleteSlide(slide) : true)) ||
      (onDelete && canDeleteItem && canDeleteItem(slide.item)));

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="p-0 max-w-none w-screen h-screen bg-black flex items-center justify-center">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 right-4 z-10 text-white bg-black/50 hover:bg-black/70"
          onClick={onClose}
          >
          <X className="h-6 w-6" />
          <span className="sr-only">{t('close')}</span>
        </Button>

        {slides.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-white bg-black/50 hover:bg-black/70"
              onClick={prev}
            >
              <ChevronLeft className="h-8 w-8" />
              <span className="sr-only">{t('previous')}</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-white bg-black/50 hover:bg-black/70"
              onClick={next}
            >
              <ChevronRight className="h-8 w-8" />
              <span className="sr-only">{t('next')}</span>
            </Button>
          </>
        )}

        <div className="absolute top-4 left-4 z-10 text-xs text-white/90 bg-black/50 rounded px-2 py-1">
          {slides.length ? `${index + 1} / ${slides.length}` : ''}
        </div>

        <div className="p-8 w-full h-full flex items-center justify-center">
          {slide?.type === 'photo' ? (
            <img
              src={srcOverride[slide.id] || slide.url}
              alt={slide.item.title}
              draggable="false"
              className="max-w-full max-h-full object-contain"
              loading="eager"
              decoding="async"
              onError={async () => {
                if (srcOverride[slide.id]) return;
                try {
                  let key: string | undefined = slide.item.storageKey;
                  const parts = String(slide.id).split(':');
                  if (parts.length > 1 && Array.isArray(slide.item.media)) {
                    const idx = Number(parts[1]);
                    key = slide.item.media?.[idx]?.storageKey || key;
                  }
                  if (key && !key.startsWith('global-media/')) {
                    const url = await getSignedUrl(key);
                    setSrcOverride((prev) => ({ ...prev, [slide.id]: url }));
                  }
                } catch {}
              }}
            />
          ) : (
            <video
              src={slide?.url}
              controls
              className="max-w-full max-h-full object-contain"
            />
          )}
        </div>

        {slide && (
          <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-4 space-y-2 text-center">
            <div>
              <div className="font-medium">{slide.item.title}</div>
              {slide.item.description && (
                <div className="text-sm opacity-80">{slide.item.description}</div>
              )}
            </div>
            {deletable && (
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  if (onDeleteSlide && (canDeleteSlide ? canDeleteSlide(slide) : true)) {
                    onDeleteSlide(slide);
                  } else if (onDelete && canDeleteItem && canDeleteItem(slide.item)) {
                    onDelete(slide.item);
                  }
                }}
              >
                {t('delete')}
              </Button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default GalleryLightbox;

