import type { Metadata } from "next";
import Script from "next/script";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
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

const sans = Instrument_Sans({
  variable: "--font-display-sans",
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
      className={`${sans.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script
          id="no-flash-theme"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: noFlashThemeScript }}
        />
        <header>
          <ThemeToggle />
        </header>
        {children}
      </body>
    </html>
  );
}
