"use client";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from "@react-pdf/renderer";
import {
  getMonthsInRange,
  getWeeksInRange,
  getDaysInRange,
  generateMonthGrid,
  MONTHS,
  WEEKDAYS,
} from "@/lib/calendar";
import {
  LayoutType,
  Orientation,
  CellHeight,
  CellStyle,
  PatternSize,
} from "@/store/useConfigStore";
import { CellPattern } from "./Patterns";

// 1. Регистрируем шрифты (Roboto)
Font.register({
  family: "Roboto",
  fonts: [
    {
      src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-regular-webfont.ttf",
      fontWeight: 400,
    },
    {
      src: "https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-bold-webfont.ttf",
      fontWeight: 700,
    },
  ],
});

interface CalendarProps {
  title: string;
  startDate: Date;
  endDate: Date;
  layout: LayoutType;
  orientation: Orientation;
  cellHeight: CellHeight;
  cellStyle: CellStyle;
  patternSize: PatternSize;
  themeColor: string;
  showDates: boolean;
}

export const CalendarDocument = ({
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
}: CalendarProps) => {
  // 2. РАСЧЕТ РАЗМЕРОВ (A4 в пунктах)
  const PAGE_WIDTH = orientation === "portrait" ? 595.28 : 841.89;
  const PAGE_HEIGHT = orientation === "portrait" ? 841.89 : 595.28;
  const PADDING = 20;
  const HEADER_HEIGHT = 50;
  const WEEK_HEADER_HEIGHT = 20;

  // Доступное пространство для сетки (нужно для расчета высоты ячейки в режиме Square)
  const AVAILABLE_WIDTH = PAGE_WIDTH - PADDING * 2;
  const AVAILABLE_HEIGHT_MONTH =
    PAGE_HEIGHT - PADDING * 2 - HEADER_HEIGHT - WEEK_HEADER_HEIGHT - 10; // -10 запас

  const styles = StyleSheet.create({
    page: {
      padding: PADDING,
      fontFamily: "Roboto",
      flexDirection: "column",
      backgroundColor: "#fff",
    },
    headerSection: {
      height: HEADER_HEIGHT - 10,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      borderBottom: `2pt solid ${themeColor}`,
      marginBottom: 10,
    },
    mainTitle: {
      fontSize: 24,
      fontWeight: 700,
      textTransform: "uppercase",
      color: themeColor,
    },
    subTitle: { fontSize: 12, color: "#6b7280", marginTop: 8 },

    // Тексты
    dayNumber: { fontSize: 12, fontWeight: 700, color: themeColor },
    label: {
      fontSize: 10,
      fontWeight: 700,
      textTransform: "uppercase",
      color: themeColor,
    },

    // Контейнеры
    borderBox: {
      flex: 1,
      borderTop: `1pt solid ${themeColor}`,
      borderLeft: `1pt solid ${themeColor}`,
    },
  });

  // 3. ХЕЛПЕР: Рисует паттерн
  // Мы рисуем SVG заведомо большого размера (PAGE_WIDTH/HEIGHT).
  // Родительский <View> с overflow: 'hidden' обрежет всё лишнее.
  // Это позволяет не пересчитывать точную ширину каждой ячейки.
  const renderBackground = () => {
    if (cellStyle === "blank") return null;
    return (
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: "hidden",
        }}
      >
        <CellPattern
          type={cellStyle}
          size={patternSize}
          color={themeColor}
          width={PAGE_WIDTH}
          height={PAGE_HEIGHT}
        />
      </View>
    );
  };

  // ================================================================================================
  // РЕЖИМ 1: МЕСЯЦ
  // ================================================================================================
  if (layout === "month") {
    const months = getMonthsInRange(startDate, endDate);

    return (
      <Document>
        {months.map((m) => {
          const days = generateMonthGrid(m.year, m.month);
          const weeks = [];
          for (let i = 0; i < days.length; i += 7)
            weeks.push(days.slice(i, i + 7));

          // РАСЧЕТ ВЫСОТЫ ЯЧЕЙКИ (Только для режима Square)
          let rowHeight: number | undefined = undefined;

          if (cellHeight === "square") {
            const widthBasedSize = AVAILABLE_WIDTH / 7;
            const maxSafeHeight = AVAILABLE_HEIGHT_MONTH / weeks.length;
            // Берем минимальное, чтобы квадрат влез в страницу
            rowHeight = Math.min(widthBasedSize, maxSafeHeight);
          }

          return (
            <Page
              key={`${m.year}-${m.month}`}
              size="A4"
              orientation={orientation}
              style={styles.page}
            >
              {/* Шапка */}
              <View style={styles.headerSection}>
                <Text style={styles.mainTitle}>
                  {MONTHS[m.month - 1]} {m.year}
                </Text>
                <Text style={styles.subTitle}>{title}</Text>
              </View>

              {/* Заголовки дней (ПН-ВС) */}
              <View
                style={{
                  flexDirection: "row",
                  height: WEEK_HEADER_HEIGHT,
                  borderRight: `1pt solid ${themeColor}`,
                  borderTop: `1pt solid ${themeColor}`,
                  borderLeft: `1pt solid ${themeColor}`,
                }}
              >
                {WEEKDAYS.map((day) => (
                  <View
                    key={day}
                    style={{
                      flex: 1,
                      backgroundColor: themeColor,
                      opacity: 0.1,
                      borderRight: `1pt solid ${themeColor}`,
                    }}
                  />
                ))}
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    flexDirection: "row",
                    height: WEEK_HEADER_HEIGHT,
                  }}
                >
                  {WEEKDAYS.map((day) => (
                    <View
                      key={day}
                      style={{
                        flex: 1,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Text style={styles.label}>{day}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* СЕТКА */}
              <View
                style={{
                  flexDirection: "column",
                  flex: cellHeight === "fill" ? 1 : undefined,
                  flexGrow: cellHeight === "fill" ? 1 : 0,
                  borderTop: `1pt solid ${themeColor}`,
                  borderLeft: `1pt solid ${themeColor}`,
                }}
              >
                {weeks.map((week, i) => (
                  <View
                    key={i}
                    style={{
                      flexDirection: "row",
                      flex: cellHeight === "fill" ? 1 : undefined,
                      height: cellHeight === "square" ? rowHeight : undefined,
                      borderBottom: `1pt solid ${themeColor}`,
                    }}
                  >
                    {week.map((day, j) => (
                      <View
                        key={j}
                        style={{
                          flex: 1,
                          borderRight: `1pt solid ${themeColor}`,
                          padding: 4,
                          position: "relative",
                        }}
                      >
                        {/* ФОН (Паттерн) */}
                        {day.isCurrentMonth && renderBackground()}

                        {/* ЦИФРА */}
                        {day.isCurrentMonth && showDates && (
                          <Text style={styles.dayNumber}>{day.day}</Text>
                        )}
                      </View>
                    ))}
                  </View>
                ))}
              </View>

              <Text
                style={{
                  position: "absolute",
                  bottom: 10,
                  right: 20,
                  fontSize: 8,
                  color: "#9ca3af",
                }}
              >
                print.viktoor.ru
              </Text>
            </Page>
          );
        })}
      </Document>
    );
  }

  // ================================================================================================
  // РЕЖИМ 2: НЕДЕЛЯ
  // ================================================================================================
  if (layout === "week") {
    const allWeeks = getWeeksInRange(startDate, endDate);
    return (
      <Document>
        {allWeeks.map((weekData, index) => {
          const first = weekData[0];
          const last = weekData[6];
          const header =
            first.month === last.month
              ? `${MONTHS[first.month - 1]} ${first.year}`
              : `${MONTHS[first.month - 1]} - ${MONTHS[last.month - 1]} ${first.year}`;

          return (
            <Page
              key={index}
              size="A4"
              orientation={orientation}
              style={styles.page}
            >
              <View style={styles.headerSection}>
                <Text style={styles.mainTitle}>{header}</Text>
                <Text style={styles.subTitle}>{title}</Text>
              </View>
              <View style={styles.borderBox}>
                {weekData.map((day, i) => (
                  <View
                    key={i}
                    style={{
                      flexDirection: "row",
                      flex: 1,
                      borderBottom: `1pt solid ${themeColor}`,
                      borderRight: `1pt solid ${themeColor}`,
                    }}
                  >
                    {/* Левая колонка (ДАТА) - БЕЗ паттерна */}
                    <View
                      style={{
                        width: 80,
                        backgroundColor: "#f9fafb",
                        justifyContent: "center",
                        alignItems: "center",
                        borderRight: `1pt solid ${themeColor}`,
                      }}
                    >
                      <Text
                        style={[
                          styles.label,
                          { fontSize: 14, marginBottom: 4 },
                        ]}
                      >
                        {WEEKDAYS[i]}
                      </Text>
                      {showDates && (
                        <Text style={[styles.dayNumber, { fontSize: 20 }]}>
                          {day.day}
                        </Text>
                      )}
                    </View>

                    {/* Правая колонка - С ПАТТЕРНОМ */}
                    <View style={{ flex: 1, position: "relative" }}>
                      {renderBackground()}
                    </View>
                  </View>
                ))}
              </View>
              <Text
                style={{
                  position: "absolute",
                  bottom: 10,
                  right: 20,
                  fontSize: 8,
                  color: "#9ca3af",
                }}
              >
                {index + 1} / {allWeeks.length} | print.viktoor.ru
              </Text>
            </Page>
          );
        })}
      </Document>
    );
  }

  // ================================================================================================
  // РЕЖИМ 3: ДЕНЬ
  // ================================================================================================
  if (layout === "day") {
    const allDays = getDaysInRange(startDate, endDate);
    return (
      <Document>
        {allDays.map((date, index) => (
          <Page
            key={index}
            size="A4"
            orientation={orientation}
            style={styles.page}
          >
            <View style={styles.headerSection}>
              <Text style={styles.mainTitle}>
                {date.getDate()} {MONTHS[date.getMonth()]} {date.getFullYear()}
              </Text>
              <Text style={styles.subTitle}>{title}</Text>
            </View>
            <View style={styles.borderBox}>
              <View
                style={{
                  flex: 1,
                  borderRight: `1pt solid ${themeColor}`,
                  borderBottom: `1pt solid ${themeColor}`,
                  position: "relative",
                }}
              >
                {/* Паттерн на весь лист */}
                {renderBackground()}
              </View>
            </View>
            <Text
              style={{
                position: "absolute",
                bottom: 10,
                right: 20,
                fontSize: 8,
                color: "#9ca3af",
              }}
            >
              {index + 1} / {allDays.length} | print.viktoor.ru
            </Text>
          </Page>
        ))}
      </Document>
    );
  }

  return (
    <Document>
      <Page></Page>
    </Document>
  );
};
