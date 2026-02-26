"use client";
import dynamic from "next/dynamic";
import { useConfigStore } from "@/store/useConfigStore";
import { toISODate, MONTHS } from "@/lib/calendar";
import { useState, useEffect } from "react";

const PDFView = dynamic(() => import("@/components/pdf/ClientPDFViewer"), {
  ssr: false,
});
const COLORS = [
  "#333333",
  "#3b82f6",
  "#ef4444",
  "#10b981",
  "#8b5cf6",
  "#f59e0b",
];

const Icons = {
  Download: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
      />
    </svg>
  ),
  Print: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
      />
    </svg>
  ),
  Share: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
      />
    </svg>
  ),
  Check: (
    <svg
      className="w-4 h-4 text-green-500"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={3}
        d="M5 13l4 4L19 7"
      />
    </svg>
  ),
  blank: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="2" />
    </svg>
  ),
  lines: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M4 8h16M4 12h16M4 16h16"
      />
    </svg>
  ),
  grid: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M4 4h16v16H4z M10 4v16 M16 4v16 M4 10h16 M4 16h16"
      />
    </svg>
  ),
  dots: (
    <svg
      className="w-4 h-4"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <circle cx="8" cy="8" r="2" />
      <circle cx="16" cy="8" r="2" />
      <circle cx="8" cy="16" r="2" />
      <circle cx="16" cy="16" r="2" />
    </svg>
  ),
};

// ... (PillButton и SegmentedControl остаются теми же)
const PillButton = ({ label, onClick, highlight }: any) => (
  <button
    onClick={onClick}
    className={`px-4 py-1.5 text-xs font-medium rounded-full border transition-all cursor-pointer ${highlight ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100" : "bg-zinc-100 text-zinc-600 border-transparent hover:bg-zinc-200"}`}
  >
    {label}
  </button>
);

const SegmentedControl = ({ options, value, onChange }: any) => (
  <div className="flex bg-zinc-100 p-1 rounded-lg w-full">
    {options.map((opt: any) => (
      <button
        key={opt.value}
        onClick={() => onChange(opt.value)}
        className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${value === opt.value ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/50" : "text-zinc-500 hover:text-zinc-700"}`}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

export default function Home() {
  const store = useConfigStore();
  const [copied, setCopied] = useState(false);

  // 1. ИНИЦИАЛИЗАЦИЯ ИЗ URL (Один раз при загрузке)
  useEffect(() => {
    store.initFromUrl();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentMonth = store.startDate.getMonth() + 1;
  const currentYear = store.startDate.getFullYear();

  const handleDateChange = (type: "start" | "end", value: string) => {
    if (!value) return;
    const date = new Date(value);
    if (type === "start")
      store.setRange(date, store.endDate < date ? date : store.endDate);
    else store.setRange(store.startDate > date ? date : store.startDate, date);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const triggerPrint = () => {
    document.querySelector("iframe")?.contentWindow?.print();
  };

  // НАСТОЯЩЕЕ СКАЧИВАНИЕ
  const handleDownload = () => {
    // Формируем понятное имя файла (напр: planner_month_2026-02-01.pdf)
    const filename = `planner_${store.layout}_${toISODate(store.startDate)}.pdf`;

    // Достаем нашу функцию из генератора
    const downloadFn = (window as any).downloadCurrentPDF;

    if (downloadFn) {
      const success = downloadFn(filename);
      if (!success) {
        // Если пользователь нажал слишком быстро, пока шла загрузка
        alert("Подождите секунду, макет еще генерируется...");
      }
    } else {
      alert("Генератор еще не готов.");
    }
  };

  return (
    <main className="flex h-screen w-full overflow-hidden bg-zinc-50 font-sans text-zinc-900">
      {/* САЙДБАР */}
      <aside className="w-[360px] flex-shrink-0 bg-white border-r flex flex-col z-20 shadow-xl overflow-hidden">
        <div className="p-5 border-b flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center text-white font-bold">
            P
          </div>
          <span className="font-bold text-lg tracking-tight">
            Print.Viktoor
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-8 custom-scrollbar relative">
          {/* ... ПЕРИОД И МАКЕТ ОСТАВЛЯЕМ КАК ЕСТЬ ... */}
          {/* Для краткости я скрою этот код, он не поменялся, только чекбокс 'Даты' стилизован */}
          <section>
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
              Период
            </h2>
            <div className="bg-white border rounded-xl p-4 shadow-sm space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-500 ml-1">
                    C
                  </label>
                  <input
                    type="date"
                    value={toISODate(store.startDate)}
                    onChange={(e) => handleDateChange("start", e.target.value)}
                    className="w-full p-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm outline-none cursor-pointer"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-zinc-500 ml-1">
                    По
                  </label>
                  <input
                    type="date"
                    value={toISODate(store.endDate)}
                    onChange={(e) => handleDateChange("end", e.target.value)}
                    className="w-full p-2 bg-zinc-50 border border-zinc-200 rounded-lg text-sm outline-none cursor-pointer"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-dashed">
                <PillButton label="Этот месяц" onClick={store.setThisMonth} />
                <PillButton label="След. месяц" onClick={store.setNextMonth} />
                <PillButton label="Эта неделя" onClick={store.setThisWeek} />
                <PillButton label="След. неделя" onClick={store.setNextWeek} />
                <PillButton
                  label="Сегодня"
                  highlight
                  onClick={store.setToday}
                />
                <PillButton label="Завтра" onClick={store.setTomorrow} />
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
              Макет
            </h2>
            <div className="bg-white border rounded-xl p-4 shadow-sm space-y-5">
              <div>
                <label className="text-xs font-medium text-zinc-500 ml-1 mb-1 block">
                  Заголовок
                </label>
                <input
                  type="text"
                  value={store.title}
                  onChange={(e) => store.setTitle(e.target.value)}
                  placeholder="(Необязательно)"
                  className="w-full p-2 bg-zinc-50 border rounded-md text-sm outline-none cursor-text"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 ml-1 mb-1 block">
                  Тип
                </label>
                <SegmentedControl
                  value={store.layout}
                  onChange={store.setLayout}
                  options={[
                    { label: "Месяц", value: "month" },
                    { label: "Неделя", value: "week" },
                    { label: "День", value: "day" },
                  ]}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 ml-1 mb-1 block">
                  Ориентация
                </label>
                <SegmentedControl
                  value={store.orientation}
                  onChange={store.setOrientation}
                  options={[
                    { label: "Книжная", value: "portrait" },
                    { label: "Альбомная", value: "landscape" },
                  ]}
                />
              </div>
              {store.layout === "month" && (
                <div className="animate-in fade-in slide-in-from-top-2">
                  <label className="text-xs font-medium text-zinc-500 ml-1 mb-1 block">
                    Высота ячеек
                  </label>
                  <SegmentedControl
                    value={store.cellHeight}
                    onChange={store.setCellHeight}
                    options={[
                      { label: "Квадрат", value: "square" },
                      { label: "Растянуть", value: "fill" },
                    ]}
                  />
                </div>
              )}
            </div>
          </section>

          {/* СТИЛЬ */}
          <section>
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
              Стиль ячеек
            </h2>
            <div className="bg-white border rounded-xl p-4 shadow-sm space-y-5">
              <div>
                <label className="text-xs font-medium text-zinc-500 ml-1 mb-2 block">
                  Узор
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(["blank", "lines", "grid", "dots"] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => store.setCellStyle(type)}
                      className={`flex flex-col items-center justify-center py-2.5 rounded-lg border transition-all cursor-pointer ${store.cellStyle === type ? "bg-zinc-50 border-zinc-900 text-zinc-900 ring-1 ring-zinc-900" : "bg-white border-zinc-200 text-zinc-400 hover:border-zinc-400 hover:text-zinc-600"}`}
                    >
                      {Icons[type]}
                      <span className="text-[10px] font-medium mt-1 capitalize">
                        {type === "blank"
                          ? "Пусто"
                          : type === "lines"
                            ? "Линии"
                            : type === "grid"
                              ? "Клетка"
                              : "Точки"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {store.cellStyle !== "blank" && (
                <div className="animate-in fade-in slide-in-from-top-2">
                  <label className="text-xs font-medium text-zinc-500 ml-1 mb-1 block">
                    Размер узора
                  </label>
                  <SegmentedControl
                    value={store.patternSize}
                    onChange={store.setPatternSize}
                    options={[
                      { label: "Мелкий", value: "small" },
                      { label: "Средний", value: "medium" },
                      { label: "Крупный", value: "large" },
                    ]}
                  />
                </div>
              )}

              <hr className="border-zinc-100" />

              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => store.setThemeColor(c)}
                      style={{ backgroundColor: c }}
                      className={`w-6 h-6 rounded-full transition-transform cursor-pointer ${store.themeColor === c ? "scale-110 ring-2 ring-offset-2 ring-zinc-400 shadow-md" : "hover:scale-110 opacity-80 hover:opacity-100"}`}
                    />
                  ))}
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-zinc-600 cursor-pointer select-none group">
                  <div
                    className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${store.showDates ? "bg-zinc-900 border-zinc-900" : "bg-white border-zinc-300 group-hover:border-zinc-400"}`}
                  >
                    {store.showDates && (
                      <svg
                        className="w-3 h-3 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={3}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </div>
                  <input
                    type="checkbox"
                    className="hidden"
                    checked={store.showDates}
                    onChange={(e) => store.setShowDates(e.target.checked)}
                  />
                  Даты
                </label>
              </div>
            </div>
          </section>

          {/* SEO БЛОК (Скрыт в красивый аккордеон в самом низу меню) */}
          <details className="group border border-zinc-200 rounded-xl overflow-hidden [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex items-center justify-between p-4 bg-zinc-50 cursor-pointer font-medium text-xs text-zinc-600 uppercase tracking-wider">
              О сервисе
              <span className="transition group-open:rotate-180">
                <svg
                  fill="none"
                  height="24"
                  shapeRendering="geometricPrecision"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  viewBox="0 0 24 24"
                  width="24"
                >
                  <path d="M6 9l6 6 6-6"></path>
                </svg>
              </span>
            </summary>
            <div className="p-4 text-xs text-zinc-500 bg-white leading-relaxed border-t border-zinc-200">
              Генератор календарей и планеров для печати на А4. Создайте пустой
              шаблон расписания на неделю, трекер привычек или классическую
              сетку на любой месяц. Доступны: миллиметровка, точки (bullet
              journal) и линейка.
            </div>
          </details>
        </div>

        {/* КНОПКИ ДЕЙСТВИЙ */}
        <div className="p-5 border-t bg-white flex flex-col gap-2 shrink-0">
          <button
            onClick={handleDownload}
            className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-95"
          >
            {Icons.Download} Скачать PDF
          </button>

          <div className="flex gap-2">
            <button
              onClick={triggerPrint}
              className="flex-1 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-lg font-medium text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {Icons.Print} Печать
            </button>
            <button
              onClick={handleCopyLink}
              className={`flex-1 py-2 rounded-lg font-medium text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${copied ? "bg-green-50 border-green-200 text-green-700" : "bg-white border-zinc-200 hover:bg-zinc-50 text-zinc-600"}`}
            >
              {copied ? Icons.Check : Icons.Share}
              {copied ? "Скопировано" : "Поделиться"}
            </button>
          </div>
        </div>
      </aside>

      {/* ПРАВАЯ ЧАСТЬ */}
      <section className="flex-1 h-full bg-[#525659] relative flex flex-col">
        <PDFView />
      </section>
    </main>
  );
}
