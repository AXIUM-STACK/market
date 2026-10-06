"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Trash2,
  Star,
  ArrowLeft,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";

export interface ImagePreviewItem {
  id?: string;
  url: string;
  fileName?: string;
  isMain?: boolean;
  sortOrder?: number;
  isPending?: boolean;
}

export interface ImagePreviewProps {
  item: ImagePreviewItem;
  index: number;
  total: number;
  onSetMain?: (index: number) => void;
  onMoveUp?: (index: number) => void;
  onMoveDown?: (index: number) => void;
  onDelete: (index: number, id?: string) => Promise<void> | void;
  isDeleting?: boolean;
}

export function ImagePreview({
  item,
  index,
  total,
  onSetMain,
  onMoveUp,
  onMoveDown,
  onDelete,
  isDeleting = false,
}: ImagePreviewProps) {
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const isMain = item.isMain || index === 0;

  const handleDeleteClick = () => {
    setShowConfirmDelete(true);
  };

  const handleConfirmDelete = async () => {
    setShowConfirmDelete(false);
    await onDelete(index, item.id);
  };

  return (
    <>
      <div className="relative group rounded-2xl overflow-hidden border border-base-300 bg-base-200/50 aspect-square flex items-center justify-center transition-all duration-200 hover:shadow-md">
        {/* Affichage Image (next/image si URL distante HTTPS, sinon img pour blob URL local) */}
        {item.url.startsWith("blob:") || item.url.startsWith("data:") ? (
          <img
            src={item.url}
            alt={item.fileName || `Photo ${index + 1}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <Image
            src={item.url}
            alt={item.fileName || `Photo ${index + 1}`}
            fill
            sizes="(max-width: 768px) 33vw, 150px"
            className="object-cover"
          />
        )}

        {/* Badge "Principale" */}
        {isMain ? (
          <span className="absolute top-2 left-2 z-10 inline-flex items-center gap-1 bg-primary text-primary-content text-[10px] font-black px-2 py-0.5 rounded-full shadow-md">
            <Star className="w-2.5 h-2.5 fill-current" />
            Principale
          </span>
        ) : (
          onSetMain && (
            <button
              type="button"
              onClick={() => onSetMain(index)}
              className="absolute top-2 left-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity btn btn-circle btn-xs bg-black/70 text-white hover:bg-primary border-none shadow-md"
              title="Définir comme photo principale"
              aria-label="Définir comme photo principale"
            >
              <Star className="w-3 h-3" />
            </button>
          )
        )}

        {/* Badge "En attente" pour les fichiers locaux non encore téléversés */}
        {item.isPending && (
          <span className="absolute bottom-2 left-2 z-10 inline-flex items-center gap-1 bg-amber-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-md">
            En attente
          </span>
        )}

        {/* Bouton de suppression */}
        <button
          type="button"
          onClick={handleDeleteClick}
          disabled={isDeleting}
          className="absolute top-2 right-2 z-10 btn btn-circle btn-xs bg-black/70 text-white hover:bg-error border-none opacity-80 group-hover:opacity-100 transition-opacity shadow-md"
          title="Supprimer cette image"
          aria-label="Supprimer cette image"
        >
          <Trash2 className="w-3 h-3" />
        </button>

        {/* Contrôles de réorganisation (Déplacement gauche / droite) */}
        {total > 1 && (
          <div className="absolute bottom-2 inset-x-2 z-10 flex items-center justify-between pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
            {onMoveUp && index > 0 ? (
              <button
                type="button"
                onClick={() => onMoveUp(index)}
                className="pointer-events-auto btn btn-circle btn-xs bg-black/70 text-white hover:bg-base-100 hover:text-base-content border-none shadow-md"
                title="Déplacer vers la gauche"
              >
                <ArrowLeft className="w-3 h-3" />
              </button>
            ) : (
              <div />
            )}

            {onMoveDown && index < total - 1 ? (
              <button
                type="button"
                onClick={() => onMoveDown(index)}
                className="pointer-events-auto btn btn-circle btn-xs bg-black/70 text-white hover:bg-base-100 hover:text-base-content border-none shadow-md"
                title="Déplacer vers la droite"
              >
                <ArrowRight className="w-3 h-3" />
              </button>
            ) : (
              <div />
            )}
          </div>
        )}
      </div>

      {/* Boîte de confirmation de suppression (Section 25) */}
      {showConfirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-base-100 rounded-3xl p-6 max-w-sm w-full border border-base-200 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-error/10 text-error flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-bold text-base text-base-content">
                Supprimer cette image ?
              </h3>
              <p className="text-xs text-base-content/65">
                Cette action supprimera définitivement l&apos;image du produit.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmDelete(false)}
                className="btn btn-outline btn-sm rounded-xl"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="btn btn-error btn-sm rounded-xl text-white font-bold"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
