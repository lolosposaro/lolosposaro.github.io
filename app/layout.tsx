import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlashThemeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <header>
          <ThemeToggle />
        </header>
        {children}
      </body>
    </html>
  );
}
