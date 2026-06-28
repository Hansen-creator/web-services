// src/app/admin/dashboard/contact-us/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDoc, setDoc, updateDoc, collection, query, orderBy, getDocs } from "firebase/firestore";
import Sidebar from "@/components/Sidebar";
import Swal from "sweetalert2";

interface FeedbackItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  companyName: string;
  message: string;
  rating: number;
  subscriptionAccepted: boolean;
  showAsTestimonial: boolean;
  createdAt: string;
}

export default function AdminContactUsPage() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [averageRating, setAverageRating] = useState(0);

  // State Manajemen Pencarian & Penyaringan (Filters)
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRating, setFilterRating] = useState("");
  const [filterTestimonial, setFilterTestimonial] = useState("");

  // State pengaturan visibilitas kontak global di sisi Guest
  const [contactVisible, setContactVisible] = useState(true);
  const [showCompanyName, setShowCompanyName] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingCompanyStatus, setUpdatingCompanyStatus] = useState(false);

  // State internal untuk memantau loading per-baris saat mengubah status testimoni
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && role !== null) {
      if (!user || role !== "admin") router.push("/admin/login");
    }
  }, [user, role, authLoading, router]);

  const fetchFeedbacksAndSettings = async () => {
    try {
      setLoadingData(true);
      
      // 1. Ambil data konfigurasi global dari Firebase Settings Document
      const settingsSnap = await getDoc(doc(db, "settings", "navigation"));
      if (settingsSnap.exists()) {
        const settingsData = settingsSnap.data();
        setContactVisible(settingsData.contactVisible !== false);
        setShowCompanyName(settingsData.showCompanyName !== false);
      }

      // 2. Ambil seluruh data feedback korespondensi masuk
      const q = query(collection(db, "feedback"), orderBy("verifiedAt", "desc"));
      const querySnapshot = await getDocs(q);
      
      const items: FeedbackItem[] = [];
      let totalRating = 0;

      querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        
        let displayDate = "-";
        const rawDate = data.verifiedAt || data.createdAt;
        if (rawDate) {
          if (typeof rawDate.toDate === "function") displayDate = rawDate.toDate().toLocaleString("id-ID");
          else if (typeof rawDate === "string") displayDate = new Date(rawDate).toLocaleString("id-ID");
        }

        items.push({
          id: docSnap.id,
          name: data.name || "Anonymous",
          email: data.email || "-",
          phone: data.phone || "-",
          companyName: data.companyName || "-",
          message: data.message || "",
          rating: Number(data.rating) || 0,
          subscriptionAccepted: data.subscriptionAccepted || false,
          showAsTestimonial: data.showAsTestimonial === true,
          createdAt: displayDate,
        });
        
        totalRating += Number(data.rating) || 0;
      });

      setFeedbacks(items);
      setAverageRating(items.length > 0 ? Number((totalRating / items.length).toFixed(1)) : 0);
    } catch (error) {
      console.error("Gagal mengambil daftar data:", error);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user && role === "admin") fetchFeedbacksAndSettings();
  }, [user, role]);

  // Fungsi toggle aktif/nonaktif visibilitas kontak publik global
  const handleToggleContactVisibility = async () => {
    const nextState = !contactVisible;

    const result = await Swal.fire({
      title: nextState ? "Aktifkan Kontak Publik?" : "Nonaktifkan Kontak Publik?",
      text: nextState 
        ? "Formulir kontak beranda akan kembali ditampilkan di sisi publik klien." 
        : "Seluruh akses pengiriman pesan di halaman beranda guest akan disembunyikan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: nextState ? "#d97706" : "#dc2626",
      cancelButtonColor: "#78716c",
      confirmButtonText: nextState ? "Ya, Tampilkan" : "Ya, Sembunyikan",
      cancelButtonText: "Batal",
      background: "#fafaf9",
      color: "#1c1917"
    });

    if (!result.isConfirmed) return;

    setUpdatingStatus(true);
    try {
      const docRef = doc(db, "settings", "navigation");
      const docSnap = await getDoc(docRef);
      const currentData = docSnap.exists() ? docSnap.data() : {};

      await setDoc(docRef, {
        ...currentData,
        contactVisible: nextState,
        updatedAt: new Date().toISOString(),
        updatedBy: user?.email || "Admin"
      });

      setContactVisible(nextState);

      Swal.fire({
        icon: "success",
        title: "Konfigurasi Diperbarui",
        text: `Fitur visibilitas kontak publik di halaman beranda kini telah ${nextState ? "diaktifkan" : "dinonaktifkan"}.`,
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Pembaruan Gagal",
        text: "Terjadi hambatan transmisi data menuju konfigurasi navigasi global.",
        confirmButtonColor: "#78716c",
        background: "#fafaf9"
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Fungsi toggle aktif/nonaktif visibilitas Nama Perusahaan
  const handleToggleCompanyVisibility = async () => {
    const nextState = !showCompanyName;

    const result = await Swal.fire({
      title: nextState ? "Tampilkan Nama Perusahaan?" : "Sembunyikan Nama Perusahaan?",
      text: nextState
        ? "Nama instansi/perusahaan pengirim pesan akan ditampilkan pada tabel rekapitulasi data."
        : "Informasi nama instansi/perusahaan pengirim akan disembunyikan dari visualisasi tabel admin.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d97706",
      cancelButtonColor: "#78716c",
      confirmButtonText: nextState ? "Ya, Tampilkan" : "Ya, Sembunyikan",
      cancelButtonText: "Batal",
      background: "#fafaf9",
      color: "#1c1917"
    });

    if (!result.isConfirmed) return;

    setUpdatingCompanyStatus(true);
    try {
      const docRef = doc(db, "settings", "navigation");
      const docSnap = await getDoc(docRef);
      const currentData = docSnap.exists() ? docSnap.data() : {};

      await setDoc(docRef, {
        ...currentData,
        showCompanyName: nextState,
        updatedAt: new Date().toISOString(),
        updatedBy: user?.email || "Admin"
      });

      setShowCompanyName(nextState);

      Swal.fire({
        icon: "success",
        title: "Konfigurasi Kolom Diperbarui",
        text: `Data nama perusahaan pengirim kini telah ${nextState ? "ditampilkan" : "disembunyikan"}.`,
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Pembaruan Gagal",
        text: "Gagal memperbarui konfigurasi privasi entitas.",
        confirmButtonColor: "#78716c",
        background: "#fafaf9"
      });
    } finally {
      setUpdatingCompanyStatus(false);
    }
  };

  // Mengubah status kurasi ulasan untuk ditampilkan sebagai testimoni
  const handleToggleTestimonialStatus = async (id: string, currentStatus: boolean) => {
    const nextTestimonialState = !currentStatus;
    setProcessingId(id);

    try {
      const feedbackDocRef = doc(db, "feedback", id);
      await updateDoc(feedbackDocRef, {
        showAsTestimonial: nextTestimonialState,
        curatedAt: new Date().toISOString(),
        curatedBy: user?.email || "Admin"
      });

      setFeedbacks((prevFeedbacks) =>
        prevFeedbacks.map((item) =>
          item.id === id ? { ...item, showAsTestimonial: nextTestimonialState } : item
        )
      );

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `Testimoni dialihkan ke ${nextTestimonialState ? "Live Beranda" : "Disembunyikan"}`,
        showConfirmButton: false,
        timer: 2000,
        background: "#fafaf9"
      });
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Kurasi Gagal",
        text: "Gagal menyinkronkan status publikasi ulasan klien.",
        confirmButtonColor: "#78716c",
        background: "#fafaf9"
      });
    } finally {
      setProcessingId(null);
    }
  };

  // 🔍 LOGIKA ENGINE PENCARIAN & MULTI-FILTER DATA KOORESPONDENSI
  const filteredFeedbacks = feedbacks.filter((item) => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.message.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRating = filterRating === "" || item.rating === Number(filterRating);

    let matchesTestimonial = true;
    if (filterTestimonial === "live") matchesTestimonial = item.showAsTestimonial === true;
    if (filterTestimonial === "hidden") matchesTestimonial = item.showAsTestimonial === false;

    return matchesSearch && matchesRating && matchesTestimonial;
  });

  if (authLoading || role === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-sm font-medium text-amber-700 tracking-wider animate-pulse">
          Loading Control Panel...
        </div>
      </div>
    );
  }

  if (!user || role !== "admin") return null;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 flex flex-col lg:flex-row">
      <Sidebar />
      
      <main className="flex-1 w-full lg:ml-64 pt-20 pb-12 px-4 sm:px-6 lg:pt-8 lg:px-10 transition-all duration-300">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* HEADER AREA */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white p-6 rounded-xl border border-amber-200/30 shadow-xs flex flex-col justify-center">
              <h1 className="text-xl sm:text-2xl font-black text-stone-950 tracking-tight flex items-center">
                <svg className="w-5 h-5 mr-3 text-amber-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
                Inbound Leads & Feedback Hub
              </h1>
              <p className="text-xs text-stone-500 mt-1">Daftar keluhan penawaran proyek korporat, korespondensi mitra masuk, kuesioner rating kepuasan, serta manajemen privasi newsletter.</p>
            </div>
            
            {/* TOGGLE VISIBILITAS KONTAK */}
            <div className="lg:col-span-3 bg-white p-4 rounded-xl border border-stone-200 shadow-xs flex flex-col justify-between items-center text-center">
              <div className="w-full">
                <h3 className="text-[10px] font-bold uppercase text-stone-400 tracking-wider">Status Gerbang Kontak</h3>
                <div className="mt-1 inline-flex items-center">
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                    contactVisible 
                      ? "bg-green-50 text-green-700 border-green-200/60" 
                      : "bg-stone-100 text-stone-500 border-stone-200"
                  }`}>
                    {contactVisible ? "Aktif / Ditampilkan" : "Nonaktif / Disembunyikan"}
                  </span>
                </div>
              </div>
              <button
                type="button"
                disabled={updatingStatus}
                onClick={handleToggleContactVisibility}
                className={`w-full mt-3 py-1.5 border rounded-lg text-[11px] font-bold transition-all shadow-xs ${
                  contactVisible 
                    ? "bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100" 
                    : "bg-gradient-to-r from-amber-500 to-amber-600 text-white border-transparent"
                }`}
              >
                {updatingStatus ? "Proses..." : contactVisible ? "Sembunyikan Publik" : "Aktifkan Publik"}
              </button>
            </div>

            {/* TOGGLE PRIVASI NAMA PERUSAHAAN */}
            <div className="lg:col-span-3 bg-white p-4 rounded-xl border border-stone-200 shadow-xs flex flex-col justify-between items-center text-center">
              <div className="w-full">
                <h3 className="text-[10px] font-bold uppercase text-stone-400 tracking-wider">Kolom Nama Perusahaan</h3>
                <div className="mt-1 inline-flex items-center">
                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                    showCompanyName 
                      ? "bg-blue-50 text-blue-700 border-blue-200/60" 
                      : "bg-amber-50 text-amber-700 border-amber-200/60"
                  }`}>
                    {showCompanyName ? "Ditampilkan Full" : "Disembunyikan (Nama Only)"}
                  </span>
                </div>
              </div>
              <button
                type="button"
                disabled={updatingCompanyStatus}
                onClick={handleToggleCompanyVisibility}
                className={`w-full mt-3 py-1.5 border rounded-lg text-[11px] font-bold transition-all shadow-xs ${
                  showCompanyName 
                    ? "bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100" 
                    : "bg-stone-900 text-white border-transparent hover:bg-stone-800"
                }`}
              >
                {updatingCompanyStatus ? "Proses..." : showCompanyName ? "Sembunyikan Kolom" : "Tampilkan Kolom"}
              </button>
            </div>
          </div>

          {/* STATS RATING HEADER */}
          <div className="bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-center sm:text-left">
              <h3 className="text-xs font-bold uppercase text-stone-900 tracking-wider">Statistik Kemitraan</h3>
              <p className="text-[10px] text-stone-400 mt-0.5">Akumulasi penilaian kepuasan serta kuantitas ulasan yang aktif dipublikasikan ke klien.</p>
            </div>
            <div className="flex items-center gap-6 text-center sm:text-right">
              <div>
                <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Testimoni Aktif</h4>
                <p className="text-2xl font-black text-amber-700 mt-0.5 tracking-tight">
                  {feedbacks.filter(f => f.showAsTestimonial).length} <span className="text-xs text-stone-400 font-normal">Item</span>
                </p>
              </div>
              <div className="w-px h-8 bg-stone-200" />
              <div>
                <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">Indeks Kepuasan</h4>
                <p className="text-2xl font-black text-amber-500 mt-0.5 tracking-tight">★ {averageRating} <span className="text-xs text-stone-400 font-normal">/ 5.0</span></p>
              </div>
            </div>
          </div>

          {/* UTILITY CONTROL PANEL BAR (SEARCH & FILTERS) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white p-4 rounded-xl border border-amber-200/30 shadow-xs">
            <div className="md:col-span-6 relative">
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari berdasarkan nama pengirim, nama mitra instansi, atau potongan teks isi pesan..."
                className="w-full pl-9 pr-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors"
              />
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            <div className="md:col-span-3 relative">
              <select 
                value={filterRating}
                onChange={(e) => setFilterRating(e.target.value)}
                className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 appearance-none transition-colors"
              >
                <option value="">Semua Tingkat Rating</option>
                <option value="5">★ 5 Bintang</option>
                <option value="4">★ 4 Bintang</option>
                <option value="3">★ 3 Bintang</option>
                <option value="2">★ 2 Bintang</option>
                <option value="1">★ 1 Bintang</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            <div className="md:col-span-3 relative">
              <select 
                value={filterTestimonial}
                onChange={(e) => setFilterTestimonial(e.target.value)}
                className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 appearance-none transition-colors"
              >
                <option value="">Semua Status Testimoni</option>
                <option value="live">Live di Beranda Utama</option>
                <option value="hidden">Disembunyikan / Diarsipkan</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* TABEL DATA UTAMA */}
          <div className="bg-white rounded-xl border border-amber-200/30 shadow-xs overflow-hidden">
            {loadingData ? (
              <div className="p-12 text-center text-stone-400 font-medium animate-pulse">Memuat data korespondensi...</div>
            ) : filteredFeedbacks.length === 0 ? (
              <div className="p-12 text-center text-stone-400 italic text-xs">
                Tidak ditemukan data ulasan yang memenuhi kriteria pencarian atau penyaringan filter Anda.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs min-w-[750px]">
                  <thead>
                    <tr className="bg-stone-50 text-stone-500 border-b border-stone-100 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-4">Entitas / Kronologi</th>
                      <th className="p-4">Detail Kontak</th>
                      <th className="p-4 w-1/3">Isi Penyampaian Pesan</th>
                      <th className="p-4 text-center">Newsletter</th>
                      <th className="p-4 text-center">Rating</th>
                      <th className="p-4 text-right">Aksi Testimoni</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredFeedbacks.map((item) => (
                      <tr key={item.id} className="hover:bg-amber-50/20 transition-colors">
                        <td className="p-4 align-top space-y-1">
                          <div className="font-bold text-stone-950 text-sm tracking-tight">{item.name}</div>
                          {/* Kondisi Filter Tampilan Nama Perusahaan */}
                          {showCompanyName && (
                            <div className="text-stone-500 text-[11px] font-semibold">Mitra: {item.companyName}</div>
                          )}
                          <div className="text-[10px] text-stone-400 font-mono pt-1">{item.createdAt}</div>
                        </td>
                        <td className="p-4 align-top space-y-1 font-mono text-[11px]">
                          <div className="text-amber-800 font-medium">{item.email}</div>
                          <div className="text-stone-500">Telp: {item.phone}</div>
                        </td>
                        <td className="p-4 align-top text-stone-600 leading-relaxed whitespace-pre-wrap">{item.message}</td>
                        <td className="p-4 align-top text-center">
                          <span className={`px-2.5 py-0.5 rounded-full font-bold text-[9px] uppercase tracking-wide border ${
                            item.subscriptionAccepted 
                              ? "bg-green-50 text-green-700 border-green-200/60" 
                              : "bg-stone-100 text-stone-400 border-stone-200"
                          }`}>
                            {item.subscriptionAccepted ? "Subscribed" : "No"}
                          </span>
                        </td>
                        <td className="p-4 align-top text-center">
                          <span className="bg-amber-50 text-amber-700 font-bold px-2 py-0.5 rounded border border-amber-200/50 font-mono tracking-wide text-[11px]">
                            ★ {item.rating}
                          </span>
                        </td>
                        <td className="p-4 align-top text-right">
                          <button
                            type="button"
                            disabled={processingId === item.id}
                            onClick={() => handleToggleTestimonialStatus(item.id, item.showAsTestimonial)}
                            className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition-all ${
                              item.showAsTestimonial
                                ? "bg-amber-50 border-amber-200 text-amber-800 shadow-xs"
                                : "bg-stone-50 border-stone-200 text-stone-500 hover:bg-stone-100"
                            }`}
                          >
                            {processingId === item.id 
                              ? "Sync..." 
                              : item.showAsTestimonial 
                                ? "Live Beranda" 
                                : "Sembunyikan"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}