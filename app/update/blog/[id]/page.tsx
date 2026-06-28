// src/app/blog/[id]/page.tsx
"use client";

import { useEffect, useState, use } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

// Integrasi FontAwesome Icons Esensial Premium
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faLock, 
  faCircleNotch, 
  faCalendarDays, 
  faChevronLeft,
  faChevronRight 
} from "@fortawesome/free-solid-svg-icons";

interface BlogDetail {
  title: string;
  imageUrl: string;
  content: string;
  dateStr: string;
}

export default function BlogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const blogId = resolvedParams.id;

  const [blog, setBlog] = useState<BlogDetail | null>(null);
  const [isPageLocked, setIsPageLocked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogDetail = async () => {
      try {
        // 1. Periksa status gembok halaman Blog dari Gatekeeper Settings
        const lockSnap = await getDoc(doc(db, "settings", "navigation"));
        if (lockSnap.exists() && lockSnap.data().blog === true) {
          setIsPageLocked(true);
          setLoading(false);
          return;
        }

        // 2. Ambil dokumen artikel spesifik berdasarkan ID
        const docRef = doc(db, "blogs", blogId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          
          let formattedDate = "-";
          if (data.createdAt) {
            formattedDate = typeof data.createdAt.toDate === "function"
              ? data.createdAt.toDate().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
              : new Date(data.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
          }

          setBlog({
            title: data.title || "No Title",
            imageUrl: data.imageUrl || "",
            content: data.content || "",
            dateStr: formattedDate,
          });
        }
      } catch (error) {
        console.error("Gagal mengambil detail ulasan artikel:", error);
      } finally {
        setLoading(false);
      }
    };

    if (blogId) {
      fetchBlogDetail();
    }
  }, [blogId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#fafafa] text-xs font-semibold text-zinc-400">
        <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-xl text-amber-600 mb-3" />
        <span className="tracking-widest uppercase font-mono">Securing Article Blueprint...</span>
      </div>
    );
  }

  // INTERCEPTOR: Jika halaman dikunci dari panel settings admin
  if (isPageLocked) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col justify-between text-zinc-900">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-4 pt-32">
          <div className="max-w-md w-full text-center space-y-4 p-8 bg-white border border-zinc-200 rounded-2xl shadow-[0_4px_25px_rgba(0,0,0,0.02)]">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto text-xs border border-amber-500/10">
              <FontAwesomeIcon icon={faLock} />
            </div>
            <h2 className="text-lg font-bold tracking-tight text-zinc-900">Akses Artikel Ditutup</h2>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Maaf, halaman artikel ini saat ini tidak dapat diakses sementara oleh publik atas instruksi pihak administrator.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[#fafafa] text-zinc-900">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-6 text-center pt-32 space-y-4">
          <p className="text-zinc-400 text-xs italic">Artikel tidak ditemukan atau telah dihapus oleh Admin.</p>
          <Link href="/blog" className="text-xs font-bold text-amber-600 hover:text-amber-700 inline-flex items-center gap-1 bg-white border border-zinc-200 px-4 py-2 rounded-xl shadow-3xs hover:border-zinc-300 transition-all duration-300">
            <FontAwesomeIcon icon={faChevronLeft} className="text-[9px]" />
            Kembali ke Daftar Blog
          </Link>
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
        <main className="flex-1 pt-36 md:pt-44 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto pb-28 w-full z-10 space-y-8">
          
          {/* NAVIGATION BREADCRUMB PATH (Luxury Minimalist Path) */}
          <nav className="flex items-center flex-wrap gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-zinc-400 bg-white/60 border border-zinc-200/60 backdrop-blur-xs py-2 px-4 rounded-xl w-fit shadow-3xs">
            <Link href="/" className="hover:text-amber-600 transition-colors">
              Home
            </Link>
            <FontAwesomeIcon icon={faChevronRight} className="text-[8px] text-amber-500/40" />
            <Link href="/update/blog" className="hover:text-amber-600 transition-colors">
              Blog
            </Link>
            <FontAwesomeIcon icon={faChevronRight} className="text-[8px] text-amber-500/40" />
            <span className="text-zinc-600 font-black normal-case tracking-normal max-w-[150px] sm:max-w-[260px] truncate">
              {blog.title}
            </span>
          </nav>

          {/* FRAME UTAMA CONTAINER ARTIKEL */}
          <article className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-[0_4px_25px_rgba(0,0,0,0.01)]">
            
            {/* Cover Banner Gambar Utama */}
            {blog.imageUrl && blog.imageUrl.trim() !== "" && (
              <div className="w-full h-56 sm:h-72 md:h-[380px] bg-zinc-50 relative border-b border-zinc-100 p-2 sm:p-3">
                <div className="w-full h-full rounded-xl overflow-hidden relative border border-zinc-200/60 shadow-inner">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={blog.imageUrl} 
                    alt={blog.title} 
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/5 via-transparent to-transparent pointer-events-none" />
                </div>
              </div>
            )}

            {/* Area Konten Teks Utama */}
            <div className="p-6 sm:p-8 md:p-10 space-y-6 sm:space-y-8">
              
              {/* JUDUL & METADATA */}
              <div className="space-y-3.5 border-b pb-6 border-zinc-100">
                <div className="text-[9px] font-mono font-bold uppercase tracking-wider text-amber-800 bg-amber-500/5 px-2.5 py-0.5 rounded border border-amber-500/10 inline-flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faCalendarDays} className="text-[8px] text-amber-600" />
                  <span>DITERBITKAN PADA: {blog.dateStr}</span>
                </div>
                
                <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-zinc-950 tracking-tight leading-snug">
                  {blog.title}
                </h1>
              </div>

              {/* ARSITEKTUR RICH TEXT (SINKRON STYLING AMBER PREMIUM) */}
              <div 
                className="guest-rich-text-container text-zinc-600 leading-relaxed font-medium text-xs sm:text-sm prose max-w-none
                           [&>p]:mb-5 [&>p]:leading-relaxed
                           [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-5 [&>ul]:space-y-2
                           [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-5 [&>ol]:space-y-2
                           [&>strong]:font-bold [&>strong]:text-zinc-900
                           [&>h2]:text-base sm:[&>h2]:text-lg [&>h2]:font-bold [&>h2]:text-zinc-950 [&>h2]:pt-5 [&>h2]:mb-3 [&>h2]:border-b [&>h2]:border-zinc-100 [&>h2]:pb-1.5
                           [&>h3]:text-sm sm:[&>h3]:text-base [&>h3]:font-bold [&>h3]:text-zinc-900 [&>h3]:pt-3 [&>h3]:mb-2
                           [&>a]:text-amber-600 [&>a]:underline hover:[&>a]:text-amber-700 transition-colors"
                dangerouslySetInnerHTML={{ __html: blog.content }}
              />
            </div>

          </article>
        </main>
      </div>

      <Footer />
    </div>
  );
}