import type { Metadata } from "next";
import { Inter, TASA_Orbiter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const orbiter = TASA_Orbiter({
  variable: "--font-orbiter",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  fallback: ["system-ui", "sans-serif"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "TIF · Análisis de operaciones",
  description: "Dashboard del Trabajo Integrador Final: operaciones bursátiles anonimizadas y reglas de salida.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${inter.variable} ${orbiter.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
