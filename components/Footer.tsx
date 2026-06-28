"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import Link from "next/link";

interface NavigationSettings {
  companyEmail?: string;
  companyLongName?: string;
  tiktokUrl?: string;
  tiktokActive?: boolean;
  instagramUrl?: string;
  instagramActive?: boolean;
  linkedinUrl?: string;
  linkedinActive?: boolean;
  xUrl?: string;
  xActive?: boolean;
  facebookUrl?: string;
  facebookActive?: boolean;
  youtubeUrl?: string;
  youtubeActive?: boolean;
}

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [settings, setSettings] = useState<NavigationSettings | null>(null);

  useEffect(() => {
    const fetchFooterData = async () => {
      try {
        const docSnap = await getDoc(doc(db, "settings", "navigation"));
        if (docSnap.exists()) {
          setSettings(docSnap.data() as NavigationSettings);
        } else {
          setSettings({});
        }
      } catch (err: any) {
        // console.error diganti dengan console.warn agar kegagalan permission tidak menghentikan runtime engine server Next.js
        console.warn("Firestore Footer Fetcher: Gagal sinkronisasi data (Menggunakan komponen arsitektur lokal default):", err.message);
        setSettings({}); // Mengaktifkan fallback kosong agar UI tidak memicu 'undefined data reading split error'
      }
    };
    fetchFooterData();
  }, []);

  const isReady = settings !== null;
  const displayLongName = settings?.companyLongName || "Web Services Digital";

  // Memisahkan nama panjang untuk memberikan gradasi warna emas di kata terakhir nama legal korporasi
  const words = displayLongName.split(" ");
  const lastWord = words.pop() || "";
  const initialWords = words.join(" ");

  return (
    <footer className="w-full bg-zinc-950 border-t border-zinc-900 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
          
          {/* KOLOM 1: BRANDING & DESKRIPSI UTAMA */}
          <div className="md:col-span-3 space-y-5">
            <div className="space-y-2.5">
              <h3 className="text-lg font-black tracking-tight text-white">
                {initialWords}{" "}
                <span className="bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">
                  {lastWord}
                </span>
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed max-w-xl font-medium">
                Mitra solusi transformasi arsitektur perangkat lunak, otomatisasi cloud, dan rekayasa kecerdasan buatan terintegrasi untuk akselerasi ekosistem bisnis global secara eksklusif.
              </p>
            </div>

            {/* CONTAINER SOSIAL MEDIA DENGAN HOVER EFFECT PREMIUM */}
            {isReady && (
              <div className="flex flex-wrap gap-2.5 pt-1">
                {/* Email */}
                {settings?.companyEmail && settings.companyEmail.trim() !== "" && (
                  <a href={`mailto:${settings.companyEmail}`} className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 transition shadow-sm" title="Email Us">
                    <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                      <polyline points="22,6 12,13 2,6"></polyline>
                    </svg>
                  </a>
                )}

                {/* LinkedIn */}
                {settings?.linkedinActive !== false && settings?.linkedinUrl && settings.linkedinUrl.trim() !== "" && (
                  <a href={settings.linkedinUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 transition shadow-sm" title="LinkedIn">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                    </svg>
                  </a>
                )}

                {/* Instagram */}
                {settings?.instagramActive !== false && settings?.instagramUrl && settings.instagramUrl.trim() !== "" && (
                  <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 transition shadow-sm" title="Instagram">
                    <svg className="w-4 h-4 fill-none stroke-current stroke-2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                    </svg>
                  </a>
                )}

                {/* TikTok */}
                {settings?.tiktokActive !== false && settings?.tiktokUrl && settings.tiktokUrl.trim() !== "" && (
                  <a href={settings.tiktokUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 transition shadow-sm" title="TikTok">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.03 1.6 4.17 1.12 1.22 2.69 1.95 4.34 2.11v3.9c-1.63-.03-3.21-.49-4.57-1.39-.18-.12-.35-.25-.51-.39v6.52c.04 2.4-.92 4.77-2.67 6.39-2.2 1.99-5.46 2.54-8.23 1.36-2.91-1.19-4.83-4.32-4.63-7.48.24-3.41 3.12-6.22 6.55-6.24.81-.01 1.62.14 2.37.44v4.06c-.46-.22-.97-.33-1.48-.32-1.64.03-3.07 1.35-3.13 3-.08 1.9 1.52 3.51 3.42 3.44 1.48.01 2.76-1.11 2.87-2.58.02-.27.01-.54.01-.81V0z"/>
                    </svg>
                  </a>
                )}

                {/* X (Twitter) */}
                {settings?.xActive !== false && settings?.xUrl && settings.xUrl.trim() !== "" && (
                  <a href={settings.xUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 transition shadow-sm" title="X (Twitter)">
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </a>
                )}

                {/* Facebook */}
                {settings?.facebookActive !== false && settings?.facebookUrl && settings.facebookUrl.trim() !== "" && (
                  <a href={settings.facebookUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 transition shadow-sm" title="Facebook">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"/>
                    </svg>
                  </a>
                )}

                {/* YouTube */}
                {settings?.youtubeActive !== false && settings?.youtubeUrl && settings.youtubeUrl.trim() !== "" && (
                  <a href={settings.youtubeUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-amber-500 hover:border-amber-500/30 transition shadow-sm" title="YouTube">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93 .502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* KOLOM 2: INTERNAL LINKS */}
          <div className="space-y-3.5 w-full md:text-right md:justify-self-end">
            <h4 className="text-xs font-black uppercase tracking-widest text-amber-500 font-mono">
              Perusahaan
            </h4>
            <ul className="space-y-2.5 text-xs font-bold text-zinc-400">
              <li>
                <Link href="/company/about" className="hover:text-amber-500 transition-colors duration-200">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="hover:text-amber-500 transition-colors duration-200">
                  Contact Hub
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* BARIS copyright */}
        <div className="border-t border-zinc-900 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-bold text-zinc-500">
          <p>&copy; {currentYear} {displayLongName}. All rights reserved.</p>
          
          <div className="flex space-x-6">
            <Link href="/legal/terms" className="hover:text-amber-500 transition-colors duration-200">
              Terms & Conditions
            </Link>
            <Link href="/legal/privacy" className="hover:text-amber-500 transition-colors duration-200">
              Privacy Policy
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}