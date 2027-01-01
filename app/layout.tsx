import type { Metadata } from "next";
import { Geist, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { DEFAULT_THEME, STORAGE_KEY } from "@/components/theme/theme-constants";
import "./globals.css";

const noFlashThemeScript = `(function () {
  try {
    var stored = window.localStorage.getItem("${STORAGE_KEY}");
    document.documentElement.dataset.theme = stored === "light" || stored === "dark" ? stored : "${DEFAULT_THEME}";
  } catch (e) {
    document.documentElement.dataset.theme = "${DEFAULT_THEME}";
  }
})();`;

const sans = Geist({
  variable: "--font-display-sans",
  subsets: ["latin"],
});

const brand = Instrument_Serif({
  variable: "--font-brand-serif",
  weight: "400",
  subsets: ["latin"],
});

const mono = JetBrains_Mono({
  variable: "--font-code-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lorenzo Sposaro — Portfolio",
  description: "Senior DevOps Engineer. Carpenter and qualified welder.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme={DEFAULT_THEME}
      suppressHydrationWarning
      className={`${sans.variable} ${brand.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script id="no-flash-theme" dangerouslySetInnerHTML={{ __html: noFlashThemeScript }} />
        <div aria-hidden className="grain-overlay" />
        <Header>
          <ThemeToggle />
        </Header>
        {children}
      </body>
    </html>
  );
}
