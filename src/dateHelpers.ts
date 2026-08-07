/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export function parseYYYYMMDD(dateStr: string): Date {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Fixed national holidays in Brazil (MM-DD)
const BRAZIL_HOLIDAYS_MMDD = new Set([
  "01-01", // Confraternização Universal
  "04-21", // Tiradentes
  "05-01", // Dia do Trabalhador
  "09-07", // Independência do Brasil
  "10-12", // Nossa Senhora Aparecida
  "11-02", // Finados
  "11-15", // Proclamação da República
  "11-20", // Dia da Consciência Negra
  "12-25", // Natal
]);

// Moveable national holidays in Brazil (YYYY-MM-DD)
const BRAZIL_HOLIDAYS_YYYYMMDD = new Set([
  "2026-02-16", // Carnaval
  "2026-02-17", // Carnaval
  "2026-04-03", // Sexta-Feira Santa
  "2026-04-05", // Páscoa
  "2026-06-04", // Corpus Christi
]);

export function isHoliday(date: Date): boolean {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const yyyy = date.getFullYear();
  const mmdd = `${mm}-${dd}`;
  const yyyymmdd = `${yyyy}-${mm}-${dd}`;

  return BRAZIL_HOLIDAYS_MMDD.has(mmdd) || BRAZIL_HOLIDAYS_YYYYMMDD.has(yyyymmdd);
}

export function getPriceForDate(date: Date, chaleId: string = "master"): number {
  const day = date.getDay(); // 0: Sun, 1: Mon, ..., 6: Sat
  const holiday = isHoliday(date);
  const isWeekendOrHoliday = day === 0 || day === 5 || day === 6 || holiday;

  const isChale2 = chaleId === "forest" || chaleId === "chale2" || chaleId === "2";

  if (isChale2) {
    // Chalé 2:
    // Segunda a Quinta: R$ 680
    // Sexta a Domingo e Feriados: R$ 750
    return isWeekendOrHoliday ? 750 : 680;
  } else {
    // Chalé 1:
    // Segunda a Quinta: R$ 630
    // Sexta a Domingo e Feriados: R$ 700
    return isWeekendOrHoliday ? 700 : 630;
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

