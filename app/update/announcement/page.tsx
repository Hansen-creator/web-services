// src/app/announcement/page.tsx
"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, getDocs, orderBy, doc, getDoc } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Integrasi FontAwesome Icons Profesional Premium
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faLock, 
  faCircleNotch, 
  faCalendarDays, 
  faBullhorn 
} from "@fortawesome/free-solid-svg-icons";

interface AnnounItem {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  dateStr: string;
}

export default function AnnouncementGuestPage() {
  const [announcements, setAnnouncements] = useState<AnnounItem[]>([]);
  const [isPageLocked, setIsPageLocked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActiveAnnoun = async () => {
      try {
        // 1. Periksa status kunci halaman dari Gatekeeper Settings
        const lockSnap = await getDoc(doc(db, "settings", "navigation"));
        if (lockSnap.exists() && lockSnap.data().announcement === true) {
          setIsPageLocked(true);
          setLoading(false);
          return;
        }

        // 2. Ambil repositori pengumuman resmi dari Firestore
        const q = query(
          collection(db, "announcements"), 
          orderBy("createdAt", "desc")
        );
        
        const querySnapshot = await getDocs(q);
        const items: AnnounItem[] = [];
        
        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          
          if (data.isActive === true) {
            items.push({
              id: docSnap.id,
              title: data.title || "Pengumuman Resmi",
              content: data.content || "",
              imageUrl: data.imageUrl || "", 
              dateStr: data.createdAt?.toDate()?.toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric"
              }) || "-"
            });
          }
        });
        
        setAnnouncements(items);
      } catch (error) {
        console.error("Gagal memproses penarikan data papan informasi:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveAnnoun();
  }, []);

  // INTERCEPTOR: Keadaan Halaman Terkunci Global
  if (!loading && isPageLocked) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col justify-between text-zinc-900">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-4 pt-32">
          <div className="max-w-md w-full text-center space-y-4 p-8 bg-white border border-zinc-200 rounded-2xl shadow-[0_4px_25px_rgba(0,0,0,0.02)]">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto text-xs border border-amber-500/10">
              <FontAwesomeIcon icon={faLock} />
            </div>
            <h2 className="text-lg font-bold tracking-tight text-zinc-900">Papan Informasi Ditutup</h2>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Maaf, rilis papan pengumuman resmi saat ini sedang dinonaktifkan sementara oleh administrator untuk pemeliharaan sistem data berkala.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const isSliderActive = announcements.length >= 3;

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-zinc-900 flex flex-col justify-between overflow-x-hidden antialiased">
      <div className="w-full flex flex-col relative">
        
        {/* Luxury Background Overlay Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] bg-[size:5rem_5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_60%,transparent_100%)] opacity-[0.25] pointer-events-none z-0" />
        
        {/* Ambient Premium Gold Mesh Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none overflow-hidden opacity-30 z-0">
          <div className="absolute -top-40 left-1/3 w-[650px] h-[650px] rounded-full bg-amber-200/30 blur-[140px] animate-pulse duration-[10000ms]" />
          <div className="absolute -top-20 right-1/3 w-[450px] h-[450px] rounded-full bg-yellow-100/20 blur-[110px]" />
        </div>

        <Navbar />
        
        {/* Main Content Area */}
        <main className="flex-1 pt-36 md:pt-44 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pb-28 w-full z-10 space-y-12">
          
          {/* SEKTOR HEADER */}
          <header className="text-center space-y-4 max-w-2xl mx-auto">
            <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest text-amber-800 bg-amber-50 border border-amber-500/20 px-4 py-1.5 rounded-full shadow-3xs">
              <FontAwesomeIcon icon={faBullhorn} className="mr-1.5 text-amber-600 text-[9px]" />
              Official Bulletin
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-zinc-900 leading-[1.15]">
              Pengumuman Resmi
            </h1>
            <p className="text-zinc-500 text-xs sm:text-sm font-medium leading-relaxed max-w-lg mx-auto">
              Ikuti rilis berita regulasi internal, pembaruan operasional sistem, serta pengumuman penting kemitraan korporat kami.
            </p>
          </header>

          {/* RENDERING FEED INFORMASI */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 space-y-3">
              <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-xl text-amber-600" />
              <p className="text-zinc-400 text-[10px] font-mono tracking-widest uppercase animate-pulse">Sinkronisasi repositori informasi...</p>
            </div>
          ) : announcements.length === 0 ? (
            <div className="text-center py-16 bg-white border border-zinc-200 rounded-2xl shadow-xs max-w-md mx-auto p-8">
              <p className="text-zinc-400 text-xs italic">Saat ini belum ada maklumat resmi terbaru yang dipublikasikan.</p>
            </div>
          ) : (
            /* CONTAINER ADAPTIF: Slider horizontal di desktop jika >= 3, otomatis flex wrap/grid rapi di device kecil atau data sedikit */
            <div 
              className={`w-full flex gap-6 pb-6 scrollbar-none ${
                isSliderActive 
                  ? "md:overflow-x-auto md:snap-x md:snap-mandatory md:scroll-smooth flex-col md:flex-row items-center md:items-stretch" 
                  : "flex-col sm:flex-row sm:flex-wrap justify-center items-center sm:items-stretch"
              }`}
            >
              {/* CSS Injeksi Global untuk menyembunyikan scrollbar Webkit */}
              <style jsx global>{`
                div::-webkit-scrollbar {
                  display: none;
                }
              `}</style>

              {announcements.map((item) => (
                <article 
                  key={item.id} 
                  className={`bg-white border border-zinc-200/80 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-[0_4px_20_rgba(0,0,0,0.01)] hover:border-zinc-300 hover:shadow-[0_12px_30_rgba(0,0,0,0.04)] group w-full ${
                    isSliderActive 
                      ? "max-w-[350px] md:w-[320px] lg:w-[340px] md:shrink-0 md:snap-start" 
                      : "max-w-[350px]"
                  }`}
                >
                  <div>
                    {/* BINGKAI MEDIA IMAGE */}
                    <div className="w-full h-48 bg-zinc-50 relative overflow-hidden border-b border-zinc-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={item.imageUrl && item.imageUrl.trim() !== "" ? item.imageUrl : "https://placehold.co/400x300?text=Announcement"} 
                        alt={item.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/400x300?text=Announcement'; }}
                      />
                    </div>

                    {/* BLOK DETAIL KONTEN */}
                    <div className="p-6 space-y-3">
                      <div className="space-y-1.5">
                        <h2 className="text-base font-bold tracking-tight text-zinc-950 group-hover:text-amber-600 transition-colors duration-300 line-clamp-2 leading-snug">
                          {item.title}
                        </h2>
                        <div className="w-4 h-[1.5px] bg-zinc-200 group-hover:w-10 group-hover:bg-amber-500 transition-all duration-300 rounded-full" />
                      </div>
                      <p className="text-zinc-500 text-xs leading-relaxed font-medium line-clamp-5 pt-1">
                        {item.content}
                      </p>
                    </div>
                  </div>

                  {/* METADATA INFORMASI TANGGAL */}
                  <div className="px-6 pb-6 mt-auto pt-2">
                    <div className="pt-4 border-t border-zinc-100 flex justify-between items-center text-[9px] font-mono tracking-wider font-bold">
                      <span className="text-zinc-400 uppercase inline-flex items-center gap-1.5 bg-[#fafafa] border border-zinc-200 px-2 py-0.5 rounded-md shadow-3xs">
                        <FontAwesomeIcon icon={faCalendarDays} className="text-[8px] text-amber-600" />
                        Rilis: {item.dateStr}
                      </span>
                    </div>
                  </div>

                </article>
              ))}
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}