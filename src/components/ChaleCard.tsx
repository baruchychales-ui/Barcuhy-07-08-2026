import React, { useState } from "react";
import {
  Bath,
  Flame,
  Tv,
  Wine,
  Wifi,
  Coffee,
  Sparkles,
  Wind,
  TreePine,
  Compass,
  Droplet,
  Thermometer,
  Users,
  ChefHat,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Check,
  Bed,
  UtensilsCrossed,
  Armchair,
  Upload,
  Camera,
  X,
  Copy,
} from "lucide-react";
import { Chale } from "../types";
import ImageUploaderModal from "./ImageUploaderModal";

interface ChaleCardProps {
  key?: string;
  chale: Chale;
  onSelectChale: (chaleId: string) => void;
  onSaveImages?: (chaleId: string, newImages: string[]) => void;
  isAdmin?: boolean;
}

// Icon mapper helper to dynamically render Lucide icons in a safe way
const iconMap: Record<string, React.ComponentType<any>> = {
  Bath,
  Flame,
  Tv,
  Wine,
  Wifi,
  Coffee,
  Sparkles,
  Wind,
  TreePine,
  Compass,
  Droplet,
  Thermometer,
  Users,
  ChefHat,
  Bed,
  UtensilsCrossed,
  Armchair,
};

export default function ChaleCard({ chale, onSelectChale, onSaveImages, isAdmin = false }: ChaleCardProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isUploaderOpen, setIsUploaderOpen] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Collect all gallery images starting with the main one
  const images = [chale.mainImage, ...chale.galleryImages];

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImageIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleSelect = () => {
    onSelectChale(chale.id);
  };

  const handleInternalSaveImages = (chaleId: string, newImages: string[]) => {
    if (onSaveImages) {
      onSaveImages(chaleId, newImages);
    } else {
      // Fallback save to localStorage and reload
      localStorage.setItem(`baruchy_custom_images_${chaleId}`, JSON.stringify(newImages));
      window.location.reload();
    }
  };

  return (
    <>
      <div
        className="bg-[#0e0e0e] border border-amber-950/10 rounded-2xl overflow-hidden group shadow-xl hover:shadow-orange-950/5 hover:border-amber-950/30 transition-all duration-500 flex flex-col lg:flex-row h-full relative"
        id={`chale-card-${chale.id}`}
      >
        {/* Photo Gallery Area */}
        <div 
          className="relative w-full lg:w-1/2 h-[340px] sm:h-[420px] lg:h-auto overflow-hidden bg-zinc-900 cursor-pointer group/photo"
          onClick={() => setIsLightboxOpen(true)}
          title="Clique para ampliar a foto em tela cheia"
        >
          {/* Main image - object-cover for full card filling */}
          <img
            src={images[activeImageIndex]}
            alt={`${chale.name} - Imagem ${activeImageIndex + 1}`}
            className="w-full h-full object-cover transition-transform duration-700 group-hover/photo:scale-105 contrast-[1.02] saturate-[1.04] brightness-[1.02]"
            referrerPolicy="no-referrer"
            id={`chale-image-${chale.id}-${activeImageIndex}`}
          />

          {/* Ambient gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/30 pointer-events-none" />

          {/* Zoom indication icon */}
          <div className="absolute bottom-4 left-4 bg-black/60 hover:bg-black/80 text-white/90 text-[10px] font-medium px-2.5 py-1.5 rounded-lg backdrop-blur-md border border-white/10 flex items-center gap-1.5 opacity-0 group-hover/photo:opacity-100 transition-opacity duration-300 z-10">
            <Maximize2 size={12} className="text-[#e27826]" />
            <span>Clique para Ampliar Foto</span>
          </div>

          {/* Previous/Next buttons */}
        <button
          onClick={handlePrevImage}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-[#e27826] text-white flex items-center justify-center backdrop-blur-sm transition-all duration-300 opacity-0 group-hover:opacity-100 focus:opacity-100 z-10 cursor-pointer"
          aria-label="Imagem anterior"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          onClick={handleNextImage}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-[#e27826] text-white flex items-center justify-center backdrop-blur-sm transition-all duration-300 opacity-0 group-hover:opacity-100 focus:opacity-100 z-10 cursor-pointer"
          aria-label="Próxima imagem"
        >
          <ChevronRight size={20} />
        </button>

        {/* Bullet indicators */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={(e) => {
                e.stopPropagation();
                setActiveImageIndex(index);
              }}
              className={`w-2 h-2 rounded-full transition-all duration-300 cursor-pointer ${
                index === activeImageIndex ? "w-6 bg-[#e27826]" : "bg-white/40 hover:bg-white/70"
              }`}
              aria-label={`Ir para imagem ${index + 1}`}
            />
          ))}
        </div>

        {/* Badge of Excellence */}
        <div className="absolute top-6 left-6 px-4 py-1.5 bg-[#e27826] text-white text-[10px] font-bold uppercase tracking-widest rounded shadow-md z-10">
          {chale.id === "master" ? "Chalé 1" : "Chalé 2"}
        </div>

        {/* Upload / Change Photos Button - Admin Only */}
        {isAdmin && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsUploaderOpen(true);
            }}
            className="absolute top-6 right-6 bg-black/80 hover:bg-[#e27826] text-white text-xs font-bold px-3.5 py-1.5 rounded-xl backdrop-blur-md border border-white/20 shadow-xl flex items-center gap-1.5 transition-all duration-300 z-20 cursor-pointer group/btn"
            title={`Fazer upload ou alterar fotos do ${chale.name}`}
          >
            <Camera size={14} className="text-[#e27826] group-hover/btn:text-white transition-colors" />
            <span>Alterar Fotos ({chale.name})</span>
          </button>
        )}
      </div>

      {/* Details/Description Area */}
      <div className="w-full lg:w-1/2 p-6 sm:p-8 flex flex-col justify-between" id={`chale-details-${chale.id}`}>
        <div>
          {/* Header Specs */}
          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
            <h3 className="font-sans text-2xl font-bold tracking-tight text-white group-hover:text-[#e27826] transition-colors">
              {chale.name}
            </h3>
            <div className="text-right">
              <span className="text-xs text-gray-400 block tracking-wider uppercase">Por Noite</span>
              <span className="text-xl font-bold text-[#e27826]">
                R$ {chale.priceDisplay || chale.pricePerNight.toLocaleString("pt-BR")}
              </span>
            </div>
          </div>

          {/* Quick Stats: Capacity, Size, Outdoor Area */}
          <div className="flex flex-wrap gap-x-4 gap-y-2 mb-5 text-gray-400 text-xs">
            <div className="flex items-center gap-1.5">
              <Users size={14} className="text-[#e27826]" />
              <span>Até {chale.maxGuests} Hóspedes</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Maximize2 size={14} className="text-[#e27826]" />
              <span>Tamanho do Chalé: {chale.sizeSqm} m²</span>
            </div>
            {chale.outdoorSizeSqm && (
              <div className="flex items-center gap-1.5">
                <Compass size={14} className="text-[#e27826]" />
                <span>Área Externa: {chale.outdoorSizeSqm} m²</span>
              </div>
            )}
          </div>

          {/* Short description */}
          <p className="text-gray-300 text-sm leading-relaxed mb-6 font-light text-justify">
            {chale.shortDescription}
          </p>

          {/* Core Feature Icons */}
          <div className="mb-6">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-3">
              Comodidades em Destaque
            </span>
            <div className="grid grid-cols-3 gap-y-3 gap-x-2">
              {chale.features.map((feature, idx) => {
                const IconComponent = iconMap[feature.iconName] || Sparkles;
                return (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-white/5 border border-white/5 p-2 rounded-lg text-gray-300 hover:bg-white/10 transition-colors"
                  >
                    <IconComponent size={14} className="text-[#e27826] shrink-0" />
                    <span className="text-[11px] truncate">{feature.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bullet highlights */}
          <div className="mb-8 border-t border-white/5 pt-5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-3">
              O que torna este chalé incrível
            </span>
            <ul className="space-y-2">
              {chale.highlights.map((highlight, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-gray-300">
                  <Check size={14} className="text-green-500 shrink-0 mt-0.5" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-auto pt-2 flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleSelect}
            className="flex-1 py-3.5 bg-transparent border border-[#e27826] hover:bg-[#e27826] text-[#e27826] hover:text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            Simular Estadia Neste Chalé
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setIsUploaderOpen(true)}
              className="py-3.5 px-4 bg-zinc-900 hover:bg-[#e27826] text-zinc-300 hover:text-white border border-zinc-800 hover:border-[#e27826] text-xs font-bold rounded-xl transition-all duration-300 shadow-md flex items-center justify-center gap-2 cursor-pointer shrink-0"
              title={`Fazer upload ou gerenciar fotos do ${chale.name}`}
            >
              <Upload size={15} />
              <span>Mudar Fotos</span>
            </button>
          )}
        </div>
      </div>
    </div>

    {/* Image Uploader Modal */}
    <ImageUploaderModal
      isOpen={isUploaderOpen}
      onClose={() => setIsUploaderOpen(false)}
      chale={chale}
      onSaveImages={handleInternalSaveImages}
    />

    {/* Fullscreen Lightbox Modal */}
    {isLightboxOpen && (
      <div 
        className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-between p-4 sm:p-6 animate-fade-in"
        onClick={() => setIsLightboxOpen(false)}
      >
        {/* Header toolbar */}
        <div 
          className="w-full flex flex-wrap items-center justify-between gap-2 z-10 max-w-6xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#e27826] uppercase tracking-wider bg-[#e27826]/10 px-3 py-1 rounded-full border border-[#e27826]/30">
              {chale.name}
            </span>
            <span className="text-xs text-gray-400 font-light hidden sm:inline">
              Foto {activeImageIndex + 1} de {images.length}
            </span>
            <div className="flex items-center gap-1.5 bg-black/60 border border-white/10 px-3 py-1 rounded-full text-[10px] text-zinc-300 font-mono">
              <span className="truncate max-w-[160px] sm:max-w-[280px]">
                {images[activeImageIndex]?.startsWith("data:")
                  ? "data:image/..."
                  : images[activeImageIndex]}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(images[activeImageIndex]);
                  alert(`Caminho copiado: ${images[activeImageIndex]}`);
                }}
                className="text-[#e27826] hover:underline font-bold flex items-center gap-0.5 ml-1 cursor-pointer"
                title="Copiar caminho da imagem"
              >
                <Copy size={10} />
                <span>Copiar</span>
              </button>
            </div>

            {/* Quick Upload Button in Lightbox Header */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setIsLightboxOpen(false);
                  setIsUploaderOpen(true);
                }}
                className="px-3 py-1 bg-[#e27826] hover:bg-[#c9621b] text-white text-[11px] font-bold rounded-full shadow flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Upload size={12} />
                <span>Fazer Upload de Novas Fotos</span>
              </button>
            )}
          </div>

          <button
            onClick={() => setIsLightboxOpen(false)}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer ml-auto"
            title="Fechar (Esc)"
          >
            <X size={20} />
          </button>
        </div>

        {/* Main image container uncropped */}
        <div 
          className="relative flex-1 w-full max-w-6xl flex items-center justify-center my-4 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src={images[activeImageIndex]}
            alt={`${chale.name} - Foto ${activeImageIndex + 1}`}
            className="max-w-full max-h-[82vh] object-contain rounded-2xl shadow-2xl transition-all duration-300"
            referrerPolicy="no-referrer"
          />

          {/* Navigation Arrows */}
          <button
            onClick={handlePrevImage}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/70 hover:bg-[#e27826] text-white flex items-center justify-center backdrop-blur-md border border-white/10 transition-all cursor-pointer shadow-2xl"
            title="Foto Anterior"
          >
            <ChevronLeft size={24} />
          </button>

          <button
            onClick={handleNextImage}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/70 hover:bg-[#e27826] text-white flex items-center justify-center backdrop-blur-md border border-white/10 transition-all cursor-pointer shadow-2xl"
            title="Próxima Foto"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        {/* Thumbnails row */}
        <div 
          className="flex items-center gap-2 overflow-x-auto max-w-4xl py-2 px-4 bg-black/50 border border-white/10 rounded-2xl backdrop-blur-md z-10"
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveImageIndex(idx)}
              className={`w-14 h-10 rounded-lg overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                activeImageIndex === idx
                  ? "border-[#e27826] scale-110 ring-2 ring-[#e27826]/40"
                  : "border-transparent opacity-50 hover:opacity-100"
              }`}
            >
              <img
                src={img}
                alt=""
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </button>
          ))}
        </div>
      </div>
    )}
    </>
  );
}
