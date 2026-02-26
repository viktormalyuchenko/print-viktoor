"use client";

import { useEffect, useState } from "react";
import { usePDF } from "@react-pdf/renderer";
import { CalendarDocument } from "./CalendarDocument";
import { useConfigStore } from "@/store/useConfigStore";
import { useDebounce } from "@/hooks/useDebounce";

export default function ClientPDFViewer() {
  const [isMounted, setIsMounted] = useState(false);

  // Двойная буферизация
  const [primaryUrl, setPrimaryUrl] = useState<string | null>(null);
  const [nextUrl, setNextUrl] = useState<string | null>(null);

  // Достаем живые данные из Стора
  const {
    title,
    startDate,
    endDate,
    layout,
    orientation,
    cellHeight,
    cellStyle,
    patternSize,
    themeColor,
    showDates,
  } = useConfigStore();

  // 1. СОЗДАЕМ УНИКАЛЬНЫЙ СЛЕПОК ТЕКУЩИХ НАСТРОЕК
  // Это строка, которая мгновенно меняется при любом клике
  const currentKey = `${title}|${startDate.getTime()}|${endDate.getTime()}|${layout}|${orientation}|${cellHeight}|${cellStyle}|${patternSize}|${themeColor}|${showDates}`;

  // Состояние, которое хранит слепок того, что УЖЕ ОТРИСОВАНО в iframe
  const [renderedKey, setRenderedKey] = useState(currentKey);

  // 2. Дебаунсим переменные для генератора (чтобы не убить проц)
  const dTitle = useDebounce(title, 600);
  const dStartDate = useDebounce(startDate, 600);
  const dEndDate = useDebounce(endDate, 600);
  const dLayout = useDebounce(layout, 600);
  const dOrientation = useDebounce(orientation, 600);
  const dCellHeight = useDebounce(cellHeight, 600);
  const dCellStyle = useDebounce(cellStyle, 600);
  const dPatternSize = useDebounce(patternSize, 600);
  const dThemeColor = useDebounce(themeColor, 600);
  const dShowDates = useDebounce(showDates, 600);

  // Слепок дебаунс-данных (то, что сейчас генерируется)
  const debouncedKey = `${dTitle}|${dStartDate.getTime()}|${dEndDate.getTime()}|${dLayout}|${dOrientation}|${dCellHeight}|${dCellStyle}|${dPatternSize}|${dThemeColor}|${dShowDates}`;

  const doc = (
    <CalendarDocument
      title={dTitle}
      startDate={dStartDate}
      endDate={dEndDate}
      layout={dLayout}
      orientation={dOrientation}
      cellHeight={dCellHeight}
      cellStyle={dCellStyle}
      patternSize={dPatternSize}
      themeColor={dThemeColor}
      showDates={dShowDates}
    />
  );

  const [instance, updateInstance] = usePDF({ document: doc });

  useEffect(() => {
    // Передаем глобальную функцию скачивания
    (window as any).downloadCurrentPDF = (filename: string) => {
      // Проверяем, есть ли готовый файл в памяти
      if (!instance.blob) return false;

      // Создаем свежую, независимую ссылку на файл
      const blobUrl = URL.createObjectURL(instance.blob);

      // Эмулируем клик
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Сразу очищаем память
      URL.revokeObjectURL(blobUrl);
      return true; // Успех
    };
  }, [instance.blob]);

  // 3. Запускаем генерацию ТОЛЬКО когда изменились "медленные" (debounced) данные
  useEffect(() => {
    updateInstance(doc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedKey]);

  // 4. Пинг-Понг URLs
  useEffect(() => {
    if (
      instance.url &&
      instance.url !== primaryUrl &&
      instance.url !== nextUrl
    ) {
      setNextUrl(instance.url);
    }
  }, [instance.url, primaryUrl, nextUrl]);

  // 5. МОМЕНТ ИСТИНЫ: Iframe загрузился
  const handleNextIframeLoad = () => {
    if (nextUrl) {
      if (primaryUrl) URL.revokeObjectURL(primaryUrl);
      setPrimaryUrl(nextUrl);
      setNextUrl(null);
      // Сообщаем системе: "На экране теперь актуальный документ!"
      setRenderedKey(debouncedKey);
    }
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // === ИДЕАЛЬНАЯ ЛОГИКА ЛОАДЕРА ===
  // Загрузка идет ТОГДА И ТОЛЬКО ТОГДА, когда то, что хочет пользователь (currentKey),
  // не совпадает с тем, что сейчас на экране (renderedKey).
  // Никаких таймаутов, никаких задержек. Строгая логика состояний.
  const isBusy = currentKey !== renderedKey;

  if (!isMounted) return <div className="bg-[#323639] h-full w-full"></div>;

  return (
    <div className="relative w-full h-full bg-[#323639] overflow-hidden flex flex-col">
      {/* ОВЕРЛЕЙ */}
      <div
        className={`absolute inset-0 z-50 backdrop-blur-sm bg-black/10 transition-all duration-300 pointer-events-none flex items-center justify-center
        ${isBusy ? "opacity-100" : "opacity-0"}`}
      >
        <div
          className={`transition-all duration-300 ${isBusy ? "scale-100 opacity-100" : "scale-90 opacity-0"}`}
        >
          <div className="bg-white/90 px-4 py-2 rounded-full shadow-lg text-xs font-semibold text-zinc-700 flex gap-2 items-center">
            <svg
              className="animate-spin h-3 w-3 text-zinc-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Обновление макета...
          </div>
        </div>
      </div>

      {primaryUrl && (
        <iframe
          key={primaryUrl}
          src={`${primaryUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
          className="absolute inset-0 w-full h-full border-none z-10 block"
        />
      )}

      {nextUrl && (
        <iframe
          key={nextUrl}
          src={`${nextUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
          onLoad={handleNextIframeLoad}
          className="absolute inset-0 w-full h-full border-none z-0 opacity-0"
        />
      )}
    </div>
  );
}
