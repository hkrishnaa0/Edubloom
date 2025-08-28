import React from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel';
import { TransformWrapper, TransformComponent, type ReactZoomPanPinchRef } from 'react-zoom-pan-pinch';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  // New, granular deletion per visible slide
  onDeleteSlide?: (slide: Slide) => void;
  canDeleteSlide?: (slide: Slide) => boolean;
  // Backward compatibility (deprecated)
  onDelete?: (item: GalleryItem) => void;
  canDeleteItem?: (item: GalleryItem) => boolean;
}

export const GalleryLightbox: React.FC<GalleryLightboxProps> = ({ open, slides, startIndex, onClose, onDeleteSlide, canDeleteSlide, onDelete, canDeleteItem }) => {
  const { t } = useLanguage();
  const [api, setApi] = React.useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [isZoomed, setIsZoomed] = React.useState(false);
  const zoomRefs = React.useRef<Record<string, ReactZoomPanPinchRef | null>>({});
  const [srcOverride, setSrcOverride] = React.useState<Record<string, string>>({});
  // Caption is rendered below the carousel; no overlay needed

  React.useEffect(() => {
    if (api && open) {
      api.scrollTo(startIndex, true);
      setSelectedIndex(api.selectedScrollSnap());
    }
  }, [api, startIndex, open]);

  React.useEffect(() => {
    if (!api) return;
    const onSelect = () => {
      const idx = api.selectedScrollSnap();
      setSelectedIndex(idx);
      const slide = slides[idx];
      if (slide && zoomRefs.current[slide.id]?.resetTransform) {
        // Reset zoom when a new slide becomes active
        zoomRefs.current[slide.id]?.resetTransform();
      }
      setIsZoomed(false);
    };
    api.on('select', onSelect);
    api.on('reInit', onSelect);
    return () => {
      api.off('select', onSelect);
      api.off('reInit', onSelect);
    };
  }, [api, slides]);

  // No caption overlay, so no measurement required

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="p-0 max-w-none w-screen h-screen bg-black overflow-hidden left-0 top-0 translate-x-0 translate-y-0"
      >
        <div className="relative flex h-full w-full flex-col min-h-0">
          <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 z-10 text-white bg-black/50 hover:bg-black/70"
          onClick={onClose}
          >
          <X className="h-6 w-6" />
          <span className="sr-only">{t('close')}</span>
          </Button>
          {/* Slide counter */}
          <div className="absolute top-2 left-2 z-10 text-xs text-white/90 bg-black/50 rounded px-2 py-1">
            {slides.length ? `${selectedIndex + 1} / ${slides.length}` : ''}
          </div>

          <div className="relative flex-1 min-h-0">
            <Carousel
            className="flex-1 w-full h-full flex"
            opts={{ loop: slides.length > 1, align: 'center', dragFree: false, containScroll: 'trimSnaps' as any }}
            setApi={setApi}
          >
            <CarouselContent className="h-full w-full items-center">
              {slides.map((slide) => (
                <CarouselItem
                  key={slide.id}
                  className="relative grid h-full w-full place-items-center bg-black overflow-hidden"
                >
                  {slide.type === 'photo' ? (
                    <TransformWrapper
                      ref={(ref) => { zoomRefs.current[slide.id] = ref; }}
                      doubleClick={{ mode: 'zoomIn' }}
                      wheel={{ disabled: true }}
                      panning={{ disabled: !isZoomed }}
                      minScale={1}
                      centerOnInit
                      limitToBounds
                      onTransformed={(ref) => {
                        const scale = ref.state.scale;
                        setIsZoomed(scale > 1.01);
                      }}
                    >
                      <TransformComponent
                        wrapperClass="w-full h-full grid place-items-center select-none"
                        contentClass="origin-center grid place-items-center"
                      >
                        <img
                          src={srcOverride[slide.id] || slide.url}
                          alt={slide.item.title}
                          draggable="false"
                          className="block h-auto w-auto object-contain max-h-full max-w-full"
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
                      </TransformComponent>
                    </TransformWrapper>
                  ) : (
                    <video
                      src={slide.url}
                      controls
                      className="object-contain max-h-full max-w-full"
                    />
                  )}
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="text-white bg-black/50 hover:bg-black/70 left-2 top-1/2 -translate-y-1/2" />
            <CarouselNext className="text-white bg-black/50 hover:bg-black/70 right-2 top-1/2 -translate-y-1/2" />
          </Carousel>
          </div>

          {/* Caption section below the carousel */}
          {slides[selectedIndex] && (
            <div className="shrink-0 bg-black/60 text-white p-4 space-y-2 text-center">
              <div>
                <div className="font-medium">{slides[selectedIndex].item.title}</div>
                {slides[selectedIndex].item.description && (
                  <div className="text-sm opacity-80">{slides[selectedIndex].item.description}</div>
                )}
              </div>
              {(
                (onDeleteSlide && (canDeleteSlide ? canDeleteSlide(slides[selectedIndex]) : true)) ||
                (onDelete && canDeleteItem && canDeleteItem(slides[selectedIndex].item))
              ) && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    const slide = slides[selectedIndex];
                    if (!slide) return;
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
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GalleryLightbox;
