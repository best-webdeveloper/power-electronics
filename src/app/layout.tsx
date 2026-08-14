import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { getAllSettings, settingsToCssVars } from "@/lib/settings";
import { ServiceWorkerRegister } from "@/components/site/sw-register";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#d4a35a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getAllSettings();
  return {
    title: settings['seo.title'] || "Power Electronics — Premium Appliances in Addis Ababa",
    description: settings['seo.description'] || "Quality home and commercial appliances from Samsung, LG, Hisense and more.",
    metadataBase: new URL("http://localhost:3000"),
    keywords: (settings['seo.keywords'] || "").split(',').map(k => k.trim()).filter(Boolean),
    manifest: "/manifest.json",
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: "Power Electronics",
    },
    icons: {
      icon: [
        { url: "/icon-16.png", sizes: "16x16", type: "image/png" },
        { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
      shortcut: ["/favicon.png"],
    },
    openGraph: {
      title: settings['seo.title'] || "Power Electronics",
      description: settings['seo.description'] || "",
      type: "website",
      images: [settings['brand.heroImage'] || "/uploads/hero-product.jpg"],
    },
    twitter: {
      card: "summary_large_image",
      title: settings['seo.title'] || "Power Electronics",
      description: settings['seo.description'] || "",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getAllSettings();
  const cssVars = settingsToCssVars(settings);
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=JSON.parse(localStorage.getItem('pe-theme')||'{}').state?.theme;if(t==='light'){document.documentElement.classList.remove('dark');document.documentElement.classList.add('light');}}catch(e){}})();`,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        style={cssVars as React.CSSProperties}
      >
        {children}
        <Toaster />
        <SonnerToaster position="top-right" richColors closeButton />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
