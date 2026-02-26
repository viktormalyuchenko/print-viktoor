import { create } from "zustand";
import { getMonday } from "@/lib/calendar";

export type LayoutType = "month" | "week" | "day";
export type Orientation = "portrait" | "landscape";
export type CellHeight = "square" | "fill";
export type CellStyle = "blank" | "lines" | "grid" | "dots";
export type PatternSize = "small" | "medium" | "large";

interface ConfigState {
  title: string;
  setTitle: (title: string) => void;
  startDate: Date;
  endDate: Date;
  setRange: (start: Date, end: Date) => void;
  layout: LayoutType;
  setLayout: (l: LayoutType) => void;
  orientation: Orientation;
  setOrientation: (o: Orientation) => void;
  cellHeight: CellHeight;
  setCellHeight: (h: CellHeight) => void;
  cellStyle: CellStyle;
  setCellStyle: (s: CellStyle) => void;
  patternSize: PatternSize;
  setPatternSize: (s: PatternSize) => void;
  themeColor: string;
  setThemeColor: (c: string) => void;
  showDates: boolean;
  setShowDates: (v: boolean) => void;

  setThisMonth: () => void;
  setNextMonth: () => void;
  setThisWeek: () => void;
  setNextWeek: () => void;
  setToday: () => void;
  setTomorrow: () => void;

  syncToUrl: () => void;
  // НОВАЯ ФУНКЦИЯ: Инициализация из URL
  initFromUrl: () => void;
}

const updateUrlParams = (state: Partial<ConfigState>) => {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);

  if (state.layout) url.searchParams.set("l", state.layout);
  if (state.orientation) url.searchParams.set("o", state.orientation);
  if (state.themeColor)
    url.searchParams.set("c", state.themeColor.replace("#", ""));
  if (state.cellStyle) url.searchParams.set("s", state.cellStyle);

  window.history.replaceState({}, "", url.toString());
};

export const useConfigStore = create<ConfigState>((set, get) => ({
  title: "",
  setTitle: (title) => {
    set({ title });
    get().syncToUrl();
  },
  startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  endDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0),
  setRange: (start, end) => {
    set({ startDate: start, endDate: end });
    get().syncToUrl();
  },

  layout: "month",
  setLayout: (layout) => {
    set({ layout });
    get().syncToUrl();
  },
  orientation: "portrait",
  setOrientation: (orientation) => {
    set({ orientation });
    get().syncToUrl();
  },
  cellHeight: "square",
  setCellHeight: (cellHeight) => {
    set({ cellHeight });
    get().syncToUrl();
  },
  cellStyle: "blank",
  setCellStyle: (cellStyle) => {
    set({ cellStyle });
    get().syncToUrl();
  },
  patternSize: "medium",
  setPatternSize: (patternSize) => {
    set({ patternSize });
    get().syncToUrl();
  },
  themeColor: "#333333",
  setThemeColor: (themeColor) => {
    set({ themeColor });
    get().syncToUrl();
  },
  showDates: true,
  setShowDates: (showDates) => {
    set({ showDates });
    get().syncToUrl();
  },

  syncToUrl: () => updateUrlParams(get()),

  // ИНИЦИАЛИЗАЦИЯ (Запускается 1 раз в page.tsx)
  initFromUrl: () => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);

    // Парсим параметры и применяем к стейту (только если они валидны)
    const updates: Partial<ConfigState> = {};

    const l = params.get("l");
    if (l === "month" || l === "week" || l === "day") updates.layout = l;

    const o = params.get("o");
    if (o === "portrait" || o === "landscape") updates.orientation = o;

    const c = params.get("c");
    if (c && /^[0-9A-F]{6}$/i.test(c)) updates.themeColor = `#${c}`; // Проверка на hex

    const s = params.get("s");
    if (s === "blank" || s === "lines" || s === "grid" || s === "dots")
      updates.cellStyle = s;

    // Если есть что обновить - обновляем без триггера syncToUrl (чтобы не зациклить)
    if (Object.keys(updates).length > 0) {
      set(updates);
    }
  },

  // Логика кнопок
  setThisMonth: () => {
    const now = new Date();
    set({
      startDate: new Date(now.getFullYear(), now.getMonth(), 1),
      endDate: new Date(now.getFullYear(), now.getMonth() + 1, 0),
      layout: "month",
    });
    get().syncToUrl();
  },
  setNextMonth: () => {
    const now = new Date();
    set({
      startDate: new Date(now.getFullYear(), now.getMonth() + 1, 1),
      endDate: new Date(now.getFullYear(), now.getMonth() + 2, 0),
      layout: "month",
    });
    get().syncToUrl();
  },
  setThisWeek: () => {
    const now = new Date();
    const start = getMonday(now);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    set({ startDate: start, endDate: end, layout: "week" });
    get().syncToUrl();
  },
  setNextWeek: () => {
    const now = new Date();
    now.setDate(now.getDate() + 7);
    const start = getMonday(now);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    set({ startDate: start, endDate: end, layout: "week" });
    get().syncToUrl();
  },
  setToday: () => {
    const now = new Date();
    set({ startDate: now, endDate: now, layout: "day" });
    get().syncToUrl();
  },
  setTomorrow: () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    set({ startDate: tomorrow, endDate: tomorrow, layout: "day" });
    get().syncToUrl();
  },
}));
