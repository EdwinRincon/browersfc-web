import type { Metadata, Viewport } from "next";
import { Figtree, Saira_Condensed } from "next/font/google";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CLUB } from "@/config/club";

import "./globals.css";

const figtree = Figtree({ variable: "--font-sans", subsets: ["latin"] });
const saira = Saira_Condensed({
  variable: "--font-saira",
  subsets: ["latin"],
  weight: ["700", "800"],
});

export const metadata: Metadata = {
  title: { default: CLUB.name, template: `%s | ${CLUB.name}` },
  description: "Partidos, plantilla y noticias de Browers FC, equipo de fútbol 7 de Madrid.",
};

export const viewport: Viewport = { themeColor: "#2a1259" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${figtree.variable} ${saira.variable} antialiased`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-dvh">
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
