"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";

interface ImageGalleryProps {
  images: Array<string | { url?: string; key?: string; alt_text?: string | null }>;
  title: string;
}

export function ImageGallery({ images, title }: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageErrorMap, setImageErrorMap] = useState<Record<number, boolean>>({});

  const normalizedImages = (images || [])
    .map((img) => {
      if (typeof img === "string") return { url: img, alt: null };
      return { url: img?.url || img?.key || "", alt: img?.alt_text || null };
    })
    .filter((item) => Boolean(item.url));

  const currentItem = normalizedImages[selectedIndex];
  const currentImage = currentItem?.url;
  const currentAlt =
    currentItem?.alt || `${title} — photo ${selectedIndex + 1}`;
  const isCurrentError = imageErrorMap[selectedIndex];

  const handlePrev = () => {
    setSelectedIndex((prev) =>
      prev > 0 ? prev - 1 : normalizedImages.length - 1
    );
  };

  const handleNext = () => {
    setSelectedIndex((prev) =>
      prev < normalizedImages.length - 1 ? prev + 1 : 0
    );
  };

  if (normalizedImages.length === 0) {
    return (
      <div className="aspect-square w-full rounded-2xl bg-base-200 flex flex-col items-center justify-center text-base-content/40 border border-base-300">
        <ImageOff className="w-12 h-12 mb-2 opacity-40" aria-hidden="true" />
        <span className="text-sm">Aucune photo disponible</span>
      </div>
    );
  }

  return (
    <div className="space-y-3 product-gallery">
      {/* Main Image View */}
      <div className="relative aspect-square w-full rounded-2xl bg-base-100 overflow-hidden border border-base-200 shadow-sm flex items-center justify-center">
        {currentImage && !isCurrentError ? (
          <Image
            src={currentImage}
            alt={currentAlt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            loading={selectedIndex === 0 ? "eager" : "lazy"}
            fetchPriority={selectedIndex === 0 ? "high" : undefined}
            className="object-contain object-center"
            onError={() =>
              setImageErrorMap((prev) => ({ ...prev, [selectedIndex]: true }))
            }
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-base-content/40 p-6 text-center">
            <ImageOff className="w-10 h-10 mb-2 opacity-50" aria-hidden="true" />
            <span className="text-xs">Image impossible à charger</span>
          </div>
        )}

        {/* Navigation Arrows (if > 1 image) */}
        {normalizedImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 btn btn-circle btn-sm bg-base-100/80 hover:bg-base-100 backdrop-blur-sm shadow-md border border-base-200"
              aria-label="Image précédente"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 btn btn-circle btn-sm bg-base-100/80 hover:bg-base-100 backdrop-blur-sm shadow-md border border-base-200"
              aria-label="Image suivante"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Counter Badge */}
        {normalizedImages.length > 1 && (
          <div className="absolute bottom-3 right-3 badge badge-neutral text-xs font-semibold px-2 py-1 backdrop-blur-md bg-neutral/80">
            {selectedIndex + 1} / {normalizedImages.length}
          </div>
        )}
      </div>

      {/* Thumbnails Row */}
      {normalizedImages.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {normalizedImages.map((item, idx) => {
            const isSelected = idx === selectedIndex;
            const isError = imageErrorMap[idx];

            return (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                  isSelected
                    ? "border-primary shadow-sm scale-105"
                    : "border-base-200 opacity-60 hover:opacity-100"
                }`}
                aria-label={`Afficher l'image ${idx + 1}`}
              >
                {!isError ? (
                  <Image
                    src={item.url}
                    alt=""
                    fill
                    sizes="80px"
                    loading="lazy"
                    className="object-cover"
                    onError={() =>
                      setImageErrorMap((prev) => ({ ...prev, [idx]: true }))
                    }
                  />
                ) : (
                  <div className="w-full h-full bg-base-200 flex items-center justify-center">
                    <ImageOff className="w-4 h-4 opacity-40" aria-hidden="true" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
