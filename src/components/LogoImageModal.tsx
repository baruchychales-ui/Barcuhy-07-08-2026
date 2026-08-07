import React, { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon, Check, RefreshCw, Camera } from "lucide-react";
import baruchyLogoFull from "./baruchy-logo-full.svg";
import { uploadImage } from "../lib/uploadService";

interface LogoImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLogoImage: string | null;
  onSaveLogoImage: (newLogoImage: string | null) => void;
}

// Compress data URL for high-res crisp logo while optimizing storage size
function compressLogoDataUrl(dataUrl: string, maxDimension = 1200): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith("data:image")) return Promise.resolve(dataUrl);

  // SVG data URLs can be used directly
  if (dataUrl.startsWith("data:image/svg+xml")) return Promise.resolve(dataUrl);

  return new Promise((resolve) => {
    const img = new Image();
    img.src = dataUrl;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/png"));
      } else {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
  });
}

export default function LogoImageModal({
  isOpen,
  onClose,
  currentLogoImage,
  onSaveLogoImage,
}: LogoImageModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const defaultLogo = baruchyLogoFull;

  const [previewImage, setPreviewImage] = useState<string>(
    currentLogoImage || defaultLogo
  );
  const [urlInput, setUrlInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  React.useEffect(() => {
    setPreviewImage(currentLogoImage || defaultLogo);
  }, [currentLogoImage, isOpen]);

  if (!isOpen) return null;

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      if (event.target?.result) {
        const rawUrl = event.target.result as string;
        const compressed = await compressLogoDataUrl(rawUrl);
        setPreviewImage(compressed);
      }
      setIsLoading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      if (event.target?.result) {
        const rawUrl = event.target.result as string;
        const compressed = await compressLogoDataUrl(rawUrl);
        setPreviewImage(compressed);
      }
      setIsLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsDataURL(file);
  };

  const handleAddFromUrl = () => {
    if (!urlInput.trim()) return;
    setPreviewImage(urlInput.trim());
    setUrlInput("");
  };

  const handleResetToDefault = () => {
    setPreviewImage(defaultLogo);
  };

  const handleSave = async () => {
    setIsLoading(true);
    let imageToSave: string | null = previewImage === defaultLogo ? null : previewImage;
    if (imageToSave && imageToSave.startsWith("data:image")) {
      imageToSave = await uploadImage(imageToSave, "logo");
    }
    onSaveLogoImage(imageToSave);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      setIsLoading(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-neutral-800 bg-neutral-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Alterar Imagem do Logo</h3>
              <p className="text-xs text-neutral-400">
                Envie o arquivo da sua imagem de logo com alta resolução (PNG, SVG, WEBP, JPG)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Preview Box */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Pré-visualização do Logo
            </label>
            <div className="relative aspect-video w-full rounded-xl bg-black border border-neutral-800 flex items-center justify-center p-6 overflow-hidden group">
              <div className="w-[132px] h-[132px] rounded-full bg-black/90 border border-[#e27826]/50 p-2.5 flex items-center justify-center shadow-2xl overflow-hidden shrink-0">
                <img
                  src={previewImage}
                  alt="Logo Preview"
                  className="w-[90%] h-[90%] max-w-full max-h-full object-contain filter drop-shadow-xl transform scale-90"
                />
              </div>
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 bg-amber-500 text-black text-xs font-bold rounded-lg shadow hover:bg-amber-400 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Trocar Imagem
                </button>
              </div>
            </div>

            {/* Path info box */}
            <div className="p-2.5 bg-neutral-950 border border-neutral-800 rounded-xl flex items-center justify-between text-xs text-neutral-400">
              <span className="truncate pr-2 font-mono text-neutral-300">
                <strong className="text-amber-500">Caminho:</strong>{" "}
                {previewImage.startsWith("data:")
                  ? "data:image/... (Arquivo enviado)"
                  : previewImage}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(previewImage);
                  alert("Caminho do logo copiado!");
                }}
                className="text-xs text-amber-500 hover:underline font-bold shrink-0 cursor-pointer"
              >
                Copiar
              </button>
            </div>
          </div>

          {/* Option 1: Upload File */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              1. Enviar Arquivo de Imagem
            </label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`w-full py-5 px-4 rounded-xl border-2 border-dashed ${
                isDragging
                  ? "border-amber-400 bg-amber-500/20 text-white scale-[1.01]"
                  : "border-neutral-700 hover:border-amber-500/60 bg-neutral-950/50 hover:bg-neutral-800/50 text-neutral-200"
              } transition-all flex flex-col items-center justify-center gap-2 cursor-pointer group text-center`}
            >
              <Upload className="w-6 h-6 text-amber-500 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-semibold">
                Clique aqui para selecionar ou Arraste o arquivo do seu Logo
              </span>
              <span className="text-xs text-neutral-400">
                Suporta imagens PNG (fundo transparente), SVG, WEBP ou JPG
              </span>
            </div>
          </div>

          {/* Option 2: Image URL */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              2. Ou Inserir Link/URL da Imagem
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://exemplo.com/meu-logo.png"
                className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={handleAddFromUrl}
                disabled={!urlInput.trim()}
                className="px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-white text-sm font-medium rounded-xl transition-colors"
              >
                Carregar
              </button>
            </div>
          </div>

          {/* Reset button */}
          {previewImage !== defaultLogo && (
            <div className="pt-2 border-t border-neutral-800 flex justify-end">
              <button
                type="button"
                onClick={handleResetToDefault}
                className="text-xs text-neutral-400 hover:text-amber-400 flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Restaurar logo vetor original
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-neutral-800 bg-neutral-950/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-medium text-neutral-400 hover:text-white transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isLoading}
            className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer"
          >
            {saveSuccess ? (
              <>
                <Check className="w-4 h-4" />
                Salvo com Sucesso!
              </>
            ) : isLoading ? (
              "Salvando..."
            ) : (
              <>
                <Check className="w-4 h-4" />
                Salvar Novo Logo
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
