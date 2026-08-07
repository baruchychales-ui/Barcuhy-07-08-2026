/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Lock,
  Unlock,
  Check,
  X,
  Plus,
  Edit3,
  ShieldAlert,
  Info,
  DollarSign,
  FileText,
  MessageSquare
} from "lucide-react";
import { CHALES } from "../data";
import { BookingSettings, DayData } from "../types";
import { formatCurrency, parseYYYYMMDD, getPriceForDate } from "../dateHelpers";

interface BookingSimulatorProps {
  selectedChaleId: string;
  onChaleChange: (chaleId: string) => void;
  isAdmin?: boolean;
}

const DEFAULT_RESERVED_DATES: Record<string, string[]> = {
  master: ["2026-08-01"],
  forest: ["2026-08-01"],
};

const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

export const loadSettings = async (id: string): Promise<BookingSettings> => {
  try {
    const res = await fetch("/api/calendar");
    if (res.ok) {
      const data = await res.json();
      if (data.settings && data.settings[id]) {
        const parsed = data.settings[id];
        if (parsed.propertyName) {
          parsed.propertyName = parsed.propertyName.replace(/\s*\([^)]*\)/g, "").trim();
        }
        return parsed;
      }
    }
  } catch (e) {
    console.error("Erro ao carregar settings via /api/calendar:", e);
  }
  const defaultPrice = id === "master" ? 630 : 680;
  return {
    propertyName: id === "master" ? "Chalé 1" : "Chalé 2",
    whatsappNumber: "5567991330660",
    defaultPrice,
  };
};

export const loadDayData = async (id: string): Promise<Record<string, DayData>> => {
  let serverDayData: Record<string, DayData> = {};
  try {
    const res = await fetch("/api/calendar");
    if (res.ok) {
      const data = await res.json();
      if (data.dayData && data.dayData[id]) {
        serverDayData = data.dayData[id];
      }
    }
  } catch (e) {
    console.error("Erro ao carregar dayData via /api/calendar:", e);
  }

  // Read local storage backups from previous admin sessions if any exist
  let localDayData: Record<string, DayData> = {};
  try {
    const possibleKeys = [
      `baruchy_daydata_${id}`,
      `baruchy_chale_daydata_${id}`,
      `chale_daydata_${id}`,
      `baruchy_calendar_daydata_${id}`,
    ];
    for (const key of possibleKeys) {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          localDayData = { ...localDayData, ...parsed };
        }
      }
    }
  } catch (e) {
    console.warn("Warn reading local dayData:", e);
  }

  // Merge server and local storage
  const combined = { ...serverDayData, ...localDayData };

  // If localDayData had items not yet on server, sync to server automatically!
  if (Object.keys(localDayData).length > 0 && JSON.stringify(combined) !== JSON.stringify(serverDayData)) {
    saveDayDataToServer(id, combined);
  }

  if (Object.keys(combined).length > 0) {
    return combined;
  }

  const initialData: Record<string, DayData> = {};
  const reservedList = DEFAULT_RESERVED_DATES[id] || [];
  for (const dateStr of reservedList) {
    initialData[dateStr] = { status: "blocked" };
  }
  return initialData;
};

const getInitialSettingsFallback = (id: string): BookingSettings => {
  const defaultPrice = id === "master" ? 630 : 680;
  return {
    propertyName: id === "master" ? "Chalé 1" : "Chalé 2",
    whatsappNumber: "5567991330660",
    defaultPrice,
  };
};

const getInitialDayDataFallback = (id: string): Record<string, DayData> => {
  const initialData: Record<string, DayData> = {};
  const reservedList = DEFAULT_RESERVED_DATES[id] || [];
  for (const dateStr of reservedList) {
    initialData[dateStr] = { status: "blocked" };
  }
  return initialData;
};

const saveDayDataToServer = async (id: string, data: Record<string, DayData>) => {
  try {
    await fetch("/api/calendar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chaleId: id,
        dayData: data,
      }),
    });
    try {
      localStorage.setItem(`baruchy_daydata_${id}`, JSON.stringify(data));
    } catch (e) {}
    window.dispatchEvent(
      new CustomEvent("baruchy_daydata_updated", { detail: { chaleId: id } })
    );
  } catch (e) {
    console.error("Erro ao salvar dayData na API /api/calendar:", e);
  }
};

export default function BookingSimulator({
  selectedChaleId,
  onChaleChange,
  isAdmin = false,
}: BookingSimulatorProps) {
  const [chaleId, setChaleId] = useState(selectedChaleId);
  const [dayData, setDayData] = useState<Record<string, DayData>>(() => getInitialDayDataFallback(chaleId));
  const [settings, setSettings] = useState<BookingSettings>(() => getInitialSettingsFallback(chaleId));

  // Get current date bounds
  const todayObj = new Date();
  const currentYear = todayObj.getFullYear();
  const currentMonth = todayObj.getMonth();

  // Calendar Year and Month states (consistent for both admin and client)
  const [calYear, setCalYear] = useState(() => currentYear);
  const [calMonth, setCalMonth] = useState(() => currentMonth);

  // Client selected dates state for reservation
  const [selectedClientDates, setSelectedClientDates] = useState<string[]>([]);

  // Single Day Block/Edit Modal State
  const [activeDateModal, setActiveDateModal] = useState<string | null>(null);
  const [modalStatus, setModalStatus] = useState<"available" | "blocked">("blocked");
  const [modalPrice, setModalPrice] = useState<string>("");
  const [modalNote, setModalNote] = useState<string>("");

  // Range/Batch Blocking Modal State
  const [isRangeModalOpen, setIsRangeModalOpen] = useState<boolean>(false);
  const [rangeStartDate, setRangeStartDate] = useState<string>("");
  const [rangeEndDate, setRangeEndDate] = useState<string>("");
  const [rangeNote, setRangeNote] = useState<string>("Bloqueado pelo proprietário");
  const [rangeActionSuccess, setRangeActionSuccess] = useState<string | null>(null);

  // Sync chalet selection from parent & reload dayData/settings via GET /api/calendar
  useEffect(() => {
    let isMounted = true;
    setChaleId(selectedChaleId);
    setSelectedClientDates([]);

    async function fetchData() {
      const fetchedDayData = await loadDayData(selectedChaleId);
      const fetchedSettings = await loadSettings(selectedChaleId);
      if (isMounted) {
        setDayData(fetchedDayData);
        setSettings(fetchedSettings);
      }
    }

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [selectedChaleId]);

  // Clear client selected dates on admin mode toggle & ensure non-past month for clients
  useEffect(() => {
    setSelectedClientDates([]);
    if (!isAdmin) {
      const now = new Date();
      const curY = now.getFullYear();
      const curM = now.getMonth();
      if (calYear < curY || (calYear === curY && calMonth < curM)) {
        setCalYear(curY);
        setCalMonth(curM);
      }
    }
  }, [isAdmin]);

  // Listen for global storage updates
  useEffect(() => {
    let isMounted = true;
    const handleDayDataUpdate = async (event: any) => {
      const updatedChaleId = event.detail?.chaleId || chaleId;
      if (updatedChaleId === chaleId) {
        const freshData = await loadDayData(chaleId);
        if (isMounted) setDayData(freshData);
      }
    };
    window.addEventListener("baruchy_daydata_updated", handleDayDataUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener("baruchy_daydata_updated", handleDayDataUpdate);
    };
  }, [chaleId]);

  const handleChaleSelection = async (id: string) => {
    setChaleId(id);
    setSelectedClientDates([]);
    onChaleChange(id);

    const freshDayData = await loadDayData(id);
    const freshSettings = await loadSettings(id);
    setDayData(freshDayData);
    setSettings(freshSettings);
  };

  // Calendar navigation helpers
  const isPrevMonthDisabled = !isAdmin
    ? calYear < currentYear || (calYear === currentYear && calMonth <= currentMonth)
    : calYear === 2026 && calMonth === 0;

  const handlePrevMonth = () => {
    if (isPrevMonthDisabled) return;
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((prev) => prev - 1);
    } else {
      setCalMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (calYear === 2027 && calMonth === 11) return;
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((prev) => prev + 1);
    } else {
      setCalMonth((prev) => prev + 1);
    }
  };

  // Calculate total price for client selected dates
  const calculateSelectedTotalPrice = (): number => {
    return selectedClientDates.reduce((sum, dateStr) => {
      const customPrice = dayData[dateStr]?.price;
      const price = customPrice !== undefined ? customPrice : getPriceForDate(parseYYYYMMDD(dateStr), chaleId);
      return sum + price;
    }, 0);
  };

  // Generate WhatsApp reservation URL with selected dates
  const generateWhatsAppUrl = (): string => {
    const phone = "5567991330660";
    const chaletName = settings.propertyName || (chaleId === "master" ? "Chalé 1" : "Chalé 2");

    if (selectedClientDates.length === 0) {
      const text = `Olá! Gostaria de consultar a disponibilidade do ${chaletName} no Baruchy Chalés.`;
      return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    }

    const formattedDatesList = selectedClientDates
      .map((dateStr) => {
        const dt = parseYYYYMMDD(dateStr);
        const price = dayData[dateStr]?.price !== undefined 
          ? dayData[dateStr].price 
          : getPriceForDate(dt, chaleId);
        const formattedDate = dt.toLocaleDateString("pt-BR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });
        return `• ${formattedDate} (${formatCurrency(price)})`;
      })
      .join("\n");

    const totalPrice = calculateSelectedTotalPrice();
    const nightsCount = selectedClientDates.length;

    const message = `Olá! Gostaria de solicitar a reserva do ${chaletName} para a(s) seguinte(s) data(s):\n\n${formattedDatesList}\n\n📌 *Total:* ${nightsCount} diária(s) - ${formatCurrency(totalPrice)}\n\nPor favor, confirmem a disponibilidade!`;

    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  // Click on a calendar day
  const handleDayClick = (dayStr: string) => {
    const todayStr = new Date().toISOString().split("T")[0];
    if (dayStr < "2026-07-19" || dayStr < todayStr) return; // past dates disabled

    const current = dayData[dayStr] || { status: "available" };
    const isBlocked = current.status === "blocked";

    if (isAdmin) {
      setActiveDateModal(dayStr);
      setModalStatus(current.status);
      setModalPrice(current.price !== undefined ? String(current.price) : "");
      setModalNote(current.note || "");
    } else {
      if (isBlocked) {
        setActiveDateModal(dayStr);
        setModalStatus("blocked");
        setModalPrice(current.price !== undefined ? String(current.price) : "");
        setModalNote(current.note || "");
        return;
      }

      // Toggle date selection for client
      setSelectedClientDates((prev) => {
        if (prev.includes(dayStr)) {
          return prev.filter((d) => d !== dayStr).sort();
        } else {
          return [...prev, dayStr].sort();
        }
      });
    }
  };

  // Toggle quick status right away or save modal
  const handleSaveSingleDayModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDateModal) return;

    const updated = { ...dayData };
    if (modalStatus === "available" && modalPrice === "" && !modalNote) {
      delete updated[activeDateModal];
    } else {
      updated[activeDateModal] = {
        status: modalStatus,
        price: modalPrice ? Number(modalPrice) : undefined,
        note: modalNote ? modalNote : undefined,
      };
    }

    setDayData(updated);
    saveDayDataToServer(chaleId, updated);
    setActiveDateModal(null);
  };

  // Quick toggle block for single date directly
  const handleQuickToggleBlock = (dayStr: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (dayStr < "2026-07-19") return;

    const currentStatus = dayData[dayStr]?.status || "available";
    const newStatus: "available" | "blocked" = currentStatus === "blocked" ? "available" : "blocked";

    const updated = { ...dayData };
    if (newStatus === "available" && !dayData[dayStr]?.price && !dayData[dayStr]?.note) {
      delete updated[dayStr];
    } else {
      updated[dayStr] = {
        ...(updated[dayStr] || {}),
        status: newStatus,
      };
    }

    setDayData(updated);
    saveDayDataToServer(chaleId, updated);
  };

  // Execute range block
  const handleExecuteRangeBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rangeStartDate || !rangeEndDate) return;

    const start = new Date(rangeStartDate);
    const end = new Date(rangeEndDate);

    if (start > end) {
      alert("A data inicial deve ser anterior ou igual à data final.");
      return;
    }

    const updated = { ...dayData };
    let count = 0;
    const curr = new Date(start);

    while (curr <= end) {
      const yyyy = curr.getFullYear();
      const mm = String(curr.getMonth() + 1).padStart(2, "0");
      const dd = String(curr.getDate()).padStart(2, "0");
      const dateStr = `${yyyy}-${mm}-${dd}`;

      updated[dateStr] = {
        status: "blocked",
        note: rangeNote || "Bloqueio de agenda",
      };
      count++;
      curr.setDate(curr.getDate() + 1);
    }

    setDayData(updated);
    saveDayDataToServer(chaleId, updated);
    setRangeActionSuccess(`${count} dia(s) bloqueados com sucesso!`);
    setTimeout(() => {
      setRangeActionSuccess(null);
      setIsRangeModalOpen(false);
    }, 1500);
  };

  // Generate calendar days
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstDayIndex = new Date(calYear, calMonth, 1).getDay(); // 0 = Sun, 1 = Mon...

  const calendarDays: (string | null)[] = [];
  for (let i = 0; i < firstDayIndex; i++) {
    calendarDays.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(calMonth + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    calendarDays.push(`${calYear}-${mm}-${dd}`);
  }

  // Count blocked dates in current chalet
  const blockedDatesCount = Object.keys(dayData).filter(
    (k) => dayData[k]?.status === "blocked"
  ).length;

  return (
    <div
      className="bg-[#0c0c0c] border border-amber-950/15 rounded-3xl p-3.5 sm:p-8 lg:p-10 shadow-2xl relative overflow-hidden"
      id="booking-simulator-container"
    >
      {/* Decorative ambient background element */}
      <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-[#e27826]/10 blur-3xl pointer-events-none" />

      <div className="space-y-8" id="booking-simulator-form">
        <div className="text-center max-w-xl mx-auto">
          <h3 className="font-sans text-2xl font-bold tracking-tight text-white mb-2 uppercase tracking-widest">
            DISPONIBILIDADE & GESTÃO DA AGENDA
          </h3>
          <p className="text-xs text-zinc-400 font-light">
            {isAdmin
              ? "Consulte as datas livres ou clique em qualquer dia para bloquear/liberar a agenda instantaneamente."
              : "Consulte a disponibilidade de cada acomodação e selecione a data desejada para sua estadia."}
          </p>
        </div>

        {/* CHALET SELECTOR TABS & QUICK BLOCK ACTION BUTTON */}
        <div className="space-y-3 max-w-3xl mx-auto text-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block mb-2">
            {isAdmin
              ? "Selecione a acomodação para visualizar ou alterar a agenda"
              : "Selecione a acomodação para consultar o calendário de disponibilidade"}
          </span>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3">
            <div className="flex justify-center gap-3 w-full sm:w-auto flex-1">
              {CHALES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleChaleSelection(c.id)}
                  className={`px-5 py-3 rounded-xl border text-sm font-bold transition-all duration-300 relative cursor-pointer flex-1 max-w-[220px] ${
                    chaleId === c.id
                      ? "bg-[#e27826]/10 border-[#e27826] text-[#e27826] shadow-md shadow-orange-950/20"
                      : "bg-white/5 border-white/5 text-gray-300 hover:border-white/10 hover:bg-white/10"
                  }`}
                  id={`select-chale-btn-${c.id}`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            {/* Quick Batch Block Button - Admin Only */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsRangeModalOpen(true)}
                className="w-full sm:w-auto px-4 py-3 bg-red-950/30 hover:bg-red-900/50 text-red-300 hover:text-white border border-red-800/40 hover:border-red-600 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shrink-0"
                title="Bloquear várias datas de uma vez (ex: período de manutenção ou reserva)"
              >
                <Lock size={14} className="text-red-400" />
                <span>Bloquear Período na Agenda</span>
              </button>
            )}
          </div>
        </div>

        {/* INTERACTIVE CALENDAR CONTAINER */}
        <div className="max-w-4xl mx-auto">
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl sm:rounded-3xl p-2.5 sm:p-6 lg:p-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#e27826]/10 border border-[#e27826]/30 flex items-center justify-center text-[#e27826]">
                  <CalendarIcon size={20} />
                </div>
                <div>
                  <h4 className="font-serif text-lg font-bold text-white tracking-tight flex items-center gap-2">
                    {(settings.propertyName || (chaleId === "master" ? "Chalé 1" : "Chalé 2"))
                      .replace(/\s*\([^)]*\)/g, "")
                      .trim()}
                    {isAdmin && (
                      <span className="text-[10px] bg-emerald-950/40 border border-emerald-800/40 text-emerald-400 font-mono px-2 py-0.5 rounded-full font-semibold">
                        {blockedDatesCount} data(s) bloqueada(s)
                      </span>
                    )}
                  </h4>
                  <p className="text-zinc-500 text-[11px] font-light">
                    {isAdmin ? (
                      <>Clique em um dia do calendário para <strong>bloquear</strong>, <strong>desbloquear</strong> ou <strong>editar o valor</strong>.</>
                    ) : (
                      <>Clique em qualquer dia para verificar o status e solicitar sua reserva via WhatsApp.</>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Layout Grid */}
            <div className="max-w-3xl mx-auto">
              {/* Calendar Column */}
              <div>
                <div className="flex justify-between items-center mb-6">
                  <span className="text-base font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    {MONTH_NAMES[calMonth]} {calYear}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      disabled={isPrevMonthDisabled}
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                      title={isPrevMonthDisabled ? "Não é possível navegar para meses encerrados" : "Mês Anterior"}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextMonth}
                      disabled={calYear === 2027 && calMonth === 11}
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                      title="Próximo Mês"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>

                {/* Client Mode Selected Dates Summary Banner */}
                {!isAdmin && selectedClientDates.length > 0 && (
                  <div className="bg-[#e27826]/15 border border-[#e27826]/40 rounded-2xl p-4 mb-5 flex flex-col sm:flex-row items-center justify-between gap-3 animate-fade-in shadow-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#e27826] text-white flex items-center justify-center shrink-0 shadow-md">
                        <Check size={20} strokeWidth={2.5} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                          <span>{selectedClientDates.length} data(s) selecionada(s)</span>
                          <span className="text-[#e27826] font-mono text-sm font-bold">
                            ({formatCurrency(calculateSelectedTotalPrice())})
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-300 font-light truncate max-w-md mt-0.5">
                          {selectedClientDates
                            .map((d) => parseYYYYMMDD(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }))
                            .join(", ")}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedClientDates([])}
                        className="px-3.5 py-2.5 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0"
                      >
                        Limpar
                      </button>

                      <a
                        href={generateWhatsAppUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 sm:flex-none px-5 py-2.5 bg-[#25D366] hover:bg-[#20bd5a] text-black text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer shrink-0"
                      >
                        <MessageSquare size={16} />
                        <span>Reservar no WhatsApp</span>
                      </a>
                    </div>
                  </div>
                )}

                {/* Week days labels */}
                <div className="grid grid-cols-7 gap-1 text-center text-gray-500 font-bold text-[10px] sm:text-xs uppercase mb-3">
                  <div>Dom</div>
                  <div>Seg</div>
                  <div>Ter</div>
                  <div>Qua</div>
                  <div>Qui</div>
                  <div>Sex</div>
                  <div>Sáb</div>
                </div>

                {/* Calendar days grid */}
                <div className="grid grid-cols-7 gap-1 sm:gap-2">
                  {calendarDays.map((dayStr, index) => {
                    if (!dayStr) {
                      return <div key={`empty-${index}`} />;
                    }

                    const d = dayStr.split("-")[2];
                    const todayStr = new Date().toISOString().split("T")[0];
                    const isPast = dayStr < "2026-07-19" || dayStr < todayStr;
                    const dayItem = dayData[dayStr];
                    const isBlocked = dayItem?.status === "blocked";
                    const isSelected = !isAdmin && selectedClientDates.includes(dayStr);
                    const customPrice = dayItem?.price;
                    const datePrice =
                      customPrice !== undefined
                        ? customPrice
                        : getPriceForDate(parseYYYYMMDD(dayStr), chaleId);

                    let cellStyle =
                      "text-white bg-white/[0.02] border-white/10 hover:bg-[#e27826]/10 hover:border-[#e27826] cursor-pointer group";
                    if (isPast) {
                      cellStyle =
                        "text-gray-600 opacity-20 cursor-not-allowed border-transparent bg-transparent";
                    } else if (isBlocked) {
                      cellStyle =
                        "text-red-300 bg-red-950/25 border-red-900/50 hover:bg-red-900/40 cursor-pointer group";
                    } else if (isSelected) {
                      cellStyle =
                        "text-white bg-[#e27826]/30 border-[#e27826] ring-2 ring-[#e27826] shadow-lg shadow-orange-950/50 cursor-pointer group scale-[1.02] z-10";
                    }

                    return (
                      <div
                        key={dayStr}
                        onClick={() => handleDayClick(dayStr)}
                        className={`min-h-[4.8rem] sm:min-h-[5.5rem] h-auto rounded-xl sm:rounded-2xl flex flex-col justify-between p-1.5 sm:p-2.5 transition-all relative border shadow-sm ${cellStyle}`}
                        title={
                          isPast
                            ? "Data passada"
                            : isBlocked
                            ? isAdmin
                              ? `Data BLOQUEADA/RESERVADA (${dayItem?.note || "Sem anotação"}). Clique para editar ou liberar.`
                              : "Data Reservada / Indisponível"
                            : isSelected
                            ? "Data selecionada para reserva. Clique para desmarcar."
                            : isAdmin
                              ? `Disponível (${formatCurrency(datePrice)}). Clique para bloquear ou editar.`
                              : `Disponível (${formatCurrency(datePrice)}). Clique para selecionar e reservar.`
                        }
                      >
                        {/* Day number & Quick lock icon */}
                        <div className="w-full flex justify-between items-center leading-none">
                          <span
                            className={`font-bold text-[11px] sm:text-sm ${
                              isBlocked
                                ? "text-red-400"
                                : isSelected
                                ? "text-white"
                                : "text-zinc-200"
                            }`}
                          >
                            {Number(d)}
                          </span>

                          {isSelected && (
                            <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#e27826] text-white flex items-center justify-center text-[9px] sm:text-[10px] shadow-sm">
                              <Check size={9} strokeWidth={3} />
                            </span>
                          )}

                          {!isPast && isAdmin && (
                            <button
                              type="button"
                              onClick={(e) => handleQuickToggleBlock(dayStr, e)}
                              className={`p-0.5 sm:p-1 rounded-md transition-colors ${
                                isBlocked
                                  ? "bg-red-500/20 text-red-400 hover:bg-emerald-500/30 hover:text-emerald-300"
                                  : "opacity-0 group-hover:opacity-100 bg-zinc-800 text-zinc-400 hover:bg-red-500/30 hover:text-red-400"
                              }`}
                              title={
                                isBlocked
                                  ? "Clique para LIBERAR a agenda nesta data"
                                  : "Clique para BLOQUEAR a agenda nesta data"
                              }
                            >
                              {isBlocked ? <Lock size={10} /> : <Unlock size={10} />}
                            </button>
                          )}
                        </div>

                        {/* Price & Status Indicator */}
                        {!isPast && (
                          <div className="flex flex-col items-center justify-center w-full my-0.5 space-y-0.5 text-center">
                            {/* Line 1: R$ */}
                            <span className="text-[8px] sm:text-[9.5px] uppercase font-mono font-bold text-zinc-400 leading-none">
                              R$
                            </span>

                            {/* Line 2: Price numeric value */}
                            <span
                              className={`text-[10.5px] sm:text-[12.5px] font-extrabold font-mono leading-none tracking-tight ${
                                isBlocked
                                  ? "text-red-400/70 line-through"
                                  : isSelected
                                  ? "text-amber-200"
                                  : "text-zinc-100"
                              }`}
                            >
                              {datePrice.toLocaleString("pt-BR")}
                            </span>

                            {/* Line 3: Status indicator (Bolinha verde if Livre, X vermelho if Bloqueado) */}
                            <div className="flex items-center justify-center pt-1 min-h-[16px]">
                              {isBlocked ? (
                                <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-500 stroke-[3] drop-shadow-[0_0_4px_rgba(239,68,68,0.6)]" />
                              ) : isSelected ? (
                                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#e27826] shadow-[0_0_8px_rgba(226,120,38,0.8)] ring-2 ring-[#e27826]/40" />
                              ) : (
                                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Calendar Legend & Direct WhatsApp Button */}
                <div className="flex flex-wrap justify-between items-center gap-4 mt-6 pt-5 border-t border-white/5 text-xs text-gray-400">
                  <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
                      <span className="text-zinc-300 font-medium">Disponível</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <X className="w-3.5 h-3.5 text-red-500 stroke-[3]" />
                      <span className="text-zinc-300 font-medium">Bloqueado / Reservado</span>
                    </div>
                    {!isAdmin && (
                      <div className="flex items-center gap-2">
                        <div className="w-3.5 h-3.5 rounded-full bg-[#e27826] border border-orange-300 shadow-sm shadow-orange-500/50" />
                        <span className="text-zinc-300 font-medium">Selecionado</span>
                      </div>
                    )}
                  </div>

                  {!isAdmin ? (
                    <a
                      href={generateWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (selectedClientDates.length === 0) {
                          e.preventDefault();
                          alert("Por favor, clique em uma ou mais datas no calendário para selecionar suas diárias antes de solicitar a reserva.");
                        }
                      }}
                      className={`px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 flex items-center gap-2.5 shadow-xl cursor-pointer ${
                        selectedClientDates.length > 0
                          ? "bg-[#25D366] hover:bg-[#20bd5a] text-black shadow-emerald-950/50 scale-[1.02]"
                          : "bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-800/50"
                      }`}
                      title={
                        selectedClientDates.length > 0
                          ? `Reservar ${selectedClientDates.length} data(s) via WhatsApp`
                          : "Selecione as datas desejadas no calendário para reservar"
                      }
                    >
                      <MessageSquare size={16} className={selectedClientDates.length > 0 ? "text-black" : "text-emerald-400"} />
                      <span>
                        {selectedClientDates.length > 0
                          ? `Reservar ${selectedClientDates.length} data(s) (${formatCurrency(calculateSelectedTotalPrice())}) via WhatsApp`
                          : "Reservar via WhatsApp"}
                      </span>
                    </a>
                  ) : (
                    <span className="text-[11px] text-zinc-500 font-light italic">
                      💡 Clique em qualquer dia para alterar o status ou valor da diária.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SINGLE DAY BLOCK / EDIT MODAL */}
      {activeDateModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#121212] border border-zinc-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5 relative">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#e27826]/10 border border-[#e27826]/30 flex items-center justify-center text-[#e27826]">
                  <CalendarIcon size={18} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white font-mono">
                    {parseYYYYMMDD(activeDateModal).toLocaleDateString("pt-BR", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </h4>
                  <span className="text-xs text-[#e27826] font-semibold">
                    {chaleId === "master" ? "Chalé 1" : "Chalé 2"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveDateModal(null)}
                className="text-zinc-500 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {isAdmin ? (
              <form onSubmit={handleSaveSingleDayModal} className="space-y-4">
                {/* Status Selector */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                    Status da Agenda nesta Data
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setModalStatus("blocked")}
                      className={`py-3 px-4 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        modalStatus === "blocked"
                          ? "bg-red-950/60 border-red-600 text-red-300 shadow-lg"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                      }`}
                    >
                      <Lock size={14} className="text-red-400" />
                      <span>Bloqueado / Reservado</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setModalStatus("available")}
                      className={`py-3 px-4 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        modalStatus === "available"
                          ? "bg-emerald-950/60 border-emerald-600 text-emerald-300 shadow-lg"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                      }`}
                    >
                      <Unlock size={14} className="text-emerald-400" />
                      <span>Disponível</span>
                    </button>
                  </div>
                </div>

                {/* Price Override */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5 flex items-center gap-1">
                    <DollarSign size={13} className="text-[#e27826]" /> Valor da Diária Diferenciada (R$)
                  </label>
                  <input
                    type="number"
                    placeholder={String(getPriceForDate(parseYYYYMMDD(activeDateModal), chaleId))}
                    value={modalPrice}
                    onChange={(e) => setModalPrice(e.target.value)}
                    className="w-full text-xs bg-[#1a1a1a] border border-zinc-800 text-gray-200 rounded-xl px-3.5 py-3 outline-none focus:border-[#e27826] transition-colors"
                  />
                  <span className="text-[10px] text-zinc-500 block mt-1">
                    Deixe em branco para usar o valor padrão de{" "}
                    {formatCurrency(getPriceForDate(parseYYYYMMDD(activeDateModal), chaleId))}.
                  </span>
                </div>

                {/* Internal Note */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5 flex items-center gap-1">
                    <FileText size={13} className="text-[#e27826]" /> Motivo / Anotação Interna
                  </label>
                  <input
                    type="text"
                    placeholder="Ex: Bloqueado via WhatsApp, Manutenção, Hóspede João"
                    value={modalNote}
                    onChange={(e) => setModalNote(e.target.value)}
                    className="w-full text-xs bg-[#1a1a1a] border border-zinc-800 text-gray-200 rounded-xl px-3.5 py-3 outline-none focus:border-[#e27826] transition-colors"
                  />
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-[#e27826] hover:bg-[#c9621b] text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-md"
                  >
                    Salvar Alteração
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveDateModal(null)}
                    className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              /* CLIENT / VISITOR VIEW MODAL */
              <div className="space-y-4">
                {modalStatus === "blocked" ? (
                  <div className="bg-red-950/30 border border-red-900/40 rounded-2xl p-5 text-center space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center mx-auto border border-red-500/30">
                      <Lock size={22} />
                    </div>
                    <div>
                      <h5 className="text-sm font-bold text-red-300 uppercase tracking-wider">
                        Data Reservada / Indisponível
                      </h5>
                      <p className="text-xs text-zinc-400 font-light leading-relaxed mt-2">
                        Esta data já se encontra reservada ou indisponível em nossa agenda para este chalé.
                        Por favor, consulte outras datas marcadas em verde ou fale com nossa equipe via WhatsApp.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-emerald-950/30 border border-emerald-900/40 rounded-2xl p-5 text-center space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                      <Unlock size={22} />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 block mb-1">
                        Data Livre para Reserva
                      </span>
                      <div className="font-mono text-2xl font-bold text-emerald-300 my-1">
                        {formatCurrency(
                          modalPrice
                            ? Number(modalPrice)
                            : getPriceForDate(parseYYYYMMDD(activeDateModal), chaleId)
                        )}
                        <span className="text-xs text-zinc-400 font-sans font-normal"> / diária</span>
                      </div>
                    </div>
                    <p className="text-xs text-zinc-300 font-light leading-relaxed">
                      Garanta sua estadia no <strong>{chaleId === "master" ? "Chalé 1" : "Chalé 2"}</strong> para esta data!
                    </p>
                  </div>
                )}

                <div className="pt-2 space-y-2">
                  {modalStatus === "available" ? (
                    <a
                      href={`https://wa.me/5567991330660?text=${encodeURIComponent(
                        `Olá! Gostaria de solicitar a reserva do ${chaleId === "master" ? "Chalé 1" : "Chalé 2"} para a data ${parseYYYYMMDD(activeDateModal).toLocaleDateString("pt-BR")} (Diária: ${formatCurrency(
                          modalPrice
                            ? Number(modalPrice)
                            : getPriceForDate(parseYYYYMMDD(activeDateModal), chaleId)
                        )}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-4 bg-[#e27826] hover:bg-[#c9621b] text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-lg shadow-orange-950/30 flex items-center justify-center gap-2"
                    >
                      <MessageSquare size={16} />
                      <span>Solicitar Reserva no WhatsApp</span>
                    </a>
                  ) : (
                    <a
                      href={`https://wa.me/5567991330660?text=${encodeURIComponent(
                        `Olá! Vi no site que a data ${parseYYYYMMDD(activeDateModal).toLocaleDateString("pt-BR")} está indisponível para o ${chaleId === "master" ? "Chalé 1" : "Chalé 2"}, gostaria de consultar outras opções de datas.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <MessageSquare size={16} />
                      <span>Consultar Outras Datas no WhatsApp</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveDateModal(null)}
                    className="w-full py-2.5 text-zinc-500 hover:text-zinc-300 text-xs font-medium transition-colors cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* BATCH RANGE BLOCKING MODAL */}
      {isRangeModalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#121212] border border-red-900/40 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-6 relative">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-950/60 border border-red-800/50 flex items-center justify-center text-red-400">
                  <Lock size={20} />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white uppercase tracking-wider">
                    Bloquear Período na Agenda
                  </h4>
                  <span className="text-xs text-[#e27826] font-semibold">
                    {chaleId === "master" ? "Chalé 1" : "Chalé 2"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsRangeModalOpen(false)}
                className="text-zinc-500 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleExecuteRangeBlock} className="space-y-4">
              <div className="bg-red-950/20 border border-red-900/30 p-3.5 rounded-2xl text-xs text-red-300 flex items-start gap-2">
                <ShieldAlert size={16} className="shrink-0 mt-0.5 text-red-400" />
                <span>
                  Selecione a data inicial e final para bloquear a agenda de todos os dias nesse intervalo simultaneamente.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Data Inicial (Check-in)
                  </label>
                  <input
                    type="date"
                    required
                    min="2026-07-19"
                    value={rangeStartDate}
                    onChange={(e) => setRangeStartDate(e.target.value)}
                    className="w-full text-xs bg-[#1a1a1a] border border-zinc-800 text-gray-200 rounded-xl px-3.5 py-3 outline-none focus:border-[#e27826] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Data Final (Check-out)
                  </label>
                  <input
                    type="date"
                    required
                    min={rangeStartDate || "2026-07-19"}
                    value={rangeEndDate}
                    onChange={(e) => setRangeEndDate(e.target.value)}
                    className="w-full text-xs bg-[#1a1a1a] border border-zinc-800 text-gray-200 rounded-xl px-3.5 py-3 outline-none focus:border-[#e27826] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Motivo / Observação
                </label>
                <input
                  type="text"
                  placeholder="Ex: Bloqueado para Manutenção, Reserva Airbnb, etc."
                  value={rangeNote}
                  onChange={(e) => setRangeNote(e.target.value)}
                  className="w-full text-xs bg-[#1a1a1a] border border-zinc-800 text-gray-200 rounded-xl px-3.5 py-3 outline-none focus:border-[#e27826] transition-colors"
                />
              </div>

              {rangeActionSuccess && (
                <div className="p-3 bg-emerald-950/40 border border-emerald-800/50 text-emerald-400 text-xs font-bold rounded-xl flex items-center justify-center gap-2">
                  <Check size={16} />
                  <span>{rangeActionSuccess}</span>
                </div>
              )}

              <div className="pt-2 flex gap-3">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-lg shadow-red-950/50 flex items-center justify-center gap-2"
                >
                  <Lock size={14} />
                  <span>Confirmar Bloqueio</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsRangeModalOpen(false)}
                  className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

