import type { Metadata } from "next";
import { Archivo, Chakra_Petch } from "next/font/google";
import CursorGlow from "@/components/cursor-glow";
import { Toaster } from "@/components/toaster";
import "@/styles/globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
});

const chakraPetch = Chakra_Petch({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-chakra-petch",
});

export const metadata: Metadata = {
  title: "Speek",
  description: "Community for car and motorcycle enthusiasts",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${chakraPetch.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <CursorGlow />
        {children}
        {/* Avisos flotantes (reemplazan window.alert) */}
        <Toaster />
      </body>
    </html>
  );
}
