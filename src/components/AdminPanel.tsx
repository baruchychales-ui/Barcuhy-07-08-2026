/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Settings, Save, Phone, DollarSign, Home, RefreshCw, Trash2, Edit3, X, HelpCircle, Check, Camera, Upload, Copy, Folder, Eye, Lock, Unlock } from 'lucide-react';
import { BookingSettings, DayData, Chale } from '../types';
import { formatCurrency, parseYYYYMMDD, getPriceForDate } from '../dateHelpers';
import { CHALES, ORIGINAL_IMAGE_PATHS } from '../data';
import ImageUploaderModal from './ImageUploaderModal';
import { saveImagesToDB } from '../lib/imageStorage';

interface AdminPanelProps {
  key?: React.Key;
  settings: BookingSettings;
  setSettings: React.Dispatch<React.SetStateAction<BookingSettings>>;
  dayData: Record<string, DayData>;
  setDayData: React.Dispatch<React.SetStateAction<Record<string, DayData>>>;
  onClearCalendar: () => void;
  onSyncCalendar: () => void;
  isSyncing: boolean;
  editingDate: string | null;
  setEditingDate: React.Dispatch<React.SetStateAction<string | null>>;
}

export default function AdminPanel({
  settings,
  setSettings,
  dayData,
  setDayData,
  onClearCalendar,
  onSyncCalendar,
  isSyncing,
  editingDate,
  setEditingDate,
}: AdminPanelProps) {
  // Local settings form state
  const [propName, setPropName] = useState(settings.propertyName);
  const [phone, setPhone] = useState(settings.whatsappNumber);
  const [basePrice, setBasePrice] = useState(settings.defaultPrice);

  // Status messages
  const [globalSaveSuccess, setGlobalSaveSuccess] = useState(false);
  const [daySaveSuccess, setDaySaveSuccess] = useState(false);

  // Local state for editing individual day specs
  const [dayPrice, setDayPrice] = useState<string>('');
  const [dayNote, setDayNote] = useState<string>('');
  const [dayStatus, setDayStatus] = useState<'available' | 'blocked'>('available');

  // Local state for photo uploader modal
  const [selectedChaleForModal, setSelectedChaleForModal] = useState<Chale | null>(null);
  const [showPathGuide, setShowPathGuide] = useState<boolean>(true);

  const handleSaveImagesFromAdmin = (chaleId: string, newImages: string[]) => {
    fetch("/api/site-images", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chales: { [chaleId]: newImages } }),
    })
      .then((res) => res.json())
      .then((data) => {
        const finalImages = data.siteImages?.chales?.[chaleId] || newImages;
        saveImagesToDB(`baruchy_custom_images_${chaleId}`, finalImages);
        window.dispatchEvent(
          new CustomEvent("chale_images_updated", {
            detail: { chaleId, newImages: finalImages },
          })
        );
      })
      .catch((err) => {
        console.error("Error saving chalet images to server:", err);
        saveImagesToDB(`baruchy_custom_images_${chaleId}`, newImages);
        window.dispatchEvent(
          new CustomEvent("chale_images_updated", {
            detail: { chaleId, newImages },
          })
        );
      });
  };

  // Load individual day detail into editor when editingDate changes
  React.useEffect(() => {
    if (editingDate) {
      const currentDay = dayData[editingDate] || { status: 'available' };
      setDayStatus(currentDay.status);
      setDayPrice(currentDay.price ? String(currentDay.price) : '');
      setDayNote(currentDay.note || '');
    }
  }, [editingDate, dayData]);

  // Save global settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const newSettings = {
      propertyName: propName,
      whatsappNumber: phone,
      defaultPrice: Number(basePrice) || 0,
    };
    setSettings(newSettings);

    const chaleKey = propName.includes("2") || propName.toLowerCase().includes("floresta") ? "forest" : "master";
    fetch("/api/calendar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chaleId: chaleKey,
        settings: newSettings,
      }),
    }).catch((err) => console.error("Error saving settings to /api/calendar:", err));

    setGlobalSaveSuccess(true);
    setTimeout(() => setGlobalSaveSuccess(false), 4000);
  };

  // Save specific day detail override
  const handleSaveDayDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDate) return;

    setDayData((prev) => {
      const updated = { ...prev };
      updated[editingDate] = {
        status: dayStatus,
        price: dayPrice ? Number(dayPrice) : undefined,
        note: dayNote ? dayNote : undefined,
      };

      const chaleKey = propName.includes("2") || propName.toLowerCase().includes("floresta") ? "forest" : "master";
      fetch("/api/calendar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chaleId: chaleKey,
          dayData: updated,
        }),
      })
        .then(() => {
          window.dispatchEvent(
            new CustomEvent("baruchy_daydata_updated", { detail: { chaleId: chaleKey } })
          );
        })
        .catch((err) => console.error("Error saving dayData to /api/calendar:", err));

      return updated;
    });

    setDaySaveSuccess(true);
    setTimeout(() => {
      setDaySaveSuccess(false);
      setEditingDate(null);
    }, 1000);
  };

  // Format date for readable label (e.g. 2026-07-18 -> 18 de Julho)
  const formatEditDateLabel = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const day = parseInt(parts[2], 10);
    const monthIndex = parseInt(parts[1], 10) - 1;
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return `${day} de ${months[monthIndex]}`;
  };

  return (
    <div className="bg-[#0c0c0c] border border-amber-950/15 rounded-3xl p-5 md:p-6 space-y-6 shadow-2xl relative overflow-hidden" id="admin-panel-container">
      {/* Decorative ambient background */}
      <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-orange-950/10 blur-3xl pointer-events-none" />

      {/* Header section */}
      <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3 relative z-10">
        <div className="flex items-center gap-2">
          <Settings className="text-[#e27826]" size={18} />
          <h3 className="text-base font-bold text-white tracking-tight uppercase tracking-widest">
            Painel de Administração
          </h3>
        </div>
        <span className="text-[9px] bg-[#e27826]/10 text-[#e27826] border border-[#e27826]/20 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
          Modo Proprietário
        </span>
      </div>

      {/* Helper guide */}
      <div className="bg-amber-950/10 border border-amber-900/20 p-3.5 rounded-2xl text-xs text-amber-200/80 space-y-1 relative z-10">
        <p className="font-bold flex items-center gap-1.5 text-[#e27826]">
          <HelpCircle size={14} className="shrink-0" /> Como gerenciar o bloqueio de agenda?
        </p>
        <ul className="list-disc pl-4 space-y-1 mt-1 opacity-90">
          <li><strong>Bloqueio Rápido:</strong> Clique direto em qualquer dia no calendário da seção "Disponibilidade" acima para alternar instantaneamente entre 🟢 Disponível e 🔴 Bloqueado.</li>
          <li><strong>Bloqueio em Lote por Período:</strong> Utilize o botão <code>"Bloquear Período na Agenda"</code> acima do calendário para escolher a data inicial e final e fechar a agenda de uma só vez (ex: manutenção ou reservas via Airbnb/WhatsApp).</li>
          <li><strong>Valores Diferenciados:</strong> Ao clicar no dia, você pode ajustar o valor da diária para feriados ou adicionar anotações internas.</li>
        </ul>
      </div>

      {/* Section 1: Customize day overrides (Conditional editor) */}
      {editingDate && (
        <form onSubmit={handleSaveDayDetails} className="bg-zinc-900/30 border border-zinc-800/80 p-4 rounded-2xl space-y-3.5 relative z-10" id="day-override-form">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#e27826]"></span>
              Editar Dia: {formatEditDateLabel(editingDate)}
            </h4>
            <button
              type="button"
              onClick={() => setEditingDate(null)}
              className="text-zinc-500 hover:text-white p-1 rounded-full hover:bg-white/5 transition-colors"
            >
              <X size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Status Select */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1">Status da Data</label>
              <select
                value={dayStatus}
                onChange={(e) => setDayStatus(e.target.value as 'available' | 'blocked')}
                className="w-full text-xs bg-[#121212] border border-zinc-800 text-gray-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#e27826] transition-colors"
              >
                <option value="available">🟢 Disponível</option>
                <option value="blocked">🔴 Reservado / Bloqueado</option>
              </select>
            </div>

            {/* Price Override */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1">Valor da Diária (R$)</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-zinc-500 text-xs">R$</span>
                <input
                  type="number"
                  placeholder={editingDate ? String(getPriceForDate(parseYYYYMMDD(editingDate))) : String(settings.defaultPrice)}
                  value={dayPrice}
                  onChange={(e) => setDayPrice(e.target.value)}
                  className="w-full text-xs bg-[#121212] border border-zinc-800 text-gray-200 rounded-xl pl-8 pr-3 py-2.5 outline-none focus:border-[#e27826] transition-colors"
                />
              </div>
            </div>
          </div>

          {/* Admin Note */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1">Notas / Detalhes (Ex: "Hóspedes: João - Airbnb")</label>
            <input
              type="text"
              placeholder="Opcional. Uso interno privado"
              value={dayNote}
              onChange={(e) => setDayNote(e.target.value)}
              className="w-full text-xs bg-[#121212] border border-zinc-800 text-gray-200 rounded-xl px-3 py-2.5 outline-none focus:border-[#e27826] transition-colors"
            />
          </div>

          <div className="flex gap-2 items-center">
            <button
              type="submit"
              disabled={daySaveSuccess}
              className="flex-1 py-2.5 bg-[#e27826] hover:bg-[#c9621b] text-white text-xs font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:bg-emerald-600 disabled:text-white"
            >
              {daySaveSuccess ? (
                <>
                  <Check size={13} /> Salvo!
                </>
              ) : (
                <>
                  <Save size={13} /> Salvar Alterações
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setEditingDate(null)}
              className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {/* Section 2: Global Configuration */}
      <form onSubmit={handleSaveSettings} className="space-y-4 relative z-10" id="global-settings-form">
        <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800 pb-1.5">
          Ajustes Gerais do Imóvel
        </h4>

        {/* Property Name */}
        <div className="space-y-1">
          <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-1">
            <Home size={12} className="text-[#e27826]" /> Nome da Propriedade (Cabana / Localização)
          </label>
          <input
            type="text"
            required
            value={propName}
            onChange={(e) => setPropName(e.target.value)}
            className="w-full text-xs bg-[#121212] border border-zinc-800 text-gray-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-[#e27826] transition-colors"
            placeholder="Ex: Baruchy Chale 1 — Camisão/MS"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* WhatsApp Phone */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-1">
              <Phone size={12} className="text-[#e27826]" /> WhatsApp para Reservas
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full text-xs bg-[#121212] border border-zinc-800 text-gray-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-[#e27826] transition-colors"
              placeholder="Ex: 5567999999999"
            />
          </div>

          {/* Base price */}
          <div className="space-y-1">
            <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-1">
              <DollarSign size={12} className="text-[#e27826]" /> Valor Padrão Backup (R$)
            </label>
            <input
              type="number"
              required
              min="0"
              value={basePrice}
              onChange={(e) => setBasePrice(Number(e.target.value) || 0)}
              className="w-full text-xs bg-[#121212] border border-zinc-800 text-gray-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-[#e27826] transition-colors"
              placeholder="Ex: 450"
            />
            <span className="block text-[9px] text-zinc-500 leading-normal">
              Os preços padrão são <strong>R$ 630</strong> (Seg a Qui) e <strong>R$ 700</strong> (Sex a Dom). Este campo serve apenas como backup.
            </span>
          </div>
        </div>

        {/* Save button and status */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            type="submit"
            className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all border border-zinc-700/50 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Save size={13} />
            Atualizar Configurações Gerais
          </button>
          {globalSaveSuccess && (
            <div className="w-full sm:w-auto px-4 py-2 bg-emerald-950/20 border border-emerald-900/30 text-emerald-400 rounded-xl text-[11px] text-center font-semibold flex items-center justify-center gap-1 shrink-0 animate-fade-in">
              <Check size={12} /> Configurações salvas!
            </div>
          )}
        </div>
      </form>

      {/* Section: Gestão de Fotos dos Chalés */}
      <div className="space-y-3 pt-3 border-t border-zinc-800 relative z-10">
        <h4 className="text-[10px] font-bold text-[#e27826] uppercase tracking-widest pb-1 flex items-center gap-1.5">
          <Camera size={14} /> Fotos do Site e Cabanas
        </h4>
        <p className="text-[11px] text-zinc-400 font-light">
          Faça upload direto das suas fotos reais do seu celular ou computador para atualizar o site instantaneamente.
        </p>

        {/* Hero Capa Banner button & Experiences photos button */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
          <button
            type="button"
            onClick={() => {
              const openHeroModal = (window as any).__openHeroModal;
              if (openHeroModal) {
                openHeroModal();
              } else {
                window.dispatchEvent(new CustomEvent("open_hero_modal"));
              }
            }}
            className="p-3 bg-[#e27826]/10 hover:bg-[#e27826]/20 border border-[#e27826]/40 hover:border-[#e27826] rounded-xl text-left transition-all flex items-center justify-between group cursor-pointer shadow-md"
          >
            <div>
              <span className="text-xs font-bold text-[#e27826] block group-hover:text-white transition-colors">
                Foto de Capa Principal
              </span>
              <span className="text-[10px] text-zinc-400 font-light block mt-0.5">
                Imagem de fundo do topo do site
              </span>
            </div>
            <div className="w-7 h-7 rounded-lg bg-[#e27826] text-white flex items-center justify-center transition-colors shrink-0">
              <Camera size={14} />
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              const openExpModal = (window as any).__openExpModal;
              if (openExpModal) {
                openExpModal();
              } else {
                window.dispatchEvent(new CustomEvent("open_exp_modal"));
              }
            }}
            className="p-3 bg-[#e27826]/10 hover:bg-[#e27826]/20 border border-[#e27826]/40 hover:border-[#e27826] rounded-xl text-left transition-all flex items-center justify-between group cursor-pointer shadow-md"
          >
            <div>
              <span className="text-xs font-bold text-[#e27826] block group-hover:text-white transition-colors">
                Fotos das Experiências
              </span>
              <span className="text-[10px] text-zinc-400 font-light block mt-0.5">
                Fogueira, Café, Ofurô e Romance
              </span>
            </div>
            <div className="w-7 h-7 rounded-lg bg-[#e27826] text-white flex items-center justify-center transition-colors shrink-0">
              <Camera size={14} />
            </div>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {CHALES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                const stored = localStorage.getItem(`baruchy_custom_images_${c.id}`);
                let currentChale = c;
                if (stored) {
                  try {
                    const parsed = JSON.parse(stored);
                    if (parsed.length > 0) {
                      currentChale = {
                        ...c,
                        mainImage: parsed[0],
                        galleryImages: parsed.slice(1),
                      };
                    }
                  } catch (e) {}
                }
                setSelectedChaleForModal(currentChale);
              }}
              className="p-3 bg-[#121212] hover:bg-[#181818] border border-[#e27826]/30 hover:border-[#e27826] rounded-xl text-left transition-all flex items-center justify-between group cursor-pointer shadow-md"
            >
              <div>
                <span className="text-xs font-bold text-white block group-hover:text-[#e27826] transition-colors">
                  {c.name}
                </span>
                <span className="text-[10px] text-zinc-400 font-light block mt-0.5">
                  Clique para upload de fotos
                </span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-[#e27826]/10 text-[#e27826] flex items-center justify-center group-hover:bg-[#e27826] group-hover:text-white transition-colors">
                <Upload size={14} />
              </div>
            </button>
          ))}
        </div>

        {/* List of Original Image Paths */}
        <div className="mt-4 bg-zinc-950/80 border border-zinc-800/80 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold text-[#e27826] flex items-center gap-1.5 uppercase tracking-wider">
              <Folder size={14} />
              Caminhos das Imagens Originais do Projeto
            </h5>
            <button
              type="button"
              onClick={() => setShowPathGuide((prev) => !prev)}
              className="text-[10px] text-zinc-400 hover:text-white flex items-center gap-1 bg-zinc-800 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
            >
              <Eye size={12} />
              {showPathGuide ? "Ocultar Caminhos" : "Mostrar Caminhos"}
            </button>
          </div>

          {showPathGuide && (
            <div className="space-y-2 pt-1">
              <p className="text-[11px] text-zinc-400">
                Abaixo estão todos os caminhos relativos de imagens oficiais do projeto. Você pode copiar qualquer caminho com 1 clique para usar nos formulários de fotos:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-1">
                {ORIGINAL_IMAGE_PATHS.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 bg-[#111111] border border-zinc-800 rounded-xl flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <img
                        src={item.path}
                        alt={item.name}
                        className="w-10 h-10 rounded-lg object-cover bg-black shrink-0 border border-zinc-800"
                        referrerPolicy="no-referrer"
                      />
                      <div className="overflow-hidden">
                        <span className="font-bold text-white block text-[11px] truncate">
                          {item.name}
                        </span>
                        <span className="font-mono text-[10px] text-[#e27826] block truncate">
                          {item.path}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(item.path);
                        alert(`Caminho copiado: ${item.path}`);
                      }}
                      className="px-2.5 py-1.5 bg-[#e27826]/10 hover:bg-[#e27826] text-[#e27826] hover:text-white rounded-lg transition-colors shrink-0 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                      title="Copiar caminho para a área de transferência"
                    >
                      <Copy size={12} />
                      Copiar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Section 3: Dangerous/Advanced Commands */}
      <div className="space-y-3 pt-3 border-t border-zinc-800 relative z-10">
        <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pb-1">
          Ações Rápidas da Agenda
        </h4>
        <div className="grid grid-cols-2 gap-3">
          {/* Synchronize */}
          <button
            type="button"
            onClick={onSyncCalendar}
            disabled={isSyncing}
            className={`py-2.5 border border-emerald-900/30 bg-emerald-950/10 text-emerald-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-1.5 transition-all hover:bg-emerald-950/20 cursor-pointer ${
              isSyncing ? 'animate-pulse opacity-60' : ''
            }`}
          >
            <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
            {isSyncing ? 'Sincronizando...' : 'Simular Sincronismo'}
          </button>

          {/* Reset calendar */}
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Tem certeza que deseja resetar todas as datas da agenda para o padrão disponível?')) {
                onClearCalendar();
              }
            }}
            className="py-2.5 border border-red-900/30 bg-red-950/10 text-red-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-1.5 transition-all hover:bg-red-950/20 cursor-pointer"
          >
            <Trash2 size={12} />
            Liberar Todas as Datas
          </button>
        </div>
      </div>

      {/* Image Uploader Modal when opened from Admin Panel */}
      {selectedChaleForModal && (
        <ImageUploaderModal
          isOpen={!!selectedChaleForModal}
          onClose={() => setSelectedChaleForModal(null)}
          chale={selectedChaleForModal}
          onSaveImages={handleSaveImagesFromAdmin}
        />
      )}
    </div>
  );
}
