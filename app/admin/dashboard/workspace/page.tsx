// src/app/admin/dashboard/workspace/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs, query, orderBy, deleteDoc, doc, Timestamp } from "firebase/firestore";
import Sidebar from "@/components/Sidebar";
import Swal from "sweetalert2";

interface WorkspaceLink {
  id: string;
  title: string;
  url: string;
  category: string;
  addedBy: string;
  createdAt: string;
}

export default function AdminWorkspaceDashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  // State Data List
  const [links, setLinks] = useState<WorkspaceLink[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Form Input States
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState("Dokumentasi");
  const [submitting, setSubmitting] = useState(false);

  // -------------------------------------------------------------
  // 🛡️ PROTEKSI FORM: Peringatan jika admin keluar saat form terisi
  // -------------------------------------------------------------
  const isFormDirty = title.trim() !== "" || url.trim() !== "";

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isFormDirty) {
        e.preventDefault();
        e.returnValue = "Pekerjaan Anda belum disimpan. Apakah Anda yakin ingin keluar?";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isFormDirty]);

  // Proteksi Autentikasi Admin
  useEffect(() => {
    if (!authLoading && role !== null) {
      if (!user || role !== "admin") router.push("/admin/login");
    }
  }, [user, role, authLoading, router]);

  // Mengambil Semua Link dari Koleksi 'workspaces'
  const fetchWorkspaceLinks = async () => {
    setLoadingData(true);
    try {
      const q = query(collection(db, "workspaces"), orderBy("createdAt", "desc"));
      const snap = await getDocs(q);
      const list: WorkspaceLink[] = [];
      
      snap.forEach((docSnap) => {
        const data = docSnap.data();
        let formattedDate = "-";
        
        if (data.createdAt) {
          formattedDate = data.createdAt instanceof Timestamp 
            ? data.createdAt.toDate().toLocaleDateString("id-ID") 
            : new Date(data.createdAt).toLocaleDateString("id-ID");
        }

        list.push({
          id: docSnap.id,
          title: data.title || "Untitled Link",
          url: data.url || "#",
          category: data.category || "Lainnya",
          addedBy: data.addedBy || "System",
          createdAt: formattedDate,
        });
      });
      
      setLinks(list);
    } catch (err) {
      console.error("Gagal memuat link workspace:", err);
    } finally { // <--- Kata 'military' pengganggu telah dihapus dengan aman dari sini
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user && role === "admin") {
      fetchWorkspaceLinks();
    }
  }, [user, role]);

  // -------------------------------------------------------------
  // 💾 PROSES SIMPAN: Validasi, SweetAlert2 Konfirmasi & Toast
  // -------------------------------------------------------------
  const handleSubmitLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) {
      Swal.fire({ icon: "error", title: "Sesi Kadaluwarsa", text: "Sesi login administrator tidak valid.", confirmButtonColor: "#78716c", background: "#fafaf9" });
      return;
    }

    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      Swal.fire({
        icon: "warning",
        title: "Protokol URL Salah",
        text: "Alamat tautan URL wajib diawali dengan sistem berkas http:// atau https://",
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });
      return;
    }

    const result = await Swal.fire({
      title: "Sematkan Tautan Kerja?",
      text: "Link pintasan koordinasi ini akan dipublikasikan ke Workspace internal tim.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d97706",
      cancelButtonColor: "#78716c",
      confirmButtonText: "Ya, Sematkan",
      cancelButtonText: "Batal",
      background: "#fafaf9",
      color: "#1c1917"
    });

    if (!result.isConfirmed) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, "workspaces"), {
        title: title.trim(),
        url: url.trim(),
        category: category,
        addedBy: user.email,
        createdAt: Timestamp.now(),
      });

      Swal.fire({
        icon: "success",
        title: "Tautan Disematkan",
        text: "Sukses menyematkan link koordinasi baru ke Workspace Hub.",
        timer: 3000,
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });

      setTitle("");
      setUrl("");
      setCategory("Dokumentasi");
      
      await fetchWorkspaceLinks();
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: "error", title: "Gagal Mengunggah", text: "Gagal menyimpan tautan kerja baru ke database.", confirmButtonColor: "#78716c", background: "#fafaf9" });
    } finally {
      setSubmitting(false);
    }
  };

  // -------------------------------------------------------------
  // 🗑专 PROSES HAPUS: SweetAlert2 Destruktif Konfirmasi
  // -------------------------------------------------------------
  const handleDeleteLink = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus Tautan Pintasan?",
      text: "Akses cepat berkas kerja tim pengembang ini akan dihapus permanen dari hub.",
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
      await deleteDoc(doc(db, "workspaces", id));
      setLinks((prev) => prev.filter((item) => item.id !== id));

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Tautan sukses dihapus",
        showConfirmButton: false,
        timer: 2000,
        background: "#fafaf9"
      });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Aksi Gagal", text: "Terjadi kendala saat menghapus tautan.", confirmButtonColor: "#78716c", background: "#fafaf9" });
    }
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
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25" />
              </svg>
              Workspace Hub & Shortcuts
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Pusat referensi koordinasi berkas kerja internal tim pengembang oleh Operator: <span className="text-amber-700 font-mono font-semibold">{user.email || ""}</span>
            </p>
          </div>

          {/* GRID UTAMA RESPONSIVE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* PANEL INPUT FORM */}
            <form onSubmit={handleSubmitLink} className="lg:col-span-4 bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs h-fit space-y-4">
              <div className="border-b border-stone-100 pb-2">
                <h3 className="font-bold text-xs uppercase tracking-wider text-stone-400">Sematkan Tautan Baru</h3>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Judul / Nama Aplikasi</label>
                <input 
                  type="text" 
                  required 
                  value={title || ""} 
                  onChange={(e) => setTitle(e.target.value)} 
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="Contoh: Repositori GitHub Utama"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Klasifikasi Kategori</label>
                <div className="relative">
                  <select
                    value={category || "Dokumentasi"}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 appearance-none transition-colors"
                  >
                    <option value="Dokumentasi" className="text-stone-900">Dokumentasi / Cloud Drive</option>
                    <option value="Repository" className="text-stone-900">Code Repository (GitHub)</option>
                    <option value="Desain" className="text-stone-900">UI/UX Desain (Figma)</option>
                    <option value="Project Management" className="text-stone-900">Manajemen Tugas (Trello)</option>
                    <option value="Lainnya" className="text-stone-900">Tautan Kustom Lainnya</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Alamat Tautan URL</label>
                <input 
                  type="url" 
                  required 
                  value={url || ""} 
                  onChange={(e) => setUrl(e.target.value)} 
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 font-mono transition-colors"
                  placeholder="https://github.com/..." 
                />
              </div>

              <button 
                type="submit" 
                disabled={submitting} 
                className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all disabled:opacity-50"
              >
                {submitting ? "Menyimpan Link..." : "Sematkan Tautan"}
              </button>
            </form>

            {/* TABEL LIST SHORTCUTS */}
            <div className="lg:col-span-8 bg-white rounded-xl border border-amber-200/30 overflow-hidden shadow-xs h-fit">
              {loadingData ? (
                <div className="p-12 text-center text-xs text-stone-400 font-medium animate-pulse">Menghubungkan pusat pintasan cloud...</div>
              ) : links.length === 0 ? (
                <div className="p-12 text-center text-xs text-stone-400 italic">Belum ada tautan internal tim yang disematkan ke dalam hub ini.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[550px]">
                    <thead>
                      <tr className="bg-stone-50 text-stone-500 border-b border-stone-100 font-bold uppercase tracking-wider text-[10px]">
                        <th className="p-4">Nama Aplikasi / Kategori</th>
                        <th className="p-4">Akses Tautan Luar</th>
                        <th className="p-4">Penyemat</th>
                        <th className="p-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {links.map((link) => (
                        <tr key={link.id} className="hover:bg-amber-50/20 transition-colors">
                          <td className="p-4 align-top space-y-1">
                            <div className="font-bold text-stone-900 text-sm tracking-tight">{link.title}</div>
                            <div className="text-[10px] text-stone-400 font-medium flex items-center gap-2">
                              <span className="bg-stone-100 border border-stone-200 text-stone-600 px-2 py-0.5 rounded">
                                {link.category}
                              </span>
                              <span className="font-mono">{link.createdAt}</span>
                            </div>
                          </td>
                          <td className="p-4 align-top font-mono text-amber-700 text-[11px] max-w-[220px] truncate">
                            <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:underline inline-flex items-center">
                              {link.url}
                              <svg className="w-3 h-3 ml-1 opacity-70" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                              </svg>
                            </a>
                          </td>
                          <td className="p-4 align-top text-stone-500 font-mono text-[11px]">
                            {link.addedBy ? link.addedBy.split("@")[0] : "System"}
                          </td>
                          <td className="p-4 align-top text-right font-semibold">
                            <button
                              type="button"
                              onClick={() => handleDeleteLink(link.id)}
                              className="text-stone-400 hover:text-red-600 transition-colors"
                            >
                              Hapus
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
        </div>
      </main>
    </div>
  );
}