// src/app/admin/dashboard/event/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, getDocs, doc, setDoc, deleteDoc, updateDoc } from "firebase/firestore";
import Sidebar from "@/components/Sidebar";
import Swal from "sweetalert2";

interface EventItem {
  id: string;
  title: string;
  date: string;
  location: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
}

export default function AdminEventsCRUDPage() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // State Manajemen Formulir (Tambah / Edit)
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  
  const [saving, setSaving] = useState(false);

  // -------------------------------------------------------------
  // 🛡️ PROTEKSI FORM: Peringatan jika admin keluar saat form terisi
  // -------------------------------------------------------------
  const isFormDirty = title.trim() !== "" || date.trim() !== "" || location.trim() !== "" || description.trim() !== "" || imageUrl.trim() !== "";

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isFormDirty) {
        e.preventDefault();
        e.returnValue = "Pekerjaan Anda belum disimpan. Apakah Anda yakin ingin keluar?";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isFormDirty]);

  // Validasi Hak Akses Admin
  useEffect(() => {
    if (!authLoading && role !== null) {
      if (!user || role !== "admin") {
        router.push("/admin/login");
      }
    }
  }, [user, role, authLoading, router]);

  const fetchEvents = async () => {
    setLoadingData(true);
    try {
      const q = query(collection(db, "events"), orderBy("date", "asc"));
      const querySnapshot = await getDocs(q);
      const items: EventItem[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        items.push({
          id: doc.id,
          title: data.title || "",
          date: data.date || "",
          location: data.location || "",
          description: data.description || "",
          imageUrl: data.imageUrl || "",
          isActive: data.isActive !== undefined ? data.isActive : true,
        });
      });
      setEvents(items);
    } catch (error) {
      console.error("Gagal memuat basis data event:", error);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user && role === "admin") {
      fetchEvents();
    }
  }, [user, role]);

  // -------------------------------------------------------------
  // 💾 PROSES SIMPAN: SweetAlert2 Konfirmasi & Toast Berhasil
  // -------------------------------------------------------------
  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = await Swal.fire({
      title: "Simpan Agenda Acara?",
      text: "Pastikan jadwal, lokasi, dan deskripsi event sudah diisi dengan benar.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d97706",
      cancelButtonColor: "#78716c",
      confirmButtonText: "Ya, Simpan",
      cancelButtonText: "Batal",
      background: "#fafaf9",
      color: "#1c1917"
    });

    if (!result.isConfirmed) return;

    setSaving(true);
    try {
      const docRef = currentId ? doc(db, "events", currentId) : doc(collection(db, "events"));
      
      await setDoc(docRef, {
        title: title.trim(),
        date,
        location: location.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim(),
        isActive,
        updatedAt: new Date(),
      }, { merge: true });

      Swal.fire({
        icon: "success",
        title: currentId ? "Agenda Diperbarui" : "Event Diterbitkan",
        text: currentId ? "Informasi agenda kegiatan berhasil diperbarui." : "Event baru sukses dipublikasikan ke publik.",
        timer: 3000,
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });

      resetForm();
      fetchEvents();
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Gagal Menyimpan",
        text: "Terjadi gangguan transmisi data menuju database.",
        confirmButtonColor: "#78716c",
        background: "#fafaf9"
      });
    } finally {
      setSaving(false);
    }
  };

  // -------------------------------------------------------------
  // 🗑️ PROSES HAPUS: SweetAlert2 Destruktif Konfirmasi
  // -------------------------------------------------------------
  const handleDeleteEvent = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus Agenda Acara?",
      text: "Data agenda event ini akan dihapus secara permanen dari seluruh sistem publik.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#78716c",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      background: "#fafaf9"
    });

    if (!result.isConfirmed) return;

    try {
      await deleteDoc(doc(db, "events", id));
      
      Swal.fire({
        icon: "success",
        title: "Terhapus",
        text: "Agenda event telah berhasil disingkirkan dari sistem.",
        timer: 2000,
        showConfirmButton: false,
        background: "#fafaf9"
      });

      fetchEvents();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Aksi Gagal",
        text: "Gagal memproses penghapusan data.",
        confirmButtonColor: "#78716c",
        background: "#fafaf9"
      });
    }
  };

  // Switch Toggle Status Langsung Beri Feedback Toast Pojok Layar
  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const docRef = doc(db, "events", id);
      await updateDoc(docRef, { isActive: !currentStatus });
      setEvents(prev => prev.map(item => item.id === id ? { ...item, isActive: !currentStatus } : item));
      
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `Event diubah menjadi ${!currentStatus ? "Aktif" : "Nonaktif"}`,
        showConfirmButton: false,
        timer: 2000,
        background: "#fafaf9"
      });
    } catch (error) {
      console.error("Gagal memperbarui visibilitas event:", error);
    }
  };

  const handleEditClick = (item: EventItem) => {
    setCurrentId(item.id);
    setTitle(item.title);
    setDate(item.date);
    setLocation(item.location);
    setDescription(item.description);
    setImageUrl(item.imageUrl);
    setIsActive(item.isActive);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setCurrentId(null);
    setTitle("");
    setDate("");
    setLocation("");
    setDescription("");
    setImageUrl("");
    setIsActive(true);
  };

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
          
          {/* HEADER DASHBOARD */}
          <div className="border-b border-amber-200/30 pb-4">
            <h1 className="text-xl sm:text-2xl font-black text-stone-950 tracking-tight flex items-center">
              <svg className="w-5 h-5 mr-3 text-amber-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.625 21h12.75A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.625 9h12.75A2.25 2.25 0 0121 11.25v7.5" />
              </svg>
              Events Management Hub
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Atur jadwal webinar, workshop teknologi, rilis produk, rapat pleno, atau konferensi eksternal korporat.
            </p>
          </div>

          {/* GRID UTAMA RESPONSIVE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* PANEL FORM INPUT EVENT */}
            <form onSubmit={handleSaveEvent} className="lg:col-span-5 bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs h-fit space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                <h3 className="font-bold text-xs uppercase tracking-wider text-stone-400">
                  {currentId ? "Mode Modifikasi" : "Buat Event Baru"}
                </h3>
                {currentId && (
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-medium">Active Edit</span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-1">
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Nama / Judul Acara</label>
                  <input 
                    type="text" 
                    required 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    placeholder="Contoh: Seminar AI Korporasi"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                  />
                </div>
                <div className="md:col-span-1">
                  <label className="block text-xs font-semibold text-stone-600 mb-1">URL Gambar / Poster</label>
                  <input 
                    type="url" 
                    required 
                    value={imageUrl} 
                    onChange={(e) => setImageUrl(e.target.value)} 
                    placeholder="https://domain.com/poster-event.jpg"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Waktu Pelaksanaan</label>
                  <input 
                    type="datetime-local" 
                    required 
                    value={date} 
                    onChange={(e) => setDate(e.target.value)} 
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 transition-colors" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Lokasi / Tautan Ruang</label>
                  <input 
                    type="text" 
                    required 
                    value={location} 
                    onChange={(e) => setLocation(e.target.value)} 
                    placeholder="Contoh: Auditorium Utama / Zoom"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Deskripsi & Rincian Agenda Acara</label>
                <textarea 
                  rows={4} 
                  required 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Tulis susunan acara, pembicara, materi, atau benefit peserta di sini..."
                  className="w-full p-3 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors resize-none leading-relaxed" 
                />
              </div>

              {/* TOGGLE SWITCH STATUS PUBLIKASI */}
              <div className="flex items-center justify-between bg-stone-50 border border-stone-100 p-3 rounded-lg w-full">
                <span className="text-xs font-medium text-stone-700">Terbitkan Langsung ke Publik (Aktif)</span>
                <button
                  type="button"
                  onClick={() => setIsActive(!isActive)}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isActive ? "bg-amber-500" : "bg-stone-200"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      isActive ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex gap-2 pt-2">
                {currentId && (
                  <button 
                    type="button" 
                    onClick={resetForm} 
                    className="w-1/3 py-2 border border-stone-200 text-stone-600 hover:bg-stone-50 rounded-lg text-xs font-bold transition-colors"
                  >
                    Batal
                  </button>
                )}
                <button 
                  type="submit" 
                  disabled={saving} 
                  className="flex-1 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all disabled:opacity-50"
                >
                  {saving ? "Memproses..." : currentId ? "Perbarui Event" : "Publish Event Baru"}
                </button>
              </div>
            </form>

            {/* TABEL DATABASE LIST AGENDA */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-amber-200/30 overflow-hidden shadow-xs h-fit">
              <div className="p-4 bg-stone-50 border-b border-stone-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">Daftar Agenda Terdaftar</h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[520px]">
                  <thead>
                    <tr className="bg-stone-50/50 text-stone-500 border-b border-stone-100 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-4">Poster</th>
                      <th className="p-4">Nama Event</th>
                      <th className="p-4">Waktu</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {loadingData ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-stone-400 font-medium animate-pulse">
                          Sinkronisasi data master agenda...
                        </td>
                      </tr>
                    ) : events.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-stone-400 italic">
                          Belum ada jadwal acara atau event yang terdaftar.
                        </td>
                      </tr>
                    ) : (
                      events.map((item) => (
                        <tr key={item.id} className="hover:bg-amber-50/20 transition-colors">
                          <td className="p-4">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img 
                              src={item.imageUrl && item.imageUrl.trim() !== "" ? item.imageUrl : "https://placehold.co/150?text=No+Poster"} 
                              alt="poster-preview" 
                              className="h-10 w-10 object-cover bg-stone-100 rounded-lg border border-stone-200" 
                              onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/150?text=No+Poster'; }} 
                            />
                          </td>
                          <td className="p-4 font-bold text-stone-900 max-w-[150px] truncate">{item.title}</td>
                          <td className="p-4 font-mono text-amber-700 font-semibold">{item.date.replace("T", " ")}</td>
                          <td className="p-4 text-center">
                            <button 
                              type="button" 
                              onClick={() => handleToggleStatus(item.id, item.isActive)} 
                              className={`px-3 py-0.5 text-[10px] font-bold rounded-full border transition-all ${
                                item.isActive 
                                  ? "bg-green-50 text-green-700 border-green-200/60" 
                                  : "bg-stone-100 text-stone-500 border-stone-200"
                              }`}
                            >
                              {item.isActive ? "Aktif" : "Nonaktif"}
                            </button>
                          </td>
                          <td className="p-4 text-right space-x-4 font-semibold">
                            <button 
                              type="button" 
                              onClick={() => handleEditClick(item)} 
                              className="text-amber-600 hover:text-amber-800 transition-colors"
                            >
                              Edit
                            </button>
                            <button 
                              type="button" 
                              onClick={() => handleDeleteEvent(item.id)} 
                              className="text-stone-400 hover:text-red-600 transition-colors"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}