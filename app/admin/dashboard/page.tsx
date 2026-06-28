// src/app/admin/dashboard/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import Sidebar from "@/components/Sidebar";
import Swal from "sweetalert2";

interface NewsletterUser {
  name: string;
  email: string;
}

interface UnreadApplicant {
  name: string;
  email: string;
  position: string;
}

export default function AdminDashboardOverview() {
  const { user, role, loading } = useAuth();
  const router = useRouter();

  // State menampung metrik agregat data dari Firestore
  const [metrics, setMetrics] = useState({
    careersCount: 0,
    applicantsCount: 0,
    blogsCount: 0,
    feedbacksCount: 0,
    newsletterCount: 0,
  });

  // State menampung distribusi katalog layanan (Web Dev, Design, App, UMKM)
  const [serviceMetrics, setServiceMetrics] = useState({
    webDevCount: 0,
    webDesignCount: 0,
    customAppCount: 0,
    umkmGrowthCount: 0
  });

  // State menampung daftar pendaftar newsletter & pelamar yang belum dibaca
  const [newsletterSubscribers, setNewsletterSubscribers] = useState<NewsletterUser[]>([]);
  const [unreadApplicants, setUnreadApplicants] = useState<UnreadApplicant[]>([]);

  const [loadingMetrics, setLoadingMetrics] = useState(true);

  // 1. Proteksi Halaman Admin
  useEffect(() => {
    if (!loading) {
      if (!user || role !== "admin") {
        console.log("Akses Ditolak. Role:", role);
        router.push("/admin/login");
      }
    }
  }, [user, role, loading, router]);

  // 2. Fetch data metrik secara interaktif dari database
  useEffect(() => {
    const fetchSystemMetrics = async () => {
      if (loading || !user || role !== "admin") return;
      
      try {
        setLoadingMetrics(true);
        const [
          snapCareers, 
          snapApplications, 
          snapBlogs, 
          snapFeedback,
          snapWebDev,
          snapWebDesign,
          snapCustomApp,
          snapUmkmGrowth
        ] = await Promise.all([
          getDocs(collection(db, "careers")),
          getDocs(collection(db, "applications")),
          getDocs(collection(db, "blogs")),
          getDocs(collection(db, "feedback")),
          getDocs(collection(db, "packages")),          
          getDocs(collection(db, "landing_packages")),  
          getDocs(collection(db, "custom_packages")),   
          getDocs(collection(db, "umkm_packages")),     
        ]);

        // Ekstraksi data pelanggan Newsletter
        let newsletterSubsCount = 0;
        const subList: NewsletterUser[] = [];
        snapFeedback.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.subscriptionAccepted === true) {
            newsletterSubsCount++;
            subList.push({
              name: data.name || "Anonymous",
              email: data.email || "-"
            });
          }
        });

        // Ekstraksi data Pelamar Kerja yang Belum Dibaca
        const unreadList: UnreadApplicant[] = [];
        snapApplications.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.isRead !== true) { // Jika isRead false atau belum terdefinisi
            unreadList.push({
              name: data.name || "Kandidat Tanpa Nama",
              email: data.email || "-",
              position: data.appliedPosition || "Umum"
            });
          }
        });

        setMetrics({
          careersCount: snapCareers.size,
          applicantsCount: snapApplications.size,
          blogsCount: snapBlogs.size,
          feedbacksCount: snapFeedback.size,
          newsletterCount: newsletterSubsCount,
        });

        setNewsletterSubscribers(subList);
        setUnreadApplicants(unreadList);

        setServiceMetrics({
          webDevCount: snapWebDev.size,
          webDesignCount: snapWebDesign.size,
          customAppCount: snapCustomApp.size,
          umkmGrowthCount: snapUmkmGrowth.size
        });

        Swal.fire({
          toast: true,
          position: "top-end",
          icon: "success",
          title: "Metrik sistem berhasil diperbarui",
          showConfirmButton: false,
          timer: 2000,
          background: "#fafaf9"
        });

      } catch (err) {
        console.error("Gagal memuat visualisasi metrik sistem:", err);
        Swal.fire({
          icon: "error",
          title: "Sinkronisasi Gagal",
          text: "Terjadi gangguan saat mengambil ringkasan metrik dari server data cloud.",
          confirmButtonColor: "#78716c",
          background: "#fafaf9"
        });
      } finally {
        setLoadingMetrics(false);
      }
    };

    fetchSystemMetrics();
  }, [user, role, loading]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50">
        <div className="text-sm font-medium text-amber-700 tracking-wider animate-pulse">
          Memverifikasi Otorisasi Eksekutif...
        </div>
      </div>
    );
  }

  if (!user || role !== "admin") return null;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 flex flex-col lg:flex-row">
      <Sidebar />
      
      <main className="flex-1 w-full lg:ml-64 pt-20 pb-12 px-4 sm:px-6 lg:pt-8 lg:px-10 transition-all duration-300 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* HEADER DASHBOARD OVERVIEW */}
          <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-xl border border-amber-200/30 shadow-xs">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-stone-950 tracking-tight flex items-center">
                Selamat Datang di Panel Utama
              </h1>
              <p className="text-xs text-stone-500 mt-1">Pusat Eksekutif Monitoring Komparasi Data & Repositori Konten Terintegrasi.</p>
            </div>
            <span className="text-[11px] bg-amber-50 text-amber-800 border border-amber-200/50 px-3.5 py-1.5 rounded-lg font-bold font-mono tracking-wide">
              Operator Account: {user.email}
            </span>
          </header>

          {/* ⚡ GRID UTAMA AGREGAT METRIK SYSTEM */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* CARD 1: PELAMAR MASUK */}
            <div className="bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Total Pelamar</span>
                <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="text-2xl font-black text-stone-950 font-mono tracking-tight">
                {loadingMetrics ? "..." : metrics.applicantsCount}
              </p>
              <div className="w-full bg-stone-100 h-1 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(metrics.applicantsCount * 4, 100)}%` }}></div>
              </div>
            </div>

            {/* CARD 2: FEEDBACK MASUK */}
            <div className="bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Leads / Feedback</span>
                <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-2xl font-black text-stone-950 font-mono tracking-tight">
                {loadingMetrics ? "..." : metrics.feedbacksCount}
              </p>
              <div className="w-full bg-stone-100 h-1 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(metrics.feedbacksCount * 4, 100)}%` }}></div>
              </div>
            </div>

            {/* CARD 3: SUBS NEWSLETTER */}
            <div className="bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Newsletter Subs</span>
                <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.033 6.033 0 00-4.502-5.855M17 11a5.032 5.032 0 00-1-3.466M9 21h6m-6 0a3 3 0 01-3-3V11a6.033 6.033 0 014.502-5.855M9 21h6m-6 0a3 3 0 003-3V11m0 0V7a3 3 0 116 0v4m-6 0h6" />
                </svg>
              </div>
              <p className="text-2xl font-black text-stone-950 font-mono tracking-tight">
                {loadingMetrics ? "..." : metrics.newsletterCount}
              </p>
              <div className="w-full bg-stone-100 h-1 rounded-full overflow-hidden">
                <div className="bg-amber-600 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min((metrics.newsletterCount / (metrics.feedbacksCount || 1)) * 100, 100)}%` }}></div>
              </div>
            </div>

            {/* CARD 4: LOWONGAN PEKERJAAN */}
            <div className="bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Lowongan Kerja</span>
                <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-2xl font-black text-stone-950 font-mono tracking-tight">
                {loadingMetrics ? "..." : metrics.careersCount}
              </p>
              <div className="w-full bg-stone-100 h-1 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(metrics.careersCount * 8, 100)}%` }}></div>
              </div>
            </div>

            {/* CARD 5: BLOG POSTS */}
            <div className="bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Artikel Blog</span>
                <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
              </div>
              <p className="text-2xl font-black text-stone-950 font-mono tracking-tight">
                {loadingMetrics ? "..." : metrics.blogsCount}
              </p>
              <div className="w-full bg-stone-100 h-1 rounded-full overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(metrics.blogsCount * 5, 100)}%` }}></div>
              </div>
            </div>
          </div>

          {/* LOWER LAYOUT SECTION */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
            
            {/* BARU: MONITORING DATA PELAMAR BELUM DIBACA (GANTI PERFORMA WEB) */}
            <div className="bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs lg:col-span-4 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex justify-between items-center border-b border-stone-100 pb-2 mb-2">
                  <h2 className="text-xs font-bold text-stone-400 uppercase tracking-wider">Pelamar Belum Dibaca</h2>
                  <span className="text-[10px] text-amber-800 bg-amber-50 font-bold px-2 py-0.5 rounded border border-amber-200/40">
                    {unreadApplicants.length} Berkas
                  </span>
                </div>

                <div className="overflow-y-auto max-h-[140px] space-y-1.5 pr-1">
                  {loadingMetrics ? (
                    <p className="text-stone-400 text-center animate-pulse text-[11px] py-4">Memetakan berkas masuk...</p>
                  ) : unreadApplicants.length === 0 ? (
                    <p className="text-stone-400 italic text-center text-[11px] py-8">Seluruh berkas pelamar telah dibaca.</p>
                  ) : (
                    unreadApplicants.map((appl, idx) => (
                      <div key={idx} className="p-2 bg-stone-50 border border-stone-100 rounded-lg flex justify-between items-center gap-2 text-[11px]">
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-stone-900 truncate">{appl.name}</div>
                          <div className="text-stone-400 text-[10px] truncate">{appl.email}</div>
                        </div>
                        <span className="text-[9px] font-medium bg-stone-200/70 text-stone-600 px-1.5 py-0.5 rounded tracking-wide shrink-0 max-w-[80px] truncate">
                          {appl.position}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Tautan ke Buku Panduan Admin */}
              <div className="pt-2 border-t border-stone-100">
                <a 
                  href="https://docs.google.com/document/d/your-guidebook-id" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="flex items-center justify-between p-2 rounded-lg bg-stone-50 border border-stone-200/60 text-stone-700 hover:border-amber-500/50 hover:bg-amber-50/20 transition-all font-medium text-xs"
                >
                  <span className="flex items-center">
                    <svg className="w-3.5 h-3.5 mr-2 text-amber-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.967 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                    </svg>
                    Official Admin Guidebook
                  </span>
                  <span className="text-[10px] text-stone-400">Docs ↗</span>
                </a>
              </div>
            </div>

            {/* RINGKASAN DATA DISTRIBUTION KATALOG LAYANAN */}
            <div className="bg-white p-6 rounded-xl border border-amber-200/30 shadow-xs lg:col-span-4 space-y-3 text-xs">
              <h2 className="text-xs font-bold text-stone-400 uppercase tracking-wider">Komparasi Data Katalog Layanan</h2>
              <div className="space-y-2 font-medium text-stone-600">
                <div className="flex justify-between items-center border-b border-stone-100 pb-1.5">
                  <span className="text-stone-700 font-semibold">Paket Web Development:</span>
                  <span className="font-mono font-bold text-amber-700 bg-amber-50/60 px-2 py-0.5 rounded border border-amber-200/30">
                    {loadingMetrics ? "..." : serviceMetrics.webDevCount} Aktif
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-stone-100 pb-1.5">
                  <span className="text-stone-700 font-semibold">Paket UI/UX & Web Design:</span>
                  <span className="font-mono font-bold text-amber-700 bg-amber-50/60 px-2 py-0.5 rounded border border-amber-200/30">
                    {loadingMetrics ? "..." : serviceMetrics.webDesignCount} Aktif
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-stone-100 pb-1.5">
                  <span className="text-stone-700 font-semibold">Paket Custom Application:</span>
                  <span className="font-mono font-bold text-amber-700 bg-amber-50/60 px-2 py-0.5 rounded border border-amber-200/30">
                    {loadingMetrics ? "..." : serviceMetrics.customAppCount} Aktif
                  </span>
                </div>
                <div className="flex justify-between items-center pt-0.5">
                  <span className="text-stone-700 font-semibold">Paket Digital Growth (UMKM):</span>
                  <span className="font-mono font-bold text-amber-700 bg-amber-50/60 px-2 py-0.5 rounded border border-amber-200/30">
                    {loadingMetrics ? "..." : serviceMetrics.umkmGrowthCount} Aktif
                  </span>
                </div>
              </div>
            </div>

            {/* DAFTAR DETAIL SUBS NEWSLETTER (WHO & WHAT LIST) */}
            <div className="bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs lg:col-span-4 space-y-3 text-xs flex flex-col justify-between">
              <div>
                <h2 className="text-xs font-bold text-stone-400 uppercase tracking-wider">Daftar Pelanggan Newsletter</h2>
                <p className="text-[10px] text-stone-400 mt-0.5 leading-tight">Berikut adalah mitra/guest yang menyetujui opsi subskripsi kupon berkala.</p>
              </div>

              <div className="flex-1 overflow-y-auto max-h-[165px] space-y-1.5 border-t border-b border-stone-100 py-3 my-2 pr-1">
                {loadingMetrics ? (
                  <p className="text-stone-400 text-center animate-pulse">Menghitung korespondensi...</p>
                ) : newsletterSubscribers.length === 0 ? (
                  <p className="text-stone-400 italic text-center py-4">Belum ada persetujuan subskripsi.</p>
                ) : (
                  newsletterSubscribers.map((sub, idx) => (
                    <div key={idx} className="p-2 bg-stone-50 border border-stone-100 rounded-lg flex flex-col space-y-0.5">
                      <span className="font-bold text-stone-900 truncate">{sub.name}</span>
                      <span className="font-mono text-amber-800 text-[10px] truncate">{sub.email}</span>
                    </div>
                  ))
                )}
              </div>

              <div className="text-[10px] text-stone-400 font-medium leading-tight">
                Total terverifikasi: <span className="font-bold text-stone-800">{newsletterSubscribers.length} Pelanggan</span>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}