// src/app/services/application-development/page.tsx
"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Integrasi FontAwesome Icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faCircleNotch, 
  faCheck, 
  faTag, 
  faClock,
  faSearch,
  faArrowRight
} from "@fortawesome/free-solid-svg-icons";

interface PackageData {
  id: string;
  name: string;
  features: string;
  assignedPromoId: string;
  isActive: boolean;
}

interface PromoData {
  id: string;
  promoCode: string;
  description: string;
  validUntil: string;
}

export default function GuestApplicationDevelopmentPage() {
  const [packages, setPackages] = useState<PackageData[]>([]);
  const [promos, setPromos] = useState<PromoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRemains, setTimeRemains] = useState<{ [key: string]: string }>({});
  
  // State Manajemen Pencarian Paket Application Development
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Mengambil paket Application Dev dari koleksi 'custom_packages' diurutkan secara alfabetis
        const snapPkgs = await getDocs(query(collection(db, "custom_packages"), orderBy("name", "asc")));
        const pkgList: PackageData[] = [];
        snapPkgs.forEach((d) => {
          const data = d.data();
          if (data.isActive !== false) {
            pkgList.push({
              id: d.id,
              name: data.name || "Paket Aplikasi Kustom",
              features: data.features || "",
              assignedPromoId: data.assignedPromoId || "",
              isActive: true,
            });
          }
        });
        setPackages(pkgList);

        // 2. Mengambil data kode promo global dari koleksi 'promos'
        const snapPromos = await getDocs(collection(db, "promos"));
        const promoList: PromoData[] = [];
        snapPromos.forEach((d) => {
          const data = d.data();
          promoList.push({
            id: d.id,
            promoCode: data.promoCode || "PROMOAPP",
            description: data.description || "Potongan penawaran harga pengerjaan sistem aplikasi.",
            validUntil: data.validUntil || "",
          });
        });
        setPromos(promoList);
      } catch (err) {
        console.error("Gagal sinkronisasi katalog Application Development:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 3. Modul Penghitung Waktu Mundur Real-time per Detik
  useEffect(() => {
    if (promos.length === 0) return;

    const timer = setInterval(() => {
      const updatedTimes: { [key: string]: string } = {};
      promos.forEach((p) => {
        if (!p.validUntil) {
          updatedTimes[p.id] = "Expired";
          return;
        }

        const diff = new Date(p.validUntil).getTime() - new Date().getTime();
        if (diff <= 0) {
          updatedTimes[p.id] = "Expired";
        } else {
          const days = Math.floor(diff / (1000 * 60 * 60 * 24));
          const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
          const mins = Math.floor((diff / (1000 * 60)) % 60);
          const secs = Math.floor((diff / 1000) % 60);

          updatedTimes[p.id] = `${days}h ${hours}j ${mins}m ${secs}s`;
        }
      });
      setTimeRemains(updatedTimes);
    }, 1000);

    return () => clearInterval(timer);
  }, [promos]);

  // Logika Filter Pencarian Paket Berdasarkan Nama atau Spesifikasi Fitur
  const filteredPackages = packages.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.features.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fafafa] text-xs font-semibold text-zinc-400">
        <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-xl text-amber-600 mb-3" />
        <span className="tracking-widest uppercase font-mono">Compiling Application Core...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-zinc-900 flex flex-col justify-between overflow-x-hidden antialiased">
      
      {/* Tambahan Global CSS Injector untuk Efek Berkilau Mewah (Shimmer Effect) */}
      <style jsx global>{`
        .shimmer-btn {
          position: relative;
          overflow: hidden;
        }
        .shimmer-btn::after {
          content: '';
          position: absolute;
          top: -50%;
          left: -60%;
          width: 30%;
          height: 200%;
          background: linear-gradient(
            to right,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.25) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          transform: rotate(25deg);
          transition: none;
        }
        .shimmer-btn:hover::after {
          left: 140%;
          transition: all 0.8s ease-in-out;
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
        
        {/* Core Content Framework */}
        <main className="flex-1 pt-36 md:pt-44 pb-28 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full z-10 space-y-12">
          
          {/* HEADER SEKTOR */}
          <header className="text-center space-y-4 max-w-2xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-zinc-900 leading-[1.15]">
              Application Development
            </h1>
            <p className="text-zinc-500 text-xs sm:text-sm font-medium leading-relaxed max-w-lg mx-auto">
              Rancang bangun aplikasi kustom, sistem internal kompleks (ERP), dashboard analitik terpadu, atau platform SaaS modular terintegrasi.
            </p>
          </header>

          {/* MINIMALIST SEARCH BAR HUB */}
          <div className="max-w-md mx-auto w-full pt-2">
            <div className="relative bg-white border border-zinc-200 rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.02)] focus-within:border-zinc-400 focus-within:shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-all duration-300">
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari sistem otomasi, integrasi database, atau fitur arsitektur..."
                className="w-full pl-10 pr-4 py-3 bg-transparent text-xs text-zinc-900 placeholder-zinc-400 font-medium focus:outline-none"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-zinc-400">
                <FontAwesomeIcon icon={faSearch} className="text-xs" />
              </div>
            </div>
          </div>

          {/* GRID STRUKTUR KARTU PAKET PREMIUM */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full pt-4">
            {filteredPackages.length === 0 ? (
              <div className="col-span-1 md:col-span-3 text-center py-16 bg-white border border-zinc-200 rounded-2xl shadow-xs">
                <p className="text-zinc-400 text-xs italic">
                  Tidak ditemukan spesifikasi paket sistem aplikasi yang sesuai dengan kriteria pencarian Anda.
                </p>
              </div>
            ) : (
              filteredPackages.map((p) => {
                const activePromo = promos.find((pr) => pr.id === p.assignedPromoId);
                const countdown = activePromo ? timeRemains[activePromo.id] : null;

                // Kondisi proteksi ketat waktu promo aktif
                const shouldShowPromo = activePromo && countdown && countdown !== "Expired";

                return (
                  <article 
                    key={p.id} 
                    className="bg-white border border-zinc-200/80 p-7 sm:p-8 rounded-2xl flex flex-col justify-between transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:border-zinc-300 hover:shadow-[0_12px_30px_rgba(0,0,0,0.04)] group"
                  >
                    <div className="space-y-6">
                      <div className="space-y-1.5">
                        <h2 className="text-lg font-bold tracking-tight text-zinc-950 group-hover:text-amber-600 transition-colors duration-300">
                          {p.name}
                        </h2>
                        <div className="w-6 h-[1.5px] bg-zinc-200 group-hover:w-12 group-hover:bg-amber-500 transition-all duration-300 rounded-full" />
                      </div>
                      
                      {/* TAMPILAN BANNER PROMO PREMIUM */}
                      {shouldShowPromo && (
                        <div className="bg-[#fafafa] border border-zinc-200 p-4 rounded-xl space-y-2 relative overflow-hidden">
                          {/* Top Accent line inside promo banner */}
                          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-amber-500 to-yellow-500" />
                          
                          <div className="flex items-center justify-between text-[10px] font-bold tracking-wider">
                            <span className="font-mono text-amber-700 bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/10 inline-flex items-center gap-1">
                              <FontAwesomeIcon icon={faTag} className="text-[9px]" />
                              {activePromo.promoCode}
                            </span>
                            <span className="text-zinc-500 font-mono inline-flex items-center gap-1 bg-white border border-zinc-200 px-1.5 py-0.5 rounded shadow-2xs">
                              <FontAwesomeIcon icon={faClock} className="text-[8px] text-amber-600" />
                              {countdown}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-400 font-medium leading-relaxed">
                            {activePromo.description}
                          </p>
                        </div>
                      )}

                      {/* DAFTAR FITUR LAYANAN */}
                      <ul className="text-xs space-y-3.5 text-zinc-500 font-medium whitespace-pre-line leading-relaxed border-t pt-5 border-zinc-100">
                        {p.features.split("\n").map((feature, fIdx) => (
                          <li key={fIdx} className="flex items-start">
                            <span className="text-amber-600 mr-3 mt-0.5 flex-shrink-0 text-[9px] w-4 h-4 rounded-full bg-amber-50 flex items-center justify-center border border-amber-500/10 shadow-3xs">
                              <FontAwesomeIcon icon={faCheck} />
                            </span>
                            <span className="pt-0.5">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* ACTION BUTTON WITH SHIMMER LUXURY EFFECT */}
                    <div className="pt-8">
                      <a 
                        href="/contact-us"
                        className="shimmer-btn w-full text-center py-3 px-4 bg-zinc-950 hover:bg-amber-600 text-white font-bold text-[10px] uppercase tracking-widest rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-xs hover:shadow-amber-600/10"
                      >
                        <span>Pilih Layanan</span> 
                        <FontAwesomeIcon icon={faArrowRight} className="text-[8px] opacity-70 group-hover:translate-x-1 transition-transform duration-300" />
                      </a>
                    </div>
                  </article>
                );
              })
            )}
          </section>
        </main>
      </div>

      <Footer />
    </div>
  );
}