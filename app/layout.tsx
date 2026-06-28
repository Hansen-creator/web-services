"use client";

import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext"; 
import WhatsAppFloating from "@/components/WhatsAppFloating"; 
import { useEffect } from "react";
import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// =========================================================================
// ⚡ COMPONENT: Branding Gatekeeper (Mendengar Perubahan Logo secara Real-Time)
// =========================================================================
function BrandingGatekeeper() {
  useEffect(() => {
    // onSnapshot membuat koneksi WebSocket real-time dengan Firestore
    const unsubBranding = onSnapshot(doc(db, "settings", "navigation"), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const title = data.companyLongName;
        const logo = data.logoUrl;

        // Perbarui Judul Tab Browser
        if (title) document.title = title;

        // Perbarui Favicon/Logo Tab Browser secara instan
        if (logo) {
          const links = document.querySelectorAll("link[rel~='icon']");
          if (links.length === 0) {
            const link = document.createElement("link");
            link.rel = "icon";
            link.href = logo;
            document.head.appendChild(link);
          } else {
            links.forEach((el) => {
              (el as HTMLLinkElement).href = logo;
            });
          }
        }
      }
    }, (error) => {
      console.error("Gatekeeper gagal menyinkronkan logo identitas:", error);
    });

    return () => unsubBranding();
  }, []);

  return null; 
}

// =========================================================================
// 🌐 MAIN ROOT LAYOUT
// =========================================================================
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white dark:bg-zinc-950 transition-colors duration-300">
        <AuthProvider>
          
          {/* Mengaktifkan pemantau logo otomatis lintas halaman */}
          <BrandingGatekeeper />

          {/* Konten Utama Aplikasi */}
          {children}

          <WhatsAppFloating />

        </AuthProvider>
      </body>
    </html>
  );
}