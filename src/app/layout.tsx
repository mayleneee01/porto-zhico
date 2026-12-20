import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource/share-tech-mono/latin-400.css";
import "./globals.css";
import ThemeProvider from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "Zhico Pradita Portfolio",
  description: "Official portfolio of Zhico Pradita, an Informatics student at ITERA specializing in Cybersecurity.",
  icons: {
    icon: "/zhico-itera.webp",
    shortcut: "/zhico-itera.webp",
    apple: "/zhico-itera.webp",
  },
  verification: {
    google: "dVFhlaDd59xc-BxxlOsVphaqncYg6wO9Qk9EvM5sLgQ",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      data-theme="dark"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col overflow-x-hidden">
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
