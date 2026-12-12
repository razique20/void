import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { ClerkThemeProvider } from "@/components/clerk-theme-provider";
import { DataProvider } from "@/lib/DataContext";
import PageTransition from "@/components/PageTransition";
import Navbar from "@/components/Navbar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { isPublicPathSource } from "@/lib/routes";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "VOID — An AI support agent that answers from your business docs",
    template: "%s | VOID",
  },
  description:
    "VOID is an AI support agent that answers customer questions from your business docs — on your website, WhatsApp and Telegram. No-code setup for small businesses without an engineering team.",
  keywords: [
    "AI support agent",
    "AI customer support",
    "customer support chatbot",
    "FAQ chatbot",
    "no-code chatbot",
    "small business customer service",
    "WhatsApp support bot",
    "Telegram support bot",
  ],
  authors: [{ name: "VOID" }],
  creator: "VOID",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://void.ai",
    siteName: "VOID",
    title: "VOID — An AI support agent that answers from your business docs",
    description:
      "Upload your FAQs and policies. VOID answers customer questions on your website, WhatsApp and Telegram.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "VOID — An AI support agent that answers from your business docs",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VOID — An AI support agent that answers from your business docs",
    description:
      "Upload your FAQs and policies. VOID answers customer questions on your website, WhatsApp and Telegram.",
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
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
      className={`${plusJakarta.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var collapsed = localStorage.getItem('sidebar-collapsed') === 'true';
                  if (collapsed) {
                    document.documentElement.classList.add('sidebar-collapsed');
                  }

                  // Reserve sidebar space before first paint on workspace pages.
                  // Without this, server-rendered content paints full-width under
                  // the fixed navbar/sidebar and snaps over on hydration (flash).
                  var p = location.pathname;
                  var isAdmin = p.indexOf('/admin') === 0;
                  var isPublic = (${isPublicPathSource})(p);
                  if (!isPublic && !isAdmin) {
                    document.documentElement.classList.add('has-sidebars');
                    if (collapsed) {
                      document.documentElement.classList.add('sidebar-collapsed');
                    }
                  }
                } catch (e) {}
              })();
            `
          }}
        />
      </head>
      <body className="min-h-full flex flex-col antialiased bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          forcedTheme="light"
          disableTransitionOnChange
        >
          <ClerkThemeProvider>
            <DataProvider>
              <TooltipProvider delayDuration={200}>
                <Navbar />
                <PageTransition>
                  {children}
                </PageTransition>
              </TooltipProvider>
            </DataProvider>
          </ClerkThemeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
