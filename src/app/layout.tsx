import type { Metadata } from "next";
import { Geist, Geist_Mono, Caveat } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { MinecraftEngineProvider } from "@/engine/MinecraftEngine";
import { I18nProvider } from "@/i18n/I18nProvider";
import { PerformanceProvider } from "@/context/PerformanceProvider";
import Navbar from "@/components/navbar";
import { ShaderRenderer } from "@/engine/shaders/ShaderRenderer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin", "vietnamese"],
});

export const metadata: Metadata = {
  title: "Elegoddus | Web Lab",
  description: "Personal Portfolio and Web Lab Playground",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${caveat.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <PerformanceProvider>
          <I18nProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="dark"
              enableSystem
              disableTransitionOnChange
            >
              <MinecraftEngineProvider>
                <ShaderRenderer />
                <Navbar />
                <div className="pt-20 flex-grow flex flex-col">
                  {children}
                </div>
              </MinecraftEngineProvider>
            </ThemeProvider>
          </I18nProvider>
        </PerformanceProvider>
      </body>
    </html>
  );
}
