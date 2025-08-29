import React, { useEffect } from 'react';

export interface LightboxImage {
  src: string;
  alt?: string;
}

export interface LightboxProps {
  images: LightboxImage[];
  initial?: number;
  onClose: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ images, initial = 0, onClose }) => {
  const [index, setIndex] = React.useState(initial);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setIndex((i) => (i + 1) % images.length);
      } else if (e.key === 'ArrowLeft') {
        setIndex((i) => (i - 1 + images.length) % images.length);
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [images.length, onClose]);

  if (!images[index]) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
    >
      <img
        src={images[index].src}
        alt={images[index].alt}
        onClick={(e) => e.stopPropagation()}
        className="max-w-full max-h-full object-contain"
      />
    </div>
  );
};

export default Lightbox;
