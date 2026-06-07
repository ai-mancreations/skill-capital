import type { Metadata, Viewport } from "next";
import { Inter, Space_Mono, Rajdhani } from "next/font/google";
import "./globals.css";
import ChatBot from "@/components/ChatBot";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
  display: "swap",
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-rajdhani",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Skill-Capital | Learn Skill. Build Systems. Lead Future.",
    template: "%s | Skill-Capital",
  },
  description:
    "Skill-Capital is a premium tech training institute offering AI Engineering, Full-Stack Development, and Data Analytics programs with 93% placement rate and 50K+ alumni worldwide.",
  icons: {
    icon: "/favicon.webp",
    apple: "/favicon.webp",
  },
  keywords: [
    "tech training",
    "AI engineering course",
    "full stack development",
    "data analytics",
    "coding bootcamp",
    "placement guarantee",
    "Skill-Capital",
  ],
  authors: [{ name: "Skill-Capital" }],
  creator: "Skill-Capital",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://skill-capital.in",
    title: "Skill-Capital | Learn Skill. Build Systems. Lead Future.",
    description:
      "Premium tech training institute with 93% placement rate. Join 50K+ alumni building careers in AI, Full-Stack & Data Analytics.",
    siteName: "Skill-Capital",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Skill-Capital - Tech Training Institute",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Skill-Capital | Learn Skill. Build Systems. Lead Future.",
    description:
      "Premium tech training institute with 93% placement rate. Join 50K+ alumni.",
    images: ["/og-image.png"],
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

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceMono.variable} ${rajdhani.variable}`}>
      <body className="bg-[#f8f5ff] text-slate-950 antialiased overflow-x-hidden">
        <div className="relative min-h-screen">
          {children}
          <ChatBot />
        </div>
      </body>
    </html>
  );
}
