import React, { useState, useRef } from "react";
import { Upload, X, Trash2, Image as ImageIcon, Check, RefreshCw, Plus, MoveUp, MoveDown, Copy, Folder } from "lucide-react";
import { Chale } from "../types";
import { ORIGINAL_IMAGE_PATHS } from "../data";
import { uploadImage } from "../lib/uploadService";

interface ImageUploaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  chale: Chale;
  onSaveImages: (chaleId: string, newImages: string[]) => void;
}

// Utility to compress base64 images so they easily fit in browser storage
function compressImageDataUrl(
  dataUrl: string,
  maxWidth = 1600,
  maxHeight = 1600,
  quality = 0.82
): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith("data:image")) return Promise.resolve(dataUrl);

  return new Promise((resolve) => {
    const img = new Image();
    img.src = dataUrl;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > maxWidth || height > maxHeight) {
        if (width / height > maxWidth / maxHeight) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      } else {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
  });
}

export default function ImageUploaderModal({
  isOpen,
  onClose,
  chale,
  onSaveImages,
}: ImageUploaderModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Current working list of image URLs (Data URLs or path strings)
  const [imageList, setImageList] = useState<string[]>(() => [
    chale.mainImage,
    ...chale.galleryImages,
  ]);
  const [urlInput, setUrlInput] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Sync state when modal opens or chale changes
  React.useEffect(() => {
    if (isOpen) {
      setImageList([chale.mainImage, ...chale.galleryImages]);
      setSaveSuccess(false);
    }
  }, [isOpen, chale]);

  if (!isOpen) return null;

  // Process uploaded files into base64 Data URLs with compression
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsLoading(true);
    const rawFiles = Array.from(files);
    let filesProcessed = 0;
    const processedUrls: string[] = [];

    rawFiles.forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          const rawDataUrl = event.target.result as string;
          const compressed = await compressImageDataUrl(rawDataUrl, 1400, 1400, 0.82);
          processedUrls.push(compressed);
        }
        filesProcessed++;
        if (filesProcessed === rawFiles.length) {
          setImageList((prev) => [...prev, ...processedUrls]);
          setIsLoading(false);
          if (fileInputRef.current) fileInputRef.current.value = "";
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setImageList((prev) => [...prev, urlInput.trim()]);
    setUrlInput("");
  };

  const handleRemoveImage = (index: number) => {
    setImageList((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleMoveImage = (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === imageList.length - 1)
    ) {
      return;
    }
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const updated = [...imageList];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setImageList(updated);
  };

  const handleSave = async () => {
    if (imageList.length === 0) {
      alert("Adicione ao menos 1 foto para o chalé.");
      return;
    }
    setIsLoading(true);

    try {
      // Upload base64 images to server sequentially to get permanent /images/ URLs
      const uploadedPublicUrls: string[] = [];
      for (const img of imageList) {
        if (typeof img === "string" && img.startsWith("data:image")) {
          const publicUrl = await uploadImage(img, `chale_${chale.id}`);
          uploadedPublicUrls.push(publicUrl);
        } else {
          uploadedPublicUrls.push(img);
        }
      }

      setIsLoading(false);
      onSaveImages(chale.id, uploadedPublicUrls);
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        onClose();
      }, 1200);
    } catch (err) {
      console.error("Error saving chale images:", err);
      setIsLoading(false);
      onSaveImages(chale.id, imageList);
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        onClose();
      }, 1200);
    }
  };

  const handleRestoreDefaults = () => {
    if (confirm(`Deseja restaurar as fotos originais do ${chale.name}?`)) {
      localStorage.removeItem(`baruchy_custom_images_${chale.id}`);
      window.location.reload();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-[#111111] border border-amber-950/30 rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl relative">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-[#161616]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#e27826]/15 flex items-center justify-center text-[#e27826]">
              <Upload size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Gerenciar Fotos do {chale.name}
              </h3>
              <p className="text-xs text-gray-400 font-light">
                Faça upload das suas fotos reais ou altere a ordem das imagens do chalé
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Upload Dropzone Box */}
          <div className="border-2 border-dashed border-[#e27826]/40 hover:border-[#e27826] bg-[#e27826]/5 rounded-2xl p-6 text-center transition-all cursor-pointer group"
               onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              multiple
              className="hidden"
            />
            <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-[#e27826]/20 flex items-center justify-center text-[#e27826] group-hover:scale-110 transition-transform">
              <Upload size={24} />
            </div>
            <h4 className="text-sm font-bold text-white mb-1">
              Clique aqui para selecionar fotos do seu aparelho
            </h4>
            <p className="text-xs text-gray-400 font-light max-w-md mx-auto">
              Você pode selecionar 1 ou várias fotos (JPG, PNG, WEBP) do seu celular ou computador.
            </p>
            {isLoading && (
              <div className="mt-3 text-xs text-[#e27826] font-medium animate-pulse">
                Processando imagem... aguarde um instante.
              </div>
            )}
          </div>

          {/* Add via URL/Path Form */}
          <form onSubmit={handleAddUrl} className="flex gap-2">
            <input
              type="text"
              placeholder="Cole o caminho ou URL (/images/chale1_facade_night_1784673130889.jpg ou https://...)"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="flex-1 bg-black/60 border border-white/10 text-white text-xs rounded-xl px-4 py-2.5 outline-none focus:border-[#e27826] transition-colors"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Plus size={14} />
              <span>Adicionar Caminho</span>
            </button>
          </form>

          {/* Quick Select Original Project Image Paths */}
          <div className="bg-black/40 border border-white/10 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#e27826]">
              <Folder size={14} />
              <span>Caminhos das Imagens Originais do Projeto:</span>
            </div>
            <p className="text-[10px] text-gray-400 font-light">
              Clique em qualquer caminho abaixo para adicionar a imagem original ao chalé:
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {ORIGINAL_IMAGE_PATHS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (!imageList.includes(item.path)) {
                      setImageList((prev) => [...prev, item.path]);
                    }
                  }}
                  className="px-2.5 py-1 bg-zinc-800 hover:bg-[#e27826] hover:text-white text-zinc-300 text-[10px] font-medium rounded-lg border border-zinc-700/80 transition-colors cursor-pointer flex items-center gap-1"
                  title={item.path}
                >
                  <span>{item.name}</span>
                  <span className="opacity-60 text-[9px]">({item.path})</span>
                </button>
              ))}
            </div>
          </div>

          {/* Photo Preview List Grid */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
                <ImageIcon size={14} className="text-[#e27826]" />
                Fotos Selecionadas ({imageList.length})
              </h4>
              <span className="text-[10px] text-gray-500 font-light">
                A primeira foto será a Capa Principal do Chalé
              </span>
            </div>

            {imageList.length === 0 ? (
              <div className="p-8 text-center bg-black/30 border border-white/5 rounded-2xl text-xs text-gray-500">
                Nenhuma foto cadastrada. Faça upload acima!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {imageList.map((imgUrl, idx) => {
                  const isDataUrl = imgUrl.startsWith("data:");
                  const displayPath = isDataUrl
                    ? "data:image/... (Arquivo enviado)"
                    : imgUrl;

                  return (
                    <div
                      key={idx}
                      className={`relative rounded-xl overflow-hidden border ${
                        idx === 0
                          ? "border-[#e27826] ring-2 ring-[#e27826]/30"
                          : "border-white/10"
                      } bg-black flex flex-col group`}
                    >
                      <div className="relative h-36 w-full bg-black flex items-center justify-center overflow-hidden">
                        <img
                          src={imgUrl}
                          alt={`Foto ${idx + 1}`}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />

                        {/* Badge Cover */}
                        {idx === 0 && (
                          <span className="absolute top-2 left-2 bg-[#e27826] text-white text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider shadow z-10">
                            Capa Principal
                          </span>
                        )}

                        {/* Action Overlay Controls */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-2 z-10">
                          {idx > 0 && (
                            <button
                              type="button"
                              onClick={() => handleMoveImage(idx, "up")}
                              title="Mover para esquerda/cima"
                              className="p-1.5 bg-black/70 hover:bg-[#e27826] text-white rounded-lg transition-colors cursor-pointer"
                            >
                              <MoveUp size={14} />
                            </button>
                          )}

                          {idx < imageList.length - 1 && (
                            <button
                              type="button"
                              onClick={() => handleMoveImage(idx, "down")}
                              title="Mover para direita/baixo"
                              className="p-1.5 bg-black/70 hover:bg-[#e27826] text-white rounded-lg transition-colors cursor-pointer"
                            >
                              <MoveDown size={14} />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(imgUrl);
                              alert(`Caminho copiado: ${displayPath}`);
                            }}
                            title="Copiar Caminho"
                            className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors cursor-pointer"
                          >
                            <Copy size={14} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            title="Remover Foto"
                            className="p-1.5 bg-red-600/80 hover:bg-red-600 text-white rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Display Path Label below image */}
                      <div className="p-2 bg-zinc-950 border-t border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-400">
                        <span className="truncate pr-1 font-mono text-zinc-300" title={displayPath}>
                          {displayPath}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(imgUrl);
                          }}
                          className="text-[#e27826] hover:underline font-semibold shrink-0 cursor-pointer"
                        >
                          Copiar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Footer buttons */}
        <div className="p-5 border-t border-white/10 bg-[#161616] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleRestoreDefaults}
            className="text-xs text-gray-400 hover:text-amber-400 transition-colors flex items-center gap-1.5"
          >
            <RefreshCw size={12} />
            <span>Restaurar Fotos Padrão</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold rounded-xl transition-colors"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={isLoading || saveSuccess}
              className={`px-6 py-2.5 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-lg flex items-center gap-2 ${
                isLoading || saveSuccess
                  ? "bg-amber-900/60 text-amber-200 cursor-not-allowed"
                  : "bg-[#e27826] hover:bg-[#c9621b] cursor-pointer"
              }`}
            >
              {isLoading ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  <span>Processando e Salvando...</span>
                </>
              ) : saveSuccess ? (
                <>
                  <Check size={16} className="text-green-400" />
                  <span>Fotos Salvas com Sucesso!</span>
                </>
              ) : (
                <>
                  <Upload size={16} />
                  <span>Salvar Novas Fotos</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
