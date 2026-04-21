import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import { AppProvider } from "@/providers/app-provider";
import "./globals.css";

const bodyFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body"
});

const displayFont = Sora({
  subsets: ["latin"],
  variable: "--font-display"
});

const themeInitScript = `
(() => {
  try {
    const stored = localStorage.getItem("theme");
    const system = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const theme = stored === "dark" || stored === "light" ? stored : system;
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
  } catch (error) {
    document.documentElement.classList.add("light");
  }
})();
`;

export const metadata: Metadata = {
  title: "LinkedFlow",
  description: "Generate, review, approve, schedule, and publish LinkedIn posts with operator-level control."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${bodyFont.variable} ${displayFont.variable}`}>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
