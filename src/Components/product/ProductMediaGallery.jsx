import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Play, ZoomIn } from 'lucide-react';

export default function ProductMediaGallery({ media = [], productName = '' }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const touchStart = useRef(null);

  const images = media.filter(m => m.type === 'image');
  const videos = media.filter(m => m.type === 'video');

  // Ordered: images first, then videos
  const allMedia = [...images, ...videos];

  if (allMedia.length === 0) {
    return (
      <div className="aspect-[4/5] bg-card border border-border/30 rounded-sm flex items-center justify-center">
        <p className="text-muted-foreground text-sm">No media</p>
      </div>
    );
  }

  const active = allMedia[activeIndex];
  const isVideo = active?.type === 'video';

  const prev = () => setActiveIndex(i => (i - 1 + allMedia.length) % allMedia.length);
  const next = () => setActiveIndex(i => (i + 1) % allMedia.length);

  const handleTouchStart = (e) => { touchStart.current = e.touches[0].clientX; };
  const handleTouchEnd = (e) => {
    if (!touchStart.current) return;
    const diff = touchStart.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? next() : prev();
    touchStart.current = null;
  };

  return (
    <div className="space-y-3 select-none">
      {/* Main viewer */}
      <div
        className="relative aspect-[4/5] rounded-sm overflow-hidden bg-card border border-border/20 cursor-zoom-in"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={() => !isVideo && setLightbox(true)}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
          >
            {isVideo ? (
              <video
                src={active.url}
                className="w-full h-full object-cover"
                controls
                autoPlay
                muted
                loop
                playsInline
              />
            ) : (
              <img
                src={active.url}
                alt={productName}
                className="w-full h-full object-cover"
                draggable={false}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Nav arrows */}
        {allMedia.length > 1 && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); prev(); }}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 hover:bg-black/80 rounded-full flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-white" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/50 hover:bg-black/80 rounded-full flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-white" />
            </button>
          </>
        )}

        {/* Zoom hint */}
        {!isVideo && (
          <div className="absolute bottom-2 right-2 w-7 h-7 bg-black/40 rounded flex items-center justify-center opacity-60">
            <ZoomIn className="w-3.5 h-3.5 text-white" />
          </div>
        )}

        {/* Counter */}
        {allMedia.length > 1 && (
          <div className="absolute bottom-2 left-2 bg-black/50 text-white text-[10px] px-2 py-0.5 rounded font-medium">
            {activeIndex + 1} / {allMedia.length}
          </div>
        )}
      </div>

      {/* Thumbnail strip */}
      {allMedia.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {allMedia.map((item, i) => (
            <button
              key={item.id || i}
              onClick={() => setActiveIndex(i)}
              className={`shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-sm overflow-hidden border-2 transition-all relative ${
                i === activeIndex ? 'border-primary' : 'border-transparent opacity-50 hover:opacity-80'
              }`}
            >
              {item.type === 'video' ? (
                <div className="w-full h-full bg-black flex items-center justify-center">
                  <Play className="w-4 h-4 text-primary" />
                </div>
              ) : (
                <img src={item.url} alt="" className="w-full h-full object-cover" loading="lazy" />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && !isVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
            onClick={() => setLightbox(false)}
          >
            <button className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center">
              <X className="w-5 h-5 text-white" />
            </button>
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              src={active.url}
              alt={productName}
              className="max-w-full max-h-[90vh] object-contain rounded-sm"
              onClick={e => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}