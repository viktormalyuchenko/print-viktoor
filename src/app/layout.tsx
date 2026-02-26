import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script"; // Импортируем компонент для скриптов Next.js
import "./globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"] });

// 1. Метаданные + Верификация Яндекса и Google
export const metadata: Metadata = {
  title: "Генератор планеров и календарей для печати А4 | Print.Viktoor",
  description:
    "Бесплатный онлайн конструктор для создания шаблонов планеров на месяц, неделю или день. Добавьте точки (bullet journal), клетку или миллиметровку. Сохраняйте в PDF.",
  keywords:
    "распечатать планер, пустой календарь, шаблон на месяц, трекер привычек, сетка в точку, bullet journal, распечатать а4",
  openGraph: {
    title: "Print.Viktoor - Конструктор планеров",
    description:
      "Создайте идеальный планер на месяц или неделю и скачайте в PDF.",
    type: "website",
    locale: "ru_RU",
    url: "https://print.viktoor.ru",
    siteName: "Print.Viktoor",
  },
  // Вот сюда Next.js сам правильно вставит ваши <meta> теги!
  verification: {
    google: "Ihz5Cd5vkNkVuh36pZjbyhECtbKBY5oZu7pMs4t5kXU",
    yandex: "db5838226f0da52e",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className={inter.className}>
        {/* 2. Яндекс.Метрика (Оптимизированная загрузка) */}
        <Script id="yandex-metrika" strategy="afterInteractive">
          {`
            (function(m,e,t,r,i,k,a){
                m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
                m[i].l=1*new Date();
                for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
                k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
            })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=107026534', 'ym');

            ym(107026534, 'init', {
              ssr:true, 
              webvisor:true, 
              clickmap:true, 
              ecommerce:"dataLayer", 
              referrer: document.referrer, 
              url: location.href, 
              accurateTrackBounce:true, 
              trackLinks:true
            });
          `}
        </Script>

        {/* 3. Noscript для тех, у кого отключен JS (Или для роботов) */}
        <noscript>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://mc.yandex.ru/watch/107026534"
              style={{ position: "absolute", left: "-9999px" }}
              alt=""
            />
          </div>
        </noscript>

        {/* Наше приложение */}
        {children}
      </body>
    </html>
  );
}
