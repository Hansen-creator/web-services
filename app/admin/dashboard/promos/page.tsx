// src/app/admin/dashboard/promos/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, getDocs, doc, setDoc, deleteDoc } from "firebase/firestore";
import Sidebar from "@/components/Sidebar";
import Swal from "sweetalert2";

interface PromoItem {
  id: string;
  promoCode: string;
  description: string;
  validUntil: string;
}

export default function CentralizedPromosDashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Form States
  const [currentPromoId, setCurrentPromoId] = useState<string | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [promoDesc, setPromoDesc] = useState("");
  const [validUntil, setValidUntil] = useState("");

  const [saving, setSaving] = useState(false);

  // -------------------------------------------------------------
  // 🛡️ PROTEKSI FORM: Peringatan jika admin keluar saat form terisi
  // -------------------------------------------------------------
  const isFormDirty = promoCode.trim() !== "" || promoDesc.trim() !== "" || validUntil !== "";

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
      if (!user || role !== "admin") router.push("/admin/login");
    }
  }, [user, role, authLoading, router]);

  const fetchPromos = async () => {
    setLoadingData(true);
    try {
      const q = query(collection(db, "promos"), orderBy("validUntil", "asc"));
      const querySnapshot = await getDocs(q);
      const items: PromoItem[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        items.push({
          id: doc.id,
          promoCode: data.promoCode || "",
          description: data.description || "",
          validUntil: data.validUntil || "",
        });
      });
      setPromos(items);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user && role === "admin") fetchPromos();
  }, [user, role]);

  // -------------------------------------------------------------
  // 💾 PROSES SIMPAN: SweetAlert2 Konfirmasi & Toast Berhasil
  // -------------------------------------------------------------
  const handleSavePromo = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = await Swal.fire({
      title: "Simpan Kupon Promo?",
      text: "Pastikan parameter kode dan masa berlaku kupon sudah sesuai strategi pasar.",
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
      const docRef = currentPromoId ? doc(db, "promos", currentPromoId) : doc(collection(db, "promos"));
      await setDoc(docRef, {
        promoCode: promoCode.trim().toUpperCase(),
        description: promoDesc.trim(),
        validUntil: validUntil,
        updatedAt: new Date(),
      }, { merge: true });

      Swal.fire({
        icon: "success",
        title: currentPromoId ? "Kupon Diperbarui" : "Kupon Diterbitkan",
        text: currentPromoId ? "Perubahan data kupon global berhasil disimpan." : "Kupon global baru siap dipasangkan pada paket layanan.",
        timer: 3000,
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });

      resetForm();
      fetchPromos();
    } catch {
      Swal.fire({
        icon: "error",
        title: "Gagal Mengarsipkan",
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
  const handleDeletePromo = async (id: string) => {
    const result = await Swal.fire({
      title: "Eliminasi Kupon Global?",
      text: "Kupon ini akan dicabut secara permanen dari seluruh paket manajemen layanan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#78716c",
      confirmButtonText: "Ya, Hapus Permanen",
      cancelButtonText: "Batal",
      background: "#fafaf9"
    });

    if (!result.isConfirmed) return;

    try {
      await deleteDoc(doc(db, "promos", id));
      
      Swal.fire({
        icon: "success",
        title: "Kupon Dihapus",
        text: "Data kupon berhasil disingkirkan dari sistem.",
        timer: 2000,
        showConfirmButton: false,
        background: "#fafaf9"
      });

      fetchPromos();
    } catch {
      Swal.fire({
        icon: "error",
        title: "Aksi Gagal",
        text: "Gagal menghapus entitas data kupon.",
        confirmButtonColor: "#78716c",
        background: "#fafaf9"
      });
    }
  };

  const resetForm = () => {
    setCurrentPromoId(null);
    setPromoCode("");
    setPromoDesc("");
    setValidUntil("");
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
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-3.012 3.012c0 1.664 1.348 3.012 3.012 3.012a3 3 0 003.011-3.012c0-1.664-1.347-3.012-3.011-3.012zm0 0V3.53a3 3 0 013-3h.008a3 3 0 013 3v12.592a3 3 0 01-3 3h-.008a3 3 0 01-3-3z" />
              </svg>
              Centralized Promos Hub
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Pusat penerbitan kupon komersial. Kupon yang dibuat di sini otomatis terintegrasi ke seluruh ekosistem produk digital WS System.
            </p>
          </div>

          {/* GRID UTAMA RESPONSIVE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* PANEL FORM INPUT */}
            <form onSubmit={handleSavePromo} className="lg:col-span-5 bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs h-fit space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                <h3 className="font-bold text-xs uppercase tracking-wider text-stone-400">
                  {currentPromoId ? "Mode Modifikasi" : "Penerbitan Kupon"}
                </h3>
                {currentPromoId && (
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-medium">Active Edit</span>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Kode Promo</label>
                <input 
                  type="text" 
                  required 
                  value={promoCode} 
                  onChange={(e) => setPromoCode(e.target.value)} 
                  placeholder="Contoh: BUNDLEHEMAT"
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm font-mono uppercase tracking-wider text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Deskripsi Benefit</label>
                <input 
                  type="text" 
                  required 
                  value={promoDesc} 
                  onChange={(e) => setPromoDesc(e.target.value)} 
                  placeholder="Contoh: Potongan flat Rp 500.000"
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Batas Waktu Berlaku</label>
                <input 
                  type="datetime-local" 
                  required 
                  value={validUntil} 
                  onChange={(e) => setValidUntil(e.target.value)} 
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 transition-colors" 
                />
              </div>

              <div className="flex gap-2 pt-2">
                {currentPromoId && (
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
                  {saving ? "Memproses..." : "Publish Kupon"}
                </button>
              </div>
            </form>

            {/* TABEL DATA PROMO */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-amber-200/30 overflow-hidden shadow-xs h-fit">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[520px]">
                  <thead>
                    <tr className="bg-stone-50 text-stone-500 border-b border-stone-100 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-4">Kode Kupon</th>
                      <th className="p-4">Keterangan Benefit</th>
                      <th className="p-4">Masa Berlaku</th>
                      <th className="p-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {loadingData ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-stone-400 font-medium animate-pulse">
                          Sinkronisasi data master promo...
                        </td>
                      </tr>
                    ) : promos.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-stone-400 italic">
                          Belum ada kupon global yang aktif ditemukannya.
                        </td>
                      </tr>
                    ) : (
                      promos.map((p) => (
                        <tr key={p.id} className="hover:bg-amber-50/20 transition-colors">
                          <td className="p-4 font-mono font-black text-amber-700 tracking-wider text-sm">
                            {p.promoCode}
                          </td>
                          <td className="p-4 text-stone-700 font-medium">
                            {p.description}
                          </td>
                          <td className="p-4 font-mono text-stone-500 text-[11px]">
                            {p.validUntil.replace("T", " ")}
                          </td>
                          <td className="p-4 text-right space-x-4 font-semibold">
                            <button 
                              type="button" 
                              onClick={() => { 
                                setCurrentPromoId(p.id); 
                                setPromoCode(p.promoCode); 
                                setPromoDesc(p.description); 
                                setValidUntil(p.validUntil); 
                              }} 
                              className="text-amber-600 hover:text-amber-800 transition-colors"
                            >
                              Edit
                            </button>
                            <button 
                              type="button" 
                              onClick={() => handleDeletePromo(p.id)} 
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