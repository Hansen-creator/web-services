// src/app/legal/terms/page.tsx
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
  faShieldHalved, 
  faScaleBalanced, 
  faUserShield, 
  faBuildingShield 
} from "@fortawesome/free-solid-svg-icons";

export default function TermsAndConditionsPage() {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTerms = async () => {
      try {
        const docSnap = await getDoc(doc(db, "settings", "navigation"));
        if (docSnap.exists() && docSnap.data().termsContent) {
          setContent(docSnap.data().termsContent);
        } else {
          setContent("Syarat & ketentuan belum ditentukan oleh administrator.");
        }
      } catch (err) {
        console.error(err);
        setContent("Gagal memuat dokumen legal.");
      } finally {
        loading && setLoading(false);
      }
    };
    fetchTerms();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white text-sm font-medium text-zinc-500">
        <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-2xl text-amber-500 mb-4" />
        <span className="tracking-wide">Menyelaraskan Berkas Hukum...</span>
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
              HERO SECTION: LEGAL TITLE
              ============================================================= */}
          <section className="space-y-6 text-center max-w-3xl mx-auto">
            <span className="inline-flex items-center text-[10px] font-black uppercase tracking-widest text-amber-800 bg-amber-50 border border-amber-200/60 px-4 py-1.5 rounded-full shadow-sm">
              Dokumen Hukum Resmi Korporasi
            </span>
            
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-zinc-900 leading-[1.1]">
              Syarat & <span className="bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 bg-clip-text text-transparent">Ketentuan Layanan</span>
            </h1>
            
            <p className="text-zinc-500 text-sm sm:text-base leading-relaxed font-medium">
              Harap baca aturan kebijakan penggunaan ekosistem digital dan layanan teknologi kami secara saksama untuk memahami hak dan kewajiban hukum Anda.
            </p>
          </section>

          {/* =============================================================
              GRID BENTO LAYOUT: LEGAL OVERVIEW & MAIN CONTENT
              ============================================================= */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* SISI KIRI (4 Kolom): Pilar Kepatuhan Hukum & Proteksi (Sticky di Desktop) */}
            <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-36">
              
              {/* Bento Minibox 1: Kepatuhan */}
              <div className="bg-gradient-to-br from-amber-50/40 to-white border border-amber-500/10 p-6 rounded-2xl shadow-[0_4px_20px_rgba(217,119,6,0.02)] space-y-4">
                <div className="w-9 h-9 rounded-xl bg-white border border-amber-500/20 text-amber-600 flex items-center justify-center shadow-sm text-sm">
                  <FontAwesomeIcon icon={faScaleBalanced} />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-zinc-900 tracking-tight">Kepatuhan Regulasi</h3>
                  <p className="text-[11px] text-zinc-500 font-medium leading-relaxed">
                    Seluruh klausul yang tercantum tunduk pada hukum siber dan ketentuan rekayasa perangkat lunak berskala internasional.
                  </p>
                </div>
              </div>

              {/* Bento Minibox 2: Keamanan Data */}
              <div className="bg-gradient-to-br from-zinc-50/50 to-white border border-zinc-200/80 p-6 rounded-2xl shadow-sm space-y-4">
                <div className="w-9 h-9 rounded-xl bg-white border border-zinc-200 text-zinc-700 flex items-center justify-center shadow-sm text-sm">
                  <FontAwesomeIcon icon={faShieldHalved} />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-sm text-zinc-900 tracking-tight">Perlindungan Enkripsi</h3>
                  <p className="text-[11px] text-zinc-500 font-medium leading-relaxed">
                    Data transaksi, log sistem, dan berkas lamaran dienkripsi penuh menggunakan arsitektur keamanan tingkat tinggi.
                  </p>
                </div>
              </div>

              {/* Hak & Batasan Informasi */}
              <div className="p-6 border border-zinc-100 rounded-2xl bg-zinc-50/30 text-[11px] space-y-3 font-medium text-zinc-400">
                <div className="flex items-center gap-2 text-zinc-700 font-bold uppercase tracking-wider font-mono">
                  <FontAwesomeIcon icon={faBuildingShield} className="text-amber-600" />
                  <span>STANDAR PROTOKOL</span>
                </div>
                <p className="leading-relaxed">
                  Pembaruan dokumen ini dapat dilakukan secara berkala oleh administrator sistem tanpa pemberitahuan sebelumnya demi menjaga integritas performa platform.
                </p>
              </div>

            </div>

            {/* SISI KANAN (8 Kolom): Wadah Utama Konten Dokumen Legal */}
            <div className="lg:col-span-8 bg-white border border-zinc-200 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6 relative group hover:border-amber-500/20 transition-all duration-300">
              
              {/* Header Lembar Hukum */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 pb-6 w-full">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/40">
                    MASTER TERMS & CONDITIONS
                  </span>
                  <h2 className="text-lg font-black text-zinc-900 tracking-tight pt-1">
                    Lembar Kebijakan Penggunaan Ekosistem
                  </h2>
                </div>
                <div className="text-left sm:text-right font-mono text-[10px] text-zinc-400 font-bold bg-zinc-50 px-3 py-1.5 rounded-xl border border-zinc-200/60 inline-block self-start sm:self-center">
                  STATUS: LIVE SYSTEM v2.0
                </div>
              </div>

              {/* Isi Konten Dinamis Firebase */}
              <div className="text-xs text-zinc-600 dark:text-zinc-600 leading-relaxed font-medium whitespace-pre-wrap font-sans">
                {content}
              </div>

              {/* Penanda Keamanan di bawah dokumen */}
              <div className="pt-6 border-t border-zinc-100 flex items-center justify-between text-[11px] font-semibold text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faUserShield} className="text-amber-600/60" />
                  Privasi & Keamanan Pengguna Terjamin
                </span>
                <span className="font-mono text-[10px]">WS DIGITAL ARCHITECTURE</span>
              </div>

            </div>

          </section>
          
        </main>
      </div>

      <Footer />
    </div>
  );
}