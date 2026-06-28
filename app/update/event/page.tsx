// src/app/events/page.tsx
"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, orderBy, doc, getDoc } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Integrasi FontAwesome Icons Profesional Premium
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faLock, 
  faCircleNotch, 
  faCalendarDays, 
  faLocationDot, 
  faClock 
} from "@fortawesome/free-solid-svg-icons";

interface EventItem {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  dayStr: string;
  monthYearStr: string;
  timeStr: string;
}

export default function UpcomingEventsGuestPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isPageLocked, setIsPageLocked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActiveEvents = async () => {
      try {
        // 1. Periksa status kunci halaman Event dari Gatekeeper Settings
        const lockSnap = await getDoc(doc(db, "settings", "navigation"));
        if (lockSnap.exists() && lockSnap.data().event === true) {
          setIsPageLocked(true);
          setLoading(false);
          return;
        }

        // 2. Ambil seluruh agenda event berstatus aktif (isActive == true)
        const q = query(
          collection(db, "events"), 
          where("isActive", "==", true),
          orderBy("date", "asc")
        );
        
        const querySnapshot = await getDocs(q);
        const items: EventItem[] = [];
        
        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          const rawDateStr = data.date || ""; 
          
          let dayStr = "00";
          let monthYearStr = "Januari";
          let timeStr = "Selesai";

          if (rawDateStr.includes("T")) {
            const [datePart, timePart] = rawDateStr.split("T");
            const parsedDate = new Date(datePart);
            
            if (!isNaN(parsedDate.getTime())) {
              dayStr = parsedDate.getDate().toString().padStart(2, "0");
              monthYearStr = parsedDate.toLocaleDateString("id-ID", { month: "short", year: "numeric" });
            }
            if (timePart) {
              timeStr = `${timePart} WIB`;
            }
          } else if (rawDateStr) {
            const parsedDate = new Date(rawDateStr);
            if (!isNaN(parsedDate.getTime())) {
              dayStr = parsedDate.getDate().toString().padStart(2, "0");
              monthYearStr = parsedDate.toLocaleDateString("id-ID", { month: "short", year: "numeric" });
            }
          }

          items.push({
            id: docSnap.id,
            title: data.title || "Agenda Kegiatan Baru",
            date: rawDateStr,
            location: data.location || "Online Platform",
            description: data.description || "",
            dayStr,
            monthYearStr,
            timeStr,
          });
        });
        
        setEvents(items);
      } catch (error) {
        console.error("Gagal membuat agenda event publik:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveEvents();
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
            <h2 className="text-lg font-bold tracking-tight text-zinc-900">Jadwal Agenda Ditutup</h2>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Maaf, halaman jadwal rentetan agenda dan webinar saat ini sedang ditutup sementara oleh administrator untuk sinkronisasi kurikulum kegiatan baru.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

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
        <main className="flex-1 pt-36 md:pt-44 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto pb-28 w-full z-10 space-y-12">
          
          {/* SEKTOR HEADER */}
          <header className="text-center space-y-4 max-w-2xl mx-auto">
            <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest text-amber-800 bg-amber-50 border border-amber-500/20 px-4 py-1.5 rounded-full shadow-3xs">
              <FontAwesomeIcon icon={faCalendarDays} className="mr-1.5 text-amber-600 text-[9px]" />
              Event Calendar
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-zinc-900 leading-[1.15]">
              Agenda & Acara Terdekat
            </h1>
            <p className="text-zinc-500 text-xs sm:text-sm font-medium leading-relaxed max-w-lg mx-auto">
              Ikuti rangkaian kolaborasi simposium, konferensi rilis sistem produk, rintisan taktis, serta webinar edukatif interaktif bersama kami.
            </p>
          </header>

          {/* RENDERING AGENDA ACARA */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 space-y-3">
              <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-xl text-amber-600" />
              <p className="text-zinc-400 text-[10px] font-mono tracking-widest uppercase animate-pulse">Sinkronisasi lintasan jadwal...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-16 bg-white border border-zinc-200 rounded-2xl shadow-xs max-w-md mx-auto p-8">
              <p className="text-zinc-400 text-xs italic">Saat ini tidak ada agenda kegiatan terdekat yang dijadwalkan secara publik.</p>
            </div>
          ) : (
            <div className="space-y-6 w-full pt-4">
              {events.map((item) => (
                <article 
                  key={item.id} 
                  className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden flex flex-col md:flex-row transition-all duration-300 shadow-[0_4px_20_rgba(0,0,0,0.01)] hover:border-zinc-300 hover:shadow-[0_12px_30_rgba(0,0,0,0.04)] group relative"
                >
                  {/* Indikator Kalender Samping Kiri (Mewah, Bersih, Presisi) */}
                  <div className="bg-gradient-to-b from-[#fafafa] to-white p-6 sm:p-8 md:w-48 flex flex-col justify-center items-center text-center shrink-0 border-b md:border-b-0 md:border-r border-zinc-100 relative">
                    {/* Top Gradient Accent strip line */}
                    <div className="absolute top-0 left-0 right-0 md:bottom-0 md:right-auto md:w-[2px] h-[2px] md:h-auto bg-gradient-to-r md:bg-gradient-to-b from-amber-500 to-yellow-500" />
                    
                    <span className="text-[9px] font-bold tracking-widest text-amber-700 bg-amber-500/5 px-3 py-0.5 rounded-full border border-amber-500/10 uppercase font-mono">
                      Schedule
                    </span>
                    <span className="text-4xl sm:text-5xl font-black mt-3 tracking-tight text-zinc-950 font-mono">
                      {item.dayStr}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-400 mt-1 uppercase tracking-widest font-mono">
                      {item.monthYearStr}
                    </span>
                    
                    <div className="text-[9px] font-bold text-zinc-500 font-mono mt-4 bg-[#fafafa] border border-zinc-200 px-2.5 py-1 rounded shadow-3xs inline-flex items-center gap-1.5 whitespace-nowrap">
                      <FontAwesomeIcon icon={faClock} className="text-amber-600 text-[8px]" />
                      {item.timeStr}
                    </div>
                  </div>

                  {/* Rincian Konten Informasi Utama Sisi Kanan */}
                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-center space-y-3.5">
                    <div className="space-y-1.5">
                      <h2 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-950 group-hover:text-amber-600 transition-colors duration-300 leading-snug">
                        {item.title}
                      </h2>
                      <div className="w-4 h-[1.5px] bg-zinc-200 group-hover:w-10 group-hover:bg-amber-500 transition-all duration-300 rounded-full" />
                    </div>
                    
                    <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed font-medium whitespace-pre-line">
                      {item.description}
                    </p>

                    <div className="pt-2">
                      <span className="inline-flex items-center text-[10px] font-bold text-amber-800 bg-amber-500/5 border border-amber-500/10 px-2.5 py-1 rounded-lg shadow-3xs font-mono tracking-wide uppercase">
                        <FontAwesomeIcon icon={faLocationDot} className="text-amber-600 mr-2 text-[10px]" /> 
                        {item.location}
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