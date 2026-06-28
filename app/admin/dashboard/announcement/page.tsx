// src/app/admin/dashboard/announcement/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, getDocs, doc, setDoc, deleteDoc, updateDoc } from "firebase/firestore";
import Sidebar from "@/components/Sidebar";
import Swal from "sweetalert2";

interface AnnounItem {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  isActive: boolean;
  createdAt?: any;
}

export default function AdminAnnouncementCRUDPage() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  const [announcements, setAnnouncements] = useState<AnnounItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Form States
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [saving, setSaving] = useState(false);

  // -------------------------------------------------------------
  // 🛡️ PROTEKSI FORM: Peringatan jika admin keluar saat form terisi
  // -------------------------------------------------------------
  const isFormDirty = title.trim() !== "" || content.trim() !== "" || imageUrl.trim() !== "";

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

  const fetchAnnouncements = async () => {
    setLoadingData(true);
    try {
      const q = query(collection(db, "announcements"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const items: AnnounItem[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        items.push({
          id: doc.id,
          title: data.title || "",
          content: data.content || "",
          imageUrl: data.imageUrl || "",
          isActive: data.isActive !== undefined ? data.isActive : true,
        });
      });
      setAnnouncements(items);
    } catch (error) {
      console.error("Gagal mengambil data pengumuman:", error);
    } finally { // <--- Sudah diperbaiki total di sini dari "military finally" menjadi "finally"
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user && role === "admin") {
      fetchAnnouncements();
    }
  }, [user, role]);

  // -------------------------------------------------------------
  // 💾 PROSES SIMPAN: SweetAlert2 Konfirmasi & Toast Berhasil
  // -------------------------------------------------------------
  const handleSaveAnnoun = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = await Swal.fire({
      title: "Rilis Pengumuman?",
      text: "Pastikan materi pengumuman resmi yang akan diterbitkan sudah valid.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d97706",
      cancelButtonColor: "#78716c",
      confirmButtonText: "Ya, Terbitkan",
      cancelButtonText: "Batal",
      background: "#fafaf9",
      color: "#1c1917"
    });

    if (!result.isConfirmed) return;

    setSaving(true);
    try {
      const docRef = currentId ? doc(db, "announcements", currentId) : doc(collection(db, "announcements"));
      
      const payload = {
        title: title.trim(),
        content: content.trim(),
        imageUrl: imageUrl.trim(),
        isActive,
        updatedAt: new Date(),
        ...(currentId ? {} : { createdAt: new Date() })
      };

      await setDoc(docRef, payload, { merge: true });

      Swal.fire({
        icon: "success",
        title: currentId ? "Pengumuman Diperbarui" : "Pengumuman Diterbitkan",
        text: currentId ? "Maklumat resmi berhasil diperbarui di sistem." : "Maklumat baru berhasil dipublikasikan.",
        timer: 3000,
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });

      resetForm();
      fetchAnnouncements();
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
  const handleDeleteAnnoun = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus Pengumuman?",
      text: "Data maklumat yang dihapus tidak dapat dikembalikan ke publik.",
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
      await deleteDoc(doc(db, "announcements", id));
      
      Swal.fire({
        icon: "success",
        title: "Terhapus",
        text: "Pengumuman berhasil disingkirkan dari database.",
        timer: 2000,
        showConfirmButton: false,
        background: "#fafaf9"
      });

      fetchAnnouncements();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Aksi Gagal",
        text: "Gagal menghapus arsip pengumuman.",
        confirmButtonColor: "#78716c",
        background: "#fafaf9"
      });
    }
  };

  // Switch Toggle Status Langsung Beri Feedback Toast Pojok Layar
  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const docRef = doc(db, "announcements", id);
      await updateDoc(docRef, { isActive: !currentStatus });
      setAnnouncements(prev => prev.map(item => item.id === id ? { ...item, isActive: !currentStatus } : item));
      
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `Pengumuman diatur sebagai ${!currentStatus ? "Aktif" : "Draft"}`,
        showConfirmButton: false,
        timer: 2000,
        background: "#fafaf9"
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditClick = (item: AnnounItem) => {
    setCurrentId(item.id);
    setTitle(item.title);
    setContent(item.content);
    setImageUrl(item.imageUrl);
    setIsActive(item.isActive);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setCurrentId(null);
    setTitle("");
    setContent("");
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
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Announcements Management
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Terbitkan maklumat internal, pengumuman jadwal maintenance, rilis fitur, atau berita resmi organisasi ke aplikasi client.
            </p>
          </div>

          {/* GRID UTAMA RESPONSIVE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* PANEL FORM INPUT */}
            <form onSubmit={handleSaveAnnoun} className="lg:col-span-5 bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs h-fit space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                <h3 className="font-bold text-xs uppercase tracking-wider text-stone-400">
                  {currentId ? "Mode Modifikasi" : "Buat Maklumat"}
                </h3>
                {currentId && (
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-medium">Active Edit</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Judul Pengumuman</label>
                <input 
                  type="text" 
                  required 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="Contoh: Pembaruan Infrastruktur Server"
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">URL Gambar Sampul (Opsional)</label>
                <input 
                  type="url" 
                  value={imageUrl} 
                  onChange={(e) => setImageUrl(e.target.value)} 
                  placeholder="https://domain.com/banner-pengumuman.jpg"
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Detail Isi Konten</label>
                <textarea 
                  rows={6} 
                  required 
                  value={content} 
                  onChange={(e) => setContent(e.target.value)} 
                  placeholder="Tuliskan rincian maklumat resmi secara detail di sini..."
                  className="w-full p-3 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors resize-none leading-relaxed" 
                />
              </div>

              {/* TOGGLE SWITCH STATUS PUBLIKASI */}
              <div className="flex items-center justify-between bg-stone-50 border border-stone-100 p-3 rounded-lg w-full">
                <span className="text-xs font-medium text-stone-700">Terbitkan Sekarang (Aktif)</span>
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
                  {saving ? "Memproses..." : currentId ? "Perbarui" : "Terbitkan"}
                </button>
              </div>
            </form>

            {/* TABEL DATABASE */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-amber-200/30 overflow-hidden shadow-xs h-fit">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[520px]">
                  <thead>
                    <tr className="bg-stone-50 text-stone-500 border-b border-stone-100 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-4">Judul Maklumat</th>
                      <th className="p-4 w-5/12">Isi Ringkasan</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {loadingData ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-stone-400 font-medium animate-pulse">
                          Sinkronisasi data master pengumuman...
                        </td>
                      </tr>
                    ) : announcements.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-stone-400 italic">
                          Belum ada pengumuman resmi yang tercatat.
                        </td>
                      </tr>
                    ) : (
                      announcements.map((item) => (
                        <tr key={item.id} className="hover:bg-amber-50/20 transition-colors">
                          <td className="p-4 font-bold text-stone-900 truncate max-w-[150px]">
                            {item.title}
                          </td>
                          <td className="p-4 text-stone-400 truncate max-w-[200px]">
                            {item.content}
                          </td>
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
                              {item.isActive ? "Aktif" : "Draft"}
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
                              onClick={() => handleDeleteAnnoun(item.id)} 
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