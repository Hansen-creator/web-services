// src/app/blog/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, orderBy, doc, getDoc } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Integrasi FontAwesome Icons Premium
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faLock, 
  faCircleNotch, 
  faCalendarDays, 
  faMagnifyingGlass,
  faArrowRight,
  faSort
} from "@fortawesome/free-solid-svg-icons";

interface BlogItem {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  dateStr: string;
  timestamp: number;
}

export default function BlogGuestPage() {
  const [blogs, setBlogs] = useState<BlogItem[]>([]);
  const [isPageLocked, setIsPageLocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // State Manajemen Filter Urutan (desc = Terbaru, asc = Terlama)
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  
  const router = useRouter();

  useEffect(() => {
    const fetchActiveBlogs = async () => {
      try {
        // 1. Periksa status kunci halaman Blog dari Gatekeeper Settings
        const lockSnap = await getDoc(doc(db, "settings", "navigation"));
        if (lockSnap.exists() && lockSnap.data().blog === true) {
          setIsPageLocked(true);
          setLoading(false);
          return;
        }

        // 2. Ambil seluruh artikel blog berstatus aktif
        const q = query(
          collection(db, "blogs"), 
          where("isActive", "==", true),
          orderBy("createdAt", "desc")
        );
        
        const querySnapshot = await getDocs(q);
        const items: BlogItem[] = [];
        
        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          
          let formattedDate = "-";
          let timeNum = 0;
          
          if (data.createdAt) {
            const dateObj = typeof data.createdAt.toDate === "function"
              ? data.createdAt.toDate()
              : new Date(data.createdAt);
            
            timeNum = dateObj.getTime();
            formattedDate = dateObj.toLocaleDateString("id-ID", { 
              day: "numeric", 
              month: "long", 
              year: "numeric" 
            });
          }

          items.push({
            id: docSnap.id,
            title: data.title || "Artikel Tanpa Judul",
            content: data.content || "",
            imageUrl: data.imageUrl || "",
            dateStr: formattedDate,
            timestamp: timeNum,
          });
        });
        
        setBlogs(items);
      } catch (error) {
        console.error("Gagal mengambil data katalog blog publik:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActiveBlogs();
  }, []);

  // Logika Filter Pencarian Judul & Pengurutan Waktu (Terbaru / Terlama)
  const filteredAndSortedBlogs = blogs
    .filter((blog) =>
      blog.title.toLowerCase().includes(searchQuery.toLowerCase().trim())
    )
    .sort((a, b) => {
      if (sortOrder === "desc") {
        return b.timestamp - a.timestamp; // Terbaru
      } else {
        return a.timestamp - b.timestamp; // Terlama
      }
    });

  if (!loading && isPageLocked) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col justify-between text-zinc-900">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-4 pt-32">
          <div className="max-w-md w-full text-center space-y-4 p-8 bg-white border border-zinc-200 rounded-2xl shadow-[0_4px_25px_rgba(0,0,0,0.02)]">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto text-xs border border-amber-500/10">
              <FontAwesomeIcon icon={faLock} />
            </div>
            <h2 className="text-lg font-bold tracking-tight text-zinc-900">Pusat Artikel Dinonaktifkan</h2>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Maaf, ruang edukasi dan artikel blog publik saat ini sedang ditutup sementara oleh pihak administrator untuk pembaharuan basis data arsitektur informasi.
            </p>
          </div>
        </main>
        <Footer />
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
        
        {/* Main Content Area */}
        <main className="flex-1 pt-36 md:pt-44 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pb-28 w-full z-10 space-y-10">
          
          {/* SEKTOR HEADER */}
          <header className="text-center space-y-4 max-w-2xl mx-auto">
            <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest text-amber-800 bg-amber-50 border border-amber-500/20 px-4 py-1.5 rounded-full shadow-3xs">
              Knowledge Hub
            </span>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-zinc-900 leading-[1.15]">
              Wawasan Teknis & Artikel Blog
            </h1>
            <p className="text-zinc-500 text-xs sm:text-sm font-medium leading-relaxed max-w-lg mx-auto">
              Eksplorasi kumpulan dokumentasi sistem, rekayasa platform, strategi transformasi digital, serta tren teknologi modular masa kini.
            </p>
          </header>

          {/* KONTROL BAR: PENCARIAN & FILTER URUTAN */}
          <div className="max-w-3xl mx-auto w-full pt-2 flex flex-col sm:flex-row gap-4 items-center justify-between">
            {/* Input Pencarian */}
            <div className="relative bg-white border border-zinc-200 rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.02)] focus-within:border-zinc-400 focus-within:shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-all duration-300 w-full sm:flex-1">
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari artikel berdasarkan kata kunci judul..." 
                className="w-full pl-10 pr-4 py-3.5 bg-transparent text-xs text-zinc-900 placeholder-zinc-400 font-medium focus:outline-none"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-zinc-400">
                <FontAwesomeIcon icon={faMagnifyingGlass} className="text-xs" />
              </div>
            </div>

            {/* Dropdown / Selektor Filter Urutan Premium */}
            <div className="relative bg-white border border-zinc-200 rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:border-zinc-300 transition-all duration-300 w-full sm:w-auto shrink-0 flex items-center px-3 gap-2">
              <FontAwesomeIcon icon={faSort} className="text-[10px] text-amber-600 pl-1" />
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as "desc" | "asc")}
                className="bg-transparent text-xs text-zinc-700 font-bold py-3.5 pr-6 pl-1 focus:outline-none cursor-pointer appearance-none uppercase tracking-wider font-sans"
              >
                <option value="desc">Terbaru</option>
                <option value="asc">Terlama</option>
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-zinc-400 text-[9px]">
                ▼
              </div>
            </div>
          </div>

          {/* RENDERING GRID ARTIKEL */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-28 space-y-3">
              <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-xl text-amber-600" />
              <p className="text-zinc-400 text-[10px] font-mono tracking-widest uppercase animate-pulse">Sinkronisasi repositori artikel...</p>
            </div>
          ) : filteredAndSortedBlogs.length === 0 ? (
            <div className="text-center py-16 bg-white border border-zinc-200 rounded-2xl shadow-xs max-w-md mx-auto p-8">
              <p className="text-zinc-400 text-xs italic">Tidak ada publikasi artikel blog yang cocok dengan kata kunci kriteria Anda.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full pt-4">
              {filteredAndSortedBlogs.map((blog) => (
                <article 
                  key={blog.id} 
                  className="bg-white border border-zinc-200/80 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:border-zinc-300 hover:shadow-[0_12px_30px_rgba(0,0,0,0.04)] group"
                >
                  <div>
                    {/* Frame Gambar Sampul */}
                    <div className="w-full h-48 bg-zinc-50 relative overflow-hidden border-b border-zinc-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={blog.imageUrl && blog.imageUrl.trim() !== "" ? blog.imageUrl : "https://placehold.co/400x250?text=No+Cover"} 
                        alt={blog.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/400x250?text=No+Cover'; }}
                      />
                    </div>

                    {/* Deskripsi Konten */}
                    <div className="p-6 space-y-3.5">
                      <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-amber-800 bg-amber-500/5 px-2.5 py-0.5 rounded border border-amber-500/10 inline-flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faCalendarDays} className="text-[8px] text-amber-600" />
                        <span>{blog.dateStr}</span>
                      </div>
                      
                      <div className="space-y-1.5">
                        <h2 className="text-base font-bold tracking-tight text-zinc-950 group-hover:text-amber-600 transition-colors duration-300 line-clamp-2 leading-snug">
                          {blog.title}
                        </h2>
                        <div className="w-4 h-[1.5px] bg-zinc-200 group-hover:w-10 group-hover:bg-amber-500 transition-all duration-300 rounded-full" />
                      </div>
                      
                      <p className="text-zinc-500 text-xs line-clamp-3 leading-relaxed font-medium pt-1">
                        {blog.content.replace(/<[^>]*>/g, "") || "Klik tombol di bawah untuk membaca detail ulasan artikel selengkapnya..."}
                      </p>
                    </div>
                  </div>

                  {/* Tombol Akses Detail dengan Shimmer Hover Effect */}
                  <div className="px-6 pb-6 pt-2">
                    <button 
                      type="button"
                      onClick={() => router.push(`/update/blog/${blog.id}`)}
                      className="shimmer-btn w-full text-center py-3 px-4 bg-zinc-950 hover:bg-amber-600 text-white font-bold text-[10px] uppercase tracking-widest rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-xs hover:shadow-amber-600/10"
                    >
                      <span>Baca Selengkapnya</span> 
                      <FontAwesomeIcon icon={faArrowRight} className="text-[8px] opacity-70 group-hover:translate-x-1 transition-transform duration-300" />
                    </button>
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