import React from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { GalleryItem } from '@/types/gallery';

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
  onDelete?: (item: GalleryItem) => void;
  canDeleteItem?: (item: GalleryItem) => boolean;
}

export const GalleryLightbox: React.FC<GalleryLightboxProps> = ({ open, slides, startIndex, onClose, onDelete, canDeleteItem }) => {
  const { t } = useLanguage();
  const [api, setApi] = React.useState<CarouselApi>();

  React.useEffect(() => {
    if (api && open) {
      api.scrollTo(startIndex, true);
    }
  }, [api, startIndex, open]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="p-0 max-w-none w-screen h-screen bg-black">
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2 z-10 text-white bg-black/50 hover:bg-black/70"
          onClick={onClose}
        >
          <X className="h-6 w-6" />
          <span className="sr-only">{t('close')}</span>
        </Button>
        <Carousel className="w-full h-full" opts={{ loop: true }} setApi={setApi}>
          <CarouselContent className="h-full">
            {slides.map((slide) => (
              <CarouselItem key={slide.id} className="h-full flex items-center justify-center bg-black relative">
                {slide.type === 'photo' ? (
                  <TransformWrapper doubleClick={{ mode: 'zoomIn' }}>
                    <TransformComponent wrapperClass="w-full h-full flex items-center justify-center">
                      <img src={slide.url} alt={slide.item.title} className="max-h-full max-w-full object-contain" />
                    </TransformComponent>
                  </TransformWrapper>
                ) : (
                  <video src={slide.url} controls className="max-h-full max-w-full" />
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white p-4 space-y-2 text-center">
                  <div>
                    <div className="font-medium">{slide.item.title}</div>
                    {slide.item.description && (
                      <div className="text-sm opacity-80">{slide.item.description}</div>
                    )}
                  </div>
                  {onDelete && canDeleteItem && canDeleteItem(slide.item) && (
                    <Button size="sm" variant="destructive" onClick={() => onDelete(slide.item)}>
                      {t('delete')}
                    </Button>
                  )}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="text-white bg-black/50 hover:bg-black/70" />
          <CarouselNext className="text-white bg-black/50 hover:bg-black/70" />
        </Carousel>
      </DialogContent>
    </Dialog>
  );
};

export default GalleryLightbox;
