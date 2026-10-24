import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Speek",
  description: "Community for car and motorcycle enthusiasts",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
