import React from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X, ChevronLeft, ChevronRight, Plus, Minus, RotateCcw } from 'lucide-react';
// merged icons import above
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
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const imgRef = React.useRef<HTMLImageElement | null>(null);

  // Zoom & pan state (photos only)
  const [scale, setScale] = React.useState(1);
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });
  const baseSizeRef = React.useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const panStart = React.useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const touchStart = React.useRef<{ x: number; y: number; t: number } | null>(null);
  const pinchRef = React.useRef<{ d: number; s: number } | null>(null);

  React.useEffect(() => {
    if (open) setIndex(startIndex);
  }, [open, startIndex]);

  // Reset zoom on slide change/open
  React.useEffect(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [index, open]);

  // Measure base rendered size of the image (scale=1) for clamping
  const measureBaseSize = React.useCallback(() => {
    const img = imgRef.current;
    if (!img) return;
    const prevScale = scale;
    // Temporarily clear transform to measure intrinsic rendered size at scale 1
    const prevTransform = img.style.transform;
    img.style.transform = 'none';
    const rect = img.getBoundingClientRect();
    baseSizeRef.current = { w: rect.width, h: rect.height };
    // Restore
    img.style.transform = prevTransform || '';
    // Clamp current offset to new bounds
    setOffset((off) => clampOffset(off, prevScale));
  }, [scale]);

  React.useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(measureBaseSize);
    window.addEventListener('resize', measureBaseSize);
    return () => { cancelAnimationFrame(id); window.removeEventListener('resize', measureBaseSize); };
  }, [open, index, measureBaseSize]);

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

  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
  const clampOffset = (off: { x: number; y: number }, s: number) => {
    const { w, h } = baseSizeRef.current;
    if (!w || !h || s <= 1) return { x: 0, y: 0 };
    // With transform: translate() scale(), translate is scaled; compensate by dividing limits by s
    const maxX = (w * (s - 1)) / 2 / s;
    const maxY = (h * (s - 1)) / 2 / s;
    return { x: clamp(off.x, -maxX, maxX), y: clamp(off.y, -maxY, maxY) };
  };

  // Gesture handlers
  const onTouchStart = (e: React.TouchEvent) => {
    if (!slide || slide.type !== 'photo') return;
    if (e.touches.length === 2) {
      const a = e.touches[0] as Touch;
      const b = e.touches[1] as Touch;
      const dx = a.clientX - b.clientX;
      const dy = a.clientY - b.clientY;
      pinchRef.current = { d: Math.hypot(dx, dy), s: scale };
      return;
    }
    const t0 = e.touches[0];
    touchStart.current = { x: t0.clientX, y: t0.clientY, t: Date.now() };
    if (scale > 1) panStart.current = { x: t0.clientX, y: t0.clientY, ox: offset.x, oy: offset.y };
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!slide || slide.type !== 'photo') return;
    if (e.touches.length === 2 && pinchRef.current) {
      e.preventDefault();
      const a = e.touches[0] as Touch;
      const b = e.touches[1] as Touch;
      const dx = a.clientX - b.clientX;
      const dy = a.clientY - b.clientY;
      const dist = Math.hypot(dx, dy);
      const nextScale = clamp((pinchRef.current.s || 1) * (dist / (pinchRef.current.d || 1)), 1, 4);
      setScale(nextScale);
      setOffset((off) => clampOffset(off, nextScale));
      return;
    }
    if (scale > 1 && panStart.current) {
      e.preventDefault();
      const t = e.touches[0];
      const dx = t.clientX - panStart.current.x;
      const dy = t.clientY - panStart.current.y;
      const next = { x: panStart.current.ox + dx, y: panStart.current.oy + dy };
      setOffset(clampOffset(next, scale));
    }
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (!slide || slide.type !== 'photo') return;
    if (e.touches.length === 0) pinchRef.current = null; // end pinch when fingers lifted
    const s = touchStart.current;
    touchStart.current = null;
    panStart.current = null;
    if (!s || scale > 1) return;
    const t1 = e.changedTouches[0];
    const dx = t1.clientX - s.x;
    const dy = t1.clientY - s.y;
    const dt = Date.now() - s.t;
    if (dt < 500 && Math.abs(dx) > 50 && Math.abs(dy) < 80) {
      if (dx < 0) next(); else prev();
    }
  };

  const onDoubleClick = (e: React.MouseEvent) => {
    if (!slide || slide.type !== 'photo') return;
    e.preventDefault();
    if (scale > 1) { setScale(1); setOffset({ x: 0, y: 0 }); }
    else { const s = 2; setScale(s); setOffset((off) => clampOffset(off, s)); }
  };

  // Attach a non-passive wheel listener so ctrl+wheel zoom can prevent page zoom/scroll
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = (ev: WheelEvent) => {
      const s = slides[index];
      if (!open || !s || s.type !== 'photo') return;
      if (ev.ctrlKey) {
        ev.preventDefault();
        const delta = -ev.deltaY;
        const factor = delta > 0 ? 1.1 : 0.9;
        setScale((sc) => clamp(sc * factor, 1, 4));
      }
    };
    el.addEventListener('wheel', handler, { passive: false });
    return () => el.removeEventListener('wheel', handler);
  }, [open, index, slides]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="p-0 max-w-none w-screen h-screen bg-black flex items-center justify-center" data-hide-close>
        <DialogTitle className="sr-only">{t('gallery') || 'Gallery'}</DialogTitle>

        {/* Custom large close button (white over black) */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 right-4 z-10 text-white bg-black/50 hover:bg-black/70"
          onClick={onClose}
          aria-label={t('close') || 'Close'}
        >
          <X className="h-7 w-7" />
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

        <div
          ref={containerRef}
          className="p-0 md:p-8 w-full h-full flex items-center justify-center select-none"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onDoubleClick={onDoubleClick}
        >
          {slide?.type === 'photo' ? (
            <img
              ref={imgRef}
              src={srcOverride[slide.id] || slide.url}
              alt={slide.item.title}
              draggable="false"
              className="max-w-full max-h-full object-contain"
              loading="eager"
              decoding="async"
              onLoad={() => {
                setTimeout(measureBaseSize, 0);
              }}
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
                transformOrigin: 'center center',
                transition: 'transform 80ms ease-out',
                touchAction: 'none' as any,
                willChange: 'transform',
              }}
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

        {/* Zoom controls (mobile+desktop) */}
        {slide?.type === 'photo' && (
          <div className="absolute right-4 bottom-24 md:bottom-28 z-10 flex items-center gap-2">
            <Button
              variant="secondary"
              size="icon"
              className="text-white bg-black/50 hover:bg-black/70 border border-white/20"
              onClick={() => setScale((s) => { const ns = clamp(s * 0.9, 1, 4); setOffset((off)=>clampOffset(off, ns)); return ns; })}
              aria-label="Zoom out"
            >
              <Minus className="h-5 w-5" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="text-white bg-black/50 hover:bg-black/70 border border-white/20"
              onClick={() => { setScale(1); setOffset({ x: 0, y: 0 }); }}
              aria-label="Reset zoom"
            >
              <RotateCcw className="h-5 w-5" />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              className="text-white bg-black/50 hover:bg-black/70 border border-white/20"
              onClick={() => setScale((s) => { const ns = clamp(s * 1.1, 1, 4); setOffset((off)=>clampOffset(off, ns)); return ns; })}
              aria-label="Zoom in"
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>
        )}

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

