"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";

interface ImageGalleryProps {
  images: Array<string | { url?: string; key?: string; alt_text?: string | null; [key: string]: any }>;
  title: string;
}

export function ImageGallery({ images, title }: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageErrorMap, setImageErrorMap] = useState<Record<number, boolean>>({});

  const validImages: string[] = (images || [])
    .map((img) => {
      if (typeof img === "string") return img;
      return img?.url || img?.key || "";
    })
    .filter(Boolean);

  const currentImage = validImages[selectedIndex];
  const isCurrentError = imageErrorMap[selectedIndex];

  const handlePrev = () => {
    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : validImages.length - 1));
  };

  const handleNext = () => {
    setSelectedIndex((prev) => (prev < validImages.length - 1 ? prev + 1 : 0));
  };

  if (validImages.length === 0) {
    return (
      <div className="aspect-square w-full rounded-2xl bg-base-200 flex flex-col items-center justify-center text-base-content/40 border border-base-300">
        <ImageOff className="w-12 h-12 mb-2 opacity-40" />
        <span className="text-sm">Aucune photo disponible</span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Main Image View */}
      <div className="relative aspect-square w-full rounded-2xl bg-base-100 overflow-hidden border border-base-200 shadow-sm flex items-center justify-center">
        {currentImage && !isCurrentError ? (
          <img
            src={currentImage}
            alt={`${title} - image ${selectedIndex + 1}`}
            className="w-full h-full object-contain object-center"
            onError={() =>
              setImageErrorMap((prev) => ({ ...prev, [selectedIndex]: true }))
            }
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-base-content/40 p-6 text-center">
            <ImageOff className="w-10 h-10 mb-2 opacity-50" />
            <span className="text-xs">Image impossible à charger</span>
          </div>
        )}

        {/* Navigation Arrows (if > 1 image) */}
        {validImages.length > 1 && (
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
        {validImages.length > 1 && (
          <div className="absolute bottom-3 right-3 badge badge-neutral text-xs font-semibold px-2 py-1 backdrop-blur-md bg-neutral/80">
            {selectedIndex + 1} / {validImages.length}
          </div>
        )}
      </div>

      {/* Thumbnails Row */}
      {validImages.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {validImages.map((src, idx) => {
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
                  <img
                    src={src}
                    alt=""
                    className="w-full h-full object-cover"
                    onError={() =>
                      setImageErrorMap((prev) => ({ ...prev, [idx]: true }))
                    }
                  />
                ) : (
                  <div className="w-full h-full bg-base-200 flex items-center justify-center">
                    <ImageOff className="w-4 h-4 opacity-40" />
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
