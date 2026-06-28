// src/app/admin/dashboard/web-development/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, getDocs, doc, setDoc, deleteDoc, updateDoc } from "firebase/firestore";
import Sidebar from "@/components/Sidebar";
import Swal from "sweetalert2";

interface PackageItem {
  id: string;
  name: string;
  features: string;
  assignedPromoId: string;
  isActive: boolean;
}

interface PromoItem {
  id: string;
  promoCode: string;
  description: string;
}

export default function AdminWebDevelopmentDashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Form States
  const [pkgId, setPkgId] = useState<string | null>(null);
  const [pkgName, setPkgName] = useState("");
  const [pkgFeatures, setPkgFeatures] = useState("");
  const [assignedPromo, setAssignedPromo] = useState("");
  const [pkgIsActive, setPkgIsActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: "", isError: false });

  // -------------------------------------------------------------
  // 🛡️ PROTEKSI FORM: Peringatan jika admin keluar saat form terisi
  // -------------------------------------------------------------
  const isFormDirty = pkgName.trim() !== "" || pkgFeatures.trim() !== "" || assignedPromo !== "";

  useEffect(() => {
    // Catatan: browser membatasi kustomisasi teks pada event 'beforeunload' demi keamanan, 
    // namun sistem ini tetap wajib dipasang agar tab tidak sengaja tertutup.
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

  // Hak Akses Validasi Admin
  useEffect(() => {
    if (!authLoading && role !== null) {
      if (!user || role !== "admin") router.push("/admin/login");
    }
  }, [user, role, authLoading, router]);

  const syncDatabase = async () => {
    setLoadingData(true);
    try {
      const snapPkgs = await getDocs(query(collection(db, "packages"), orderBy("name", "asc")));
      const pkgList: PackageItem[] = [];
      snapPkgs.forEach((d) => {
        const data = d.data();
        pkgList.push({
          id: d.id,
          name: data.name || "",
          features: data.features || "",
          assignedPromoId: data.assignedPromoId || "",
          isActive: data.isActive !== undefined ? data.isActive : true,
        });
      });
      setPackages(pkgList);

      const snapPromos = await getDocs(collection(db, "promos"));
      const promoList: PromoItem[] = [];
      snapPromos.forEach((d) => {
        const data = d.data();
        promoList.push({ id: d.id, promoCode: data.promoCode || "", description: data.description || "" });
      });
      setPromos(promoList);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user && role === "admin") syncDatabase();
  }, [user, role]);

  // -------------------------------------------------------------
  // 💾 PROSES SIMPAN: SweetAlert2 Konfirmasi & Toast Berhasil
  // -------------------------------------------------------------
  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();

    // SweetAlert2 Tampilan Konfirmasi Kustom (Tema Minimalis Emas)
    const result = await Swal.fire({
      title: "Simpan Konfigurasi?",
      text: "Pastikan data paket yang Anda masukkan sudah benar.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d97706", // Warna Amber/Emas
      cancelButtonColor: "#78716c",  // Warna Stone/Abu-abu minimalis
      confirmButtonText: "Ya, Simpan",
      cancelButtonText: "Batal",
      background: "#fafaf9",         // Mengikuti warna stone-50 dashboard
      color: "#1c1917"
    });

    if (!result.isConfirmed) return;

    setSaving(true);
    try {
      const ref = pkgId ? doc(db, "packages", pkgId) : doc(collection(db, "packages"));
      await setDoc(ref, {
        name: pkgName.trim(),
        features: pkgFeatures.trim(),
        assignedPromoId: assignedPromo,
        isActive: pkgIsActive,
      }, { merge: true });
      
      // Notifikasi Sukses Menggunakan Toast Ringan SweetAlert2
      Swal.fire({
        icon: "success",
        title: "Berhasil Disimpan",
        text: "Paket Web Development berhasil diperbarui.",
        timer: 3000,
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });

      resetPkgForm();
      syncDatabase();
    } catch {
      Swal.fire({
        icon: "error",
        title: "Gagal Menyimpan",
        text: "Terjadi kesalahan sistem saat menghubungi database.",
        confirmButtonColor: "#78716c",
        background: "#fafaf9"
      });
    } finally {
      setSaving(false);
    }
  };

  // Switch Toggle Status Langsung Beri Feedback Toast Pojok Layar
  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, "packages", id), { isActive: !currentStatus });
      setPackages(prev => prev.map(item => item.id === id ? { ...item, isActive: !currentStatus } : item));
      
      // Toast Pojok Kanan Atas yang Tidak Mengganggu Alur Kerja
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `Status paket diubah menjadi ${!currentStatus ? "Aktif" : "Nonaktif"}`,
        showConfirmButton: false,
        timer: 2000,
        background: "#fafaf9"
      });
    } catch (error) {
      console.error(error);
    }
  };

  // SweetAlert2 Konfirmasi Hapus
  const handleDeletePkg = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus Paket Ini?",
      text: "Data yang dihapus tidak dapat dikembalikan secara instan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626", // Merah untuk aksi destruktif
      cancelButtonColor: "#78716c",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      background: "#fafaf9"
    });

    if (result.isConfirmed) {
      await deleteDoc(doc(db, "packages", id));
      
      Swal.fire({
        icon: "success",
        title: "Terhapus",
        text: "Paket berhasil disingkirkan dari database.",
        timer: 2000,
        showConfirmButton: false,
        background: "#fafaf9"
      });

      syncDatabase();
    }
  };

  const resetPkgForm = () => {
    setPkgId(null);
    setPkgName("");
    setPkgFeatures("");
    setAssignedPromo("");
    setPkgIsActive(true);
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
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" />
              </svg>
              Web Development Services
            </h1>
            <p className="text-xs text-stone-500 mt-1">Kelola paket penawaran dan integrasi promo khusus klien.</p>
          </div>
          
          {/* GRID UTAMA RESPONSIVE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* PANEL FORM INPUT */}
            <form onSubmit={handleSavePackage} className="lg:col-span-5 bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs h-fit space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                <h3 className="font-bold text-xs uppercase tracking-wider text-stone-400">
                  {pkgId ? "Mode Modifikasi" : "Buat Paket Baru"}
                </h3>
                {pkgId && (
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-medium">Editing</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Nama Paket</label>
                <input 
                  type="text" 
                  required 
                  value={pkgName} 
                  onChange={(e) => setPkgName(e.target.value)} 
                  placeholder="Contoh: Premium Enterprise"
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Daftar Fitur (Satu baris satu fitur)</label>
                <textarea 
                  rows={5} 
                  required 
                  value={pkgFeatures} 
                  onChange={(e) => setPkgFeatures(e.target.value)} 
                  placeholder="Gunakan enter untuk membuat baris baru..."
                  className="w-full p-3 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors resize-none leading-relaxed" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Tautkan Promo Global</label>
                <div className="relative">
                  <select 
                    value={assignedPromo} 
                    onChange={(e) => setAssignedPromo(e.target.value)} 
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 appearance-none transition-colors"
                  >
                    <option value="">Tanpa Potongan Promo</option>
                    {promos.map(p => (
                      <option key={p.id} value={p.id} className="text-stone-900">
                        {p.promoCode} — {p.description}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* TOGGLE SWITCH STATUS PUBLIKASI */}
              <div className="flex items-center justify-between bg-stone-50 border border-stone-100 p-3 rounded-lg w-full">
                <span className="text-xs font-medium text-stone-700">Publikasikan ke Klien</span>
                <button
                  type="button"
                  onClick={() => setPkgIsActive(!pkgIsActive)}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    pkgIsActive ? "bg-amber-500" : "bg-stone-200"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      pkgIsActive ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex gap-2 pt-2">
                {pkgId && (
                  <button 
                    type="button" 
                    onClick={resetPkgForm} 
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
                  {saving ? "Memproses..." : "Simpan Konfigurasi"}
                </button>
              </div>
            </form>

            {/* TABEL DATA PAKET */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-amber-200/30 overflow-hidden shadow-xs h-fit">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[500px]">
                  <thead>
                    <tr className="bg-stone-50 text-stone-500 border-b border-stone-100 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-4">Nama Paket</th>
                      <th className="p-4">Kode Promo</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {packages.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-stone-400 italic">
                          Belum ada data paket yang tersimpan.
                        </td>
                      </tr>
                    ) : (
                      packages.map(p => (
                        <tr key={p.id} className="hover:bg-amber-50/20 transition-colors">
                          <td className="p-4 font-bold text-stone-900">{p.name}</td>
                          <td className="p-4">
                            {promos.find(pr => pr.id === p.assignedPromoId)?.promoCode ? (
                              <span className="bg-amber-50 text-amber-800 border border-amber-200/50 px-2 py-0.5 rounded font-mono font-bold text-[10px] tracking-wide">
                                {promos.find(pr => pr.id === p.assignedPromoId)?.promoCode}
                              </span>
                            ) : (
                              <span className="text-stone-400 font-normal italic">Tidak Ada</span>
                            )}
                          </td>
                          <td className="p-4 text-center">
                            <button 
                              type="button" 
                              onClick={() => handleToggleStatus(p.id, p.isActive)} 
                              className={`px-3 py-0.5 text-[10px] font-bold rounded-full border transition-all ${
                                p.isActive 
                                  ? "bg-green-50 text-green-700 border-green-200/60" 
                                  : "bg-stone-100 text-stone-500 border-stone-200"
                              }`}
                            >
                              {p.isActive ? "Aktif" : "Nonaktif"}
                            </button>
                          </td>
                          <td className="p-4 text-right space-x-4 font-semibold">
                            <button 
                              type="button" 
                              onClick={() => { 
                                setPkgId(p.id); 
                                setPkgName(p.name); 
                                setPkgFeatures(p.features); 
                                setAssignedPromo(p.assignedPromoId); 
                                setPkgIsActive(p.isActive); 
                              }} 
                              className="text-amber-600 hover:text-amber-800 transition-colors"
                            >
                              Edit
                            </button>
                            <button 
                              type="button" 
                              onClick={() => handleDeletePkg(p.id)} 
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