// src/app/clients/page.tsx
"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, orderBy, doc, getDoc } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Integrasi FontAwesome Icons Profesional Premium
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLock, faCircleNotch, faAward } from "@fortawesome/free-solid-svg-icons";

interface ClientItem {
  id: string;
  name: string;
  logoUrl: string;
}

export default function ClientsGuestPage() {
  const [clients, setClients] = useState<ClientItem[]>([]);
  const [isPageLocked, setIsPageLocked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActiveClients = async () => {
      try {
        // 1. Periksa status kunci halaman Clients dari Gatekeeper Settings
        const lockSnap = await getDoc(doc(db, "settings", "navigation"));
        if (lockSnap.exists() && lockSnap.data().clients === true) {
          setIsPageLocked(true);
          setLoading(false);
          return;
        }

        // 2. Ambil seluruh data klien yang berstatus aktif (isActive == true)
        const q = query(
          collection(db, "clients"), 
          where("isActive", "==", true),
          orderBy("name", "asc")
        );
        
        const querySnapshot = await getDocs(q);
        const items: ClientItem[] = [];
        
        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          items.push({
            id: docSnap.id,
            name: data.name || "Mitra Kerja Sama",
            logoUrl: data.logoUrl || "",
          });
        });
        
        setClients(items);
      } catch (error) {
        console.error("Gagal mengambil data portofolio klien:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveClients();
  }, []);

  // INTERCEPTOR: Jika gerbang halaman dikunci oleh admin
  if (!loading && isPageLocked) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col justify-between text-zinc-900">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-4 pt-32">
          <div className="max-w-md w-full text-center space-y-4 p-8 bg-white border border-zinc-200 rounded-2xl shadow-[0_4px_25px_rgba(0,0,0,0.02)]">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto text-xs border border-amber-500/10">
              <FontAwesomeIcon icon={faLock} />
            </div>
            <h2 className="text-lg font-bold tracking-tight text-zinc-900">Portofolio Ditutup</h2>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Maaf, halaman daftar portofolio mitra bisnis dan klien kami saat ini sedang dinonaktifkan sementara oleh administrator untuk pemeriksaan internal korporat berkala.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-zinc-900 flex flex-col justify-between overflow-x-hidden antialiased">
      
      {/* CSS untuk Efek Sunshine Glow & Shimmer Sweep Sekaligus Saat Hover */}
      <style jsx global>{`
        @keyframes shimmerSweep {
          0% { transform: translateX(-150%) rotate(25deg); }
          100% { transform: translateX(150%) rotate(25deg); }
        }

        /* 1. Efek Dasar Pseudo Sunshine (Matahari Terbit dari Pojok Kiri Atas) */
        .premium-client-card::before {
          content: '';
          position: absolute;
          top: -20%;
          left: -20%;
          width: 140%;
          height: 140%;
          background: radial-gradient(
            circle at 0% 0%, 
            rgba(245, 158, 11, 0.12) 0%, 
            rgba(251, 191, 36, 0.04) 35%, 
            rgba(255, 255, 255, 0) 70%
          );
          opacity: 0;
          transition: opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1);
          pointer-events: none;
          z-index: 5;
        }

        /* 2. Efek Dasar Pseudo Berkilau (Shimmer Strip) */
        .premium-client-card::after {
          content: '';
          position: absolute;
          top: -50%;
          left: -60%;
          width: 30%;
          height: 200%;
          background: linear-gradient(
            to right,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.35) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          transform: rotate(25deg);
          transition: none;
          pointer-events: none;
          z-index: 10;
        }

        /* 3. Eksekusi Trigger Ketika Kartu Di-hover oleh Kursor */
        .premium-client-card:hover::before {
          opacity: 1; /* Sorot cahaya matahari memancar halus */
        }
        
        .premium-client-card:hover::after {
          animation: shimmerSweep 0.9s cubic-bezier(0.25, 1, 0.5, 1) forwards; /* Berkas kilauan menyapu */
        }
      `}</style>

      <div className="w-full flex flex-col relative">
        
        {/* Luxury Background Overlay Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] bg-[size:5rem_5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_60%,transparent_100%)] opacity-[0.25] pointer-events-none z-0" />
        
        {/* Ambient Premium Gold Mesh Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none overflow-hidden opacity-30 z-0">
          <div className="absolute -top-40 left-1/3 w-[650px] h-[650px] rounded-full bg-amber-200/30 blur-[140px] animate-pulse duration-[10000ms]" />
          <div className="absolute -top-20 right-1/3 w-[450px] h-[450px] rounded-full bg-yellow-100/20 blur-[110px]" />
        </div>

        <Navbar />
        
        {/* Main Content Framework */}
        <main className="flex-1 pt-36 md:pt-44 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pb-28 w-full z-10 space-y-12">
          
          {/* SEKTOR HEADER HIGHLIGHT */}
          <header className="text-center space-y-4 max-w-2xl mx-auto">
            <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest text-amber-800 bg-amber-50 border border-amber-500/20 px-4 py-1.5 rounded-full shadow-3xs font-mono">
              <FontAwesomeIcon icon={faAward} className="mr-1.5 text-amber-600 text-[10px]" />
              Trusted Ecosystem
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-zinc-900 leading-[1.15]">
              Mitra Kerja Sama & Klien
            </h1>
            <p className="text-zinc-500 text-xs sm:text-sm font-medium leading-relaxed max-w-lg mx-auto">
              Apresiasi mendalam bagi jaringan korporasi, entitas bisnis, dan pelaku industri yang telah mempercayakan arsitektur sistem digitalnya bersama kami.
            </p>
          </header>

          {/* SINKRONISASI KONTEN LOGO GRID */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 space-y-3">
              <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-xl text-amber-600" />
              <p className="text-zinc-400 text-[10px] font-mono tracking-widest uppercase animate-pulse">Sinkronisasi ekosistem mitra...</p>
            </div>
          ) : clients.length === 0 ? (
            <div className="text-center py-16 bg-white border border-zinc-200 rounded-2xl shadow-xs max-w-md mx-auto p-8">
              <p className="text-zinc-400 text-xs italic">Saat ini belum ada data portofolio mitra klien aktif yang dirilis ke publik.</p>
            </div>
          ) : (
            /* GRID LAYOUT UTAMA: Diam di tempat dengan pancaran efek Sunshine diagonal */
            <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full pt-4">
              {clients.map((client) => (
                <div 
                  key={client.id} 
                  className="premium-client-card bg-white border border-zinc-200/80 rounded-2xl p-6 flex flex-col items-center justify-between transition-all duration-300 shadow-[0_4px_20_rgba(0,0,0,0.01)] hover:border-amber-500/30 hover:shadow-[0_12px_30_rgba(217,119,6,0.04)] group relative overflow-hidden cursor-default"
                >
                  {/* Efek Garis Aksen Emas memanjang dari tengah ke tepi saat kartu di-hover */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 group-hover:w-full h-[2px] bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-400 transition-all duration-500 z-20" />
                  
                  {/* Container Frame Logo */}
                  <div className="w-full aspect-[16/10] bg-[#fafafa] border border-zinc-100 rounded-xl p-6 flex items-center justify-center transition-all duration-300 group-hover:bg-white group-hover:border-zinc-200/60 shadow-inner group-hover:shadow-sm relative z-10">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={client.logoUrl && client.logoUrl.trim() !== "" ? client.logoUrl : "https://placehold.co/150x100?text=No+Logo"} 
                      alt={`${client.name} logo`} 
                      className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.04] filter contrast-[1.01]"
                      onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/150x100?text=No+Logo'; }}
                    />
                  </div>

                  {/* Garis Pembatas Aksen Dinamis */}
                  <div className="w-4 h-[1.5px] bg-zinc-200 my-4 group-hover:w-16 group-hover:bg-amber-500 transition-all duration-300 rounded-full relative z-10" />

                  {/* Label Identitas Ter-highlight Monospace Minimalis */}
                  <h3 className="text-[10px] font-bold text-zinc-400 group-hover:text-zinc-900 text-center tracking-widest uppercase transition-colors duration-300 font-mono px-1 whitespace-normal break-words leading-relaxed w-full min-h-[2.2rem] flex items-center justify-center relative z-10">
                    {client.name}
                  </h3>

                </div>
              ))}
            </section>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}