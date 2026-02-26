// src/lib/calendar.ts

export const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
export const MONTHS = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

export interface DayInfo {
  day: number;
  month: number;
  year: number;
  isCurrentMonth: boolean; // Относится ли к главному месяцу на странице
  fullDate: string; // YYYY-MM-DD
}

// Утилиты
export const toISODate = (d: Date) => d.toISOString().split("T")[0];
const normalizeDate = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

export function getMonday(d: Date) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(date.setDate(diff));
}

// 1. ГЕНЕРАЦИЯ МЕСЯЦЕВ В ДИАПАЗОНЕ
// Если диапазон 25.02 - 05.03, вернет [{year:2026, month:2}, {year:2026, month:3}]
export function getMonthsInRange(start: Date, end: Date) {
  const result = [];
  const current = new Date(start.getFullYear(), start.getMonth(), 1);
  const endDate = new Date(end.getFullYear(), end.getMonth(), 1);

  while (current <= endDate) {
    result.push({ year: current.getFullYear(), month: current.getMonth() + 1 });
    current.setMonth(current.getMonth() + 1);
  }
  return result;
}

// Генерация сетки для конкретного месяца (для отрисовки страницы месяца)
export function generateMonthGrid(year: number, month: number): DayInfo[] {
  const date = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  let startDay = date.getDay();
  startDay = startDay === 0 ? 6 : startDay - 1;

  const grid: DayInfo[] = [];
  for (let i = 0; i < startDay; i++)
    grid.push({ day: 0, month, year, isCurrentMonth: false, fullDate: "" });
  for (let i = 1; i <= daysInMonth; i++) {
    const d = new Date(year, month - 1, i);
    grid.push({
      day: i,
      month,
      year,
      isCurrentMonth: true,
      fullDate: toISODate(d),
    });
  }
  while (grid.length % 7 !== 0)
    grid.push({ day: 0, month, year, isCurrentMonth: false, fullDate: "" });
  return grid;
}

// 2. ГЕНЕРАЦИЯ НЕДЕЛЬ В ДИАПАЗОНЕ
// Возвращает массив недель (каждая неделя - массив из 7 дней)
export function getWeeksInRange(start: Date, end: Date): DayInfo[][] {
  const weeks: DayInfo[][] = [];

  // Начинаем с понедельника первой недели
  let currentMonday = getMonday(start);
  const normalizedEnd = normalizeDate(end);

  // Пока понедельник текущей недели меньше или равен конечной дате
  // (или сама неделя пересекает конечную дату)
  while (true) {
    const weekGrid: DayInfo[] = [];
    const currentIter = new Date(currentMonday);

    // Собираем 7 дней
    for (let i = 0; i < 7; i++) {
      weekGrid.push({
        day: currentIter.getDate(),
        month: currentIter.getMonth() + 1,
        year: currentIter.getFullYear(),
        isCurrentMonth: true,
        fullDate: toISODate(currentIter),
      });
      currentIter.setDate(currentIter.getDate() + 1);
    }

    // Проверяем: эта неделя вообще нужна?
    // Если начало недели > конца диапазона -> стоп
    if (currentMonday > normalizedEnd) break;

    weeks.push(weekGrid);

    // Переходим к след. неделе
    currentMonday.setDate(currentMonday.getDate() + 7);

    // Если мы уже далеко ушли за диапазон (начало след недели > конца диапазона), прерываем
    if (currentMonday > normalizedEnd) {
      // Но нужно проверить, не была ли ТЕКУЩАЯ неделя последней нужной.
      // Мы ее уже запушили. Так что просто break.
      break;
    }
  }
  return weeks;
}

// 3. ГЕНЕРАЦИЯ ДНЕЙ В ДИАПАЗОНЕ
export function getDaysInRange(start: Date, end: Date): Date[] {
  const days: Date[] = [];
  const current = normalizeDate(start);
  const last = normalizeDate(end);

  while (current <= last) {
    days.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return days;
}
