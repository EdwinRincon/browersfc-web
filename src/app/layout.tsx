import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CLUB } from "@/config/club";

import "./globals.css";

const geist = Geist({ variable: "--font-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: CLUB.name, template: `%s | ${CLUB.name}` },
  description: "Partidos, plantilla y noticias de Browers FC, equipo de fútbol 7 de Madrid.",
};

export const viewport: Viewport = { themeColor: "#3a0e5f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geist.variable} antialiased`} data-scroll-behavior="smooth">
      <body className="min-h-dvh">
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
