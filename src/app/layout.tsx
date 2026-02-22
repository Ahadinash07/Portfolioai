import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import { Toaster } from "sonner";
import { CommandPalette } from "@/components/layout/CommandPalette";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PortfolioAI — AI Resume Analyzer + Interview Platform + Portfolio Builder",
  description: "Analyze your resume with AI, practice tech interviews, and build a stunning developer portfolio — all in one platform.",
  keywords: ["resume analyzer", "interview platform", "portfolio builder", "developer tools", "AI"],
  openGraph: {
    title: "PortfolioAI",
    description: "AI-powered career platform for developers",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange={false}
        >
          {children}
          <CommandPalette />
          <Toaster
            position="bottom-right"
            richColors
            closeButton
            theme="system"
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
