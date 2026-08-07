import React, { useState, useRef, useEffect } from "react";
import { Upload, X, Camera, RefreshCw, Check, Sparkles } from "lucide-react";
import { EXPERIENCES, ExperienceItem } from "../data";
import { saveImagesToDB } from "../lib/imageStorage";
import { uploadImage } from "../lib/uploadService";

interface ExperienceImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedExperienceId?: string;
  experiencesState: ExperienceItem[];
  onSaveExperienceImage: (expId: string, newImageUrl: string) => void;
}

// Compress base64 image
function compressExperienceDataUrl(
  dataUrl: string,
  maxWidth = 1600,
  maxHeight = 1200,
  quality = 0.85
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

export default function ExperienceImageModal({
  isOpen,
  onClose,
  selectedExperienceId,
  experiencesState,
  onSaveExperienceImage,
}: ExperienceImageModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentExpId, setCurrentExpId] = useState<string>(
    selectedExperienceId || EXPERIENCES[0].id
  );
  const [previewImage, setPreviewImage] = useState<string>("");
  const [urlInput, setUrlInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync state when opened or experience changed
  useEffect(() => {
    const activeId = selectedExperienceId || currentExpId || EXPERIENCES[0].id;
    setCurrentExpId(activeId);
    const exp = experiencesState.find((e) => e.id === activeId);
    if (exp) {
      setPreviewImage(exp.image);
    }
  }, [selectedExperienceId, isOpen, experiencesState]);

  const handleSelectExp = (id: string) => {
    setCurrentExpId(id);
    const exp = experiencesState.find((e) => e.id === id);
    if (exp) {
      setPreviewImage(exp.image);
    }
    setSaveSuccess(false);
  };

  if (!isOpen) return null;

  const currentExp = experiencesState.find((e) => e.id === currentExpId) || EXPERIENCES[0];
  const defaultExp = EXPERIENCES.find((e) => e.id === currentExpId) || EXPERIENCES[0];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      if (event.target?.result) {
        const rawUrl = event.target.result as string;
        const compressed = await compressExperienceDataUrl(rawUrl);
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

  const handleSave = async () => {
    if (!previewImage) return;

    setIsLoading(true);
    let finalUrl = previewImage;
    if (previewImage.startsWith("data:image")) {
      finalUrl = await uploadImage(previewImage, `experience_${currentExpId}`);
    }
    setIsLoading(false);

    onSaveExperienceImage(currentExpId, finalUrl);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1000);
  };

  const handleRestoreDefault = () => {
    setPreviewImage(defaultExp.image);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[#121212] border border-amber-950/30 rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative text-gray-200 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl text-white font-semibold flex items-center gap-2">
              <Sparkles className="text-[#e27826]" size={22} />
              Alterar Foto da Experiência
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Envie fotos reais para destacar os momentos e atrativos do Baruchy Chalés.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-zinc-800 hover:bg-zinc-700 text-gray-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="py-6 overflow-y-auto space-y-6 flex-1">
          {/* Select Experience Tab Bar */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
              Selecione a Experiência:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {experiencesState.map((exp) => {
                const isSelected = exp.id === currentExpId;
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => handleSelectExp(exp.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all text-xs font-medium cursor-pointer ${
                      isSelected
                        ? "bg-[#e27826]/20 border-[#e27826] text-white shadow-md"
                        : "bg-zinc-900 border-zinc-800 text-gray-400 hover:border-zinc-700 hover:text-gray-200"
                    }`}
                  >
                    <span className="line-clamp-2 block leading-tight font-semibold">
                      {exp.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-300 uppercase tracking-wider block">
                Pré-visualização: <span className="text-[#e27826]">{currentExp.title}</span>
              </label>
            </div>
            <div className="relative h-64 sm:h-72 rounded-xl overflow-hidden border border-zinc-700 bg-zinc-900 group">
              <img
                src={previewImage || currentExp.image}
                alt={currentExp.title}
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 flex items-end p-4">
                <span className="text-xs font-semibold text-white/90 bg-black/60 px-3 py-1.5 rounded-full border border-white/20 backdrop-blur-md">
                  {currentExp.title}
                </span>
              </div>
            </div>

            {/* Path info display box */}
            <div className="p-2.5 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between text-xs text-zinc-400">
              <span className="truncate pr-2 font-mono text-zinc-300">
                <strong className="text-[#e27826]">Caminho:</strong>{" "}
                {(previewImage || currentExp.image).startsWith("data:")
                  ? "data:image/... (Arquivo enviado)"
                  : (previewImage || currentExp.image)}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(previewImage || currentExp.image);
                  alert("Caminho copiado para a área de transferência!");
                }}
                className="text-xs text-[#e27826] hover:underline font-bold shrink-0 cursor-pointer"
              >
                Copiar
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Direct File Upload */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="p-3.5 bg-[#e27826] hover:bg-[#c9621b] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-orange-950/30"
            >
              <Upload size={16} />
              {isLoading ? "Processando..." : "Enviar Foto do Dispositivo"}
            </button>

            {/* Restore Original */}
            <button
              type="button"
              onClick={handleRestoreDefault}
              className="p-3.5 bg-zinc-800 hover:bg-zinc-700 text-gray-300 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer border border-zinc-700"
            >
              <RefreshCw size={16} />
              Restaurar Foto Original
            </button>
          </div>

          {/* Alternative URL / Local Path Input */}
          <div className="space-y-2 pt-2 border-t border-zinc-800">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
              Ou colar Caminho Local ou Link / URL da Imagem
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="/images/chale_forest_1784462748237.jpg ou https://..."
                className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#e27826]"
              />
              <button
                type="button"
                onClick={handleAddFromUrl}
                className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer border border-zinc-700"
              >
                Aplicar
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-gray-300 text-xs font-bold rounded-xl transition-all cursor-pointer"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isLoading || saveSuccess}
            className={`px-6 py-2.5 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all flex items-center gap-2 shadow-lg ${
              isLoading || saveSuccess
                ? "bg-amber-900/60 text-amber-200 cursor-not-allowed"
                : "bg-[#e27826] hover:bg-[#c9621b] cursor-pointer"
            }`}
          >
            {isLoading ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                <span>Salvando...</span>
              </>
            ) : saveSuccess ? (
              <>
                <Check size={16} className="text-green-300" />
                <span>Foto Salva com Sucesso!</span>
              </>
            ) : (
              <>
                <Check size={16} />
                <span>Salvar Imagem</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
