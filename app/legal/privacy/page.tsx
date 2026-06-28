// src/app/legal/privacy/page.tsx
"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Integrasi FontAwesome Icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faCircleNotch, 
  faUserShield, 
  faEyeSlash, 
  faLock, 
  faServer 
} from "@fortawesome/free-solid-svg-icons";

export default function PrivacyPolicyPage() {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrivacy = async () => {
      try {
        const docSnap = await getDoc(doc(db, "settings", "navigation"));
        if (docSnap.exists() && docSnap.data().privacyContent) {
          setContent(docSnap.data().privacyContent);
        } else {
          setContent("Kebijakan privasi belum ditentukan oleh administrator.");
        }
      } catch (err) {
        console.error(err);
        setContent("Gagal memuat dokumen legal.");
      } finally {
        setLoading(false);
      }
    };
    fetchPrivacy();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white text-sm font-medium text-zinc-500">
        <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-2xl text-amber-500 mb-4" />
        <span className="tracking-wide">Menyelaraskan Kebijakan Privasi...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 flex flex-col justify-between overflow-x-hidden antialiased">
      <div className="w-full flex flex-col relative">
        
        {/* Ambient Gold Mesh Glow Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[550px] pointer-events-none overflow-hidden opacity-25 z-0">
          <div className="absolute -top-40 left-1/4 w-[550px] h-[550px] rounded-full bg-gradient-to-br from-amber-100 to-yellow-200 blur-[130px] animate-pulse duration-[8000ms]" />
          <div className="absolute -top-30 right-1/4 w-[450px] h-[450px] rounded-full bg-gradient-to-br from-yellow-100 to-amber-200 blur-[120px] animate-pulse duration-[6000ms]" />
        </div>

        <Navbar />
        
        {/* Core Content Framework */}
        <main className="flex-1 pt-36 md:pt-44 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full z-10 pb-24 space-y-20">
          
          {/* =============================================================
              HERO SECTION: PRIVACY TITLE
              ============================================================= */}
          <section className="space-y-6 text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center text-[10px] font-black uppercase tracking-widest text-amber-800 bg-amber-50 border border-amber-200/60 px-4 py-1.5 rounded-full shadow-sm">
              Proteksi Data & Privasi
            </span>
            
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-zinc-900 leading-[1.1]">
              Kebijakan <span className="bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 bg-clip-text text-transparent">Privasi Pengguna</span>
            </h1>
            
            <p className="text-zinc-500 text-sm sm:text-base leading-relaxed font-medium">
              Komitmen penuh kami dalam melindungi, mengenkripsi, dan menjaga transparansi tata kelola seluruh informasi personal yang Anda percayakan di dalam sistem kami.
            </p>
          </section>

          {/* =============================================================
              GRID BENTO LAYOUT: PRIVACY OVERVIEW & MAIN CONTENT
              ============================================================= */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* SISI KIRI (4 Kolom): Transparansi & Safeguard (Sticky di Desktop) */}
            <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-36">
              
              {/* Bento Minibox 1: Kedaulatan Data */}
              <div className="bg-gradient-to-br from-amber-50/40 to-white border border-amber-500/10 p-6 rounded-2xl shadow-[0_4px_20px_rgba(217,119,6,0.02)] space-y-4">
                <div className="w-9 h-9 rounded-xl bg-white border border-amber-500/20 text-amber-600 flex items-center justify-center shadow-sm text-sm">
                  <FontAwesomeIcon icon={faEyeSlash} />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-zinc-900 tracking-tight">Kerahasiaan Mutlak</h3>
                  <p className="text-[11px] text-zinc-500 font-medium leading-relaxed">
                    Kami tidak akan pernah menjual, menyewakan, atau membagikan riwayat data interaksi Anda kepada pihak pengembang pihak ketiga tanpa persetujuan eksplisit.
                  </p>
                </div>
              </div>

              {/* Bento Minibox 2: Keamanan Penyimpanan */}
              <div className="bg-gradient-to-br from-zinc-50/50 to-white border border-zinc-200/80 p-6 rounded-2xl shadow-sm space-y-4">
                <div className="w-9 h-9 rounded-xl bg-white border border-zinc-200 text-zinc-700 flex items-center justify-center shadow-sm text-sm">
                  <FontAwesomeIcon icon={faLock} />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-zinc-900 tracking-tight">Enkripsi Penyimpanan</h3>
                  <p className="text-[11px] text-zinc-500 font-medium leading-relaxed">
                    Sirkuit pengiriman pesan kustom dan dokumen pelamar karir dikonsolidasikan langsung di balik pengamanan aturan Firebase cloud yang ketat.
                  </p>
                </div>
              </div>

              {/* Dokumen Hak Akses Data */}
              <div className="p-6 border border-zinc-100 rounded-2xl bg-zinc-50/30 text-[11px] space-y-3 font-medium text-zinc-400">
                <div className="flex items-center gap-2 text-zinc-700 font-bold uppercase tracking-wider font-mono">
                  <FontAwesomeIcon icon={faServer} className="text-amber-600" />
                  <span>DATA GOVERNANCE</span>
                </div>
                <p className="leading-relaxed">
                  Sistem Next.js murni mengeksekusi data secara real-time dan terisolasi, memastikan performa komputasi tinggi tanpa mengorbankan integritas identitas digital Anda.
                </p>
              </div>

            </div>

            {/* SISI KANAN (8 Kolom): Wadah Utama Konten Dokumen Legal */}
            <div className="lg:col-span-8 bg-white border border-zinc-200 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6 relative group hover:border-amber-500/20 transition-all duration-300">
              
              {/* Header Lembar Hukum */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 pb-6 w-full">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/40">
                    PRIVACY POLICY STATEMENT
                  </span>
                  <h2 className="text-lg font-black text-zinc-900 tracking-tight pt-1">
                    Lembar Perlindungan Data Personal
                  </h2>
                </div>
                <div className="text-left sm:text-right font-mono text-[10px] text-zinc-400 font-bold bg-zinc-50 px-3 py-1.5 rounded-xl border border-zinc-200/60 inline-block self-start sm:self-center">
                  SECURE COMPLIANCE
                </div>
              </div>

              {/* Isi Konten Dinamis Firebase Privacy */}
              <div className="text-xs text-zinc-600 dark:text-zinc-600 leading-relaxed font-medium whitespace-pre-wrap font-sans">
                {content}
              </div>

              {/* Penanda Keamanan di bawah dokumen */}
              <div className="pt-6 border-t border-zinc-100 flex items-center justify-between text-[11px] font-semibold text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faUserShield} className="text-amber-600/60" />
                  Hak Hak Hak Pengguna Dilindungi Hukum
                </span>
                <span className="font-mono text-[10px]">WS DIGITAL SECURE ENVIROMENT</span>
              </div>

            </div>

          </section>
          
        </main>
      </div>

      <Footer />
    </div>
  );
}