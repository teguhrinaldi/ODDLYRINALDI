import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import CustomCursor from "@/components/CustomCursor";
import LivelyCritters from "@/components/LivelyCritters";
import InlineScript from "@/components/InlineScript";
import IntroCurtain from "@/components/IntroCurtain";
import { LanguageProvider } from "@/components/LanguageProvider";
import { introSeenScript } from "@/data/intro";
import { site } from "@/data/site";

// Self-host the original OFL-licensed typefaces so the build never needs Google Fonts.
const display = localFont({
  src: "./fonts/BricolageGrotesque.ttf",
  variable: "--font-display-var",
  weight: "500 800",
  display: "swap",
});

const hand = localFont({
  src: "./fonts/Caveat.ttf",
  variable: "--font-hand-var",
  weight: "500 700",
  display: "swap",
});

const sans = localFont({
  src: "./fonts/Inter.ttf",
  variable: "--font-sans-var",
  weight: "400 700",
  display: "swap",
});

const serif = localFont({
  src: [
    { path: "./fonts/PlayfairDisplay.ttf", weight: "500 600", style: "normal" },
    { path: "./fonts/PlayfairDisplay-Italic.ttf", weight: "500 600", style: "italic" },
  ],
  variable: "--font-serif-var",
  display: "swap",
  adjustFontFallback: "Times New Roman",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${hand.variable} ${sans.variable} ${serif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <InlineScript html={introSeenScript} />
      </head>
      <body className="min-h-full flex flex-col bg-cream text-ink font-sans overflow-x-hidden">
        <LanguageProvider>
        <IntroCurtain />
        <CustomCursor />
        {children}
        <LivelyCritters />
        </LanguageProvider>
      </body>
    </html>
  );
}
