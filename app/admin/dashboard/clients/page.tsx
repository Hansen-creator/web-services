// src/app/admin/dashboard/clients/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, getDocs, doc, setDoc, deleteDoc, updateDoc } from "firebase/firestore";
import Sidebar from "@/components/Sidebar";
import Swal from "sweetalert2";

interface ClientItem {
  id: string;
  name: string;
  description: string;
  logoUrl: string;
  address: string;
  agreementUrl: string;
  isActive: boolean;
}

export default function AdminClientsCRUDPage() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  const [clients, setClients] = useState<ClientItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Form States
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [address, setAddress] = useState("");
  const [agreementUrl, setAgreementUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  
  // State untuk Modal Detail View
  const [selectedClient, setSelectedClient] = useState<ClientItem | null>(null);

  const [saving, setSaving] = useState(false);

  // -------------------------------------------------------------
  // 🛡️ PROTEKSI FORM: Peringatan jika admin keluar saat form terisi
  // -------------------------------------------------------------
  const isFormDirty = name.trim() !== "" || description.trim() !== "" || logoUrl.trim() !== "" || address.trim() !== "" || agreementUrl.trim() !== "";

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

  const fetchClients = async () => {
    setLoadingData(true);
    try {
      const q = query(collection(db, "clients"), orderBy("name", "asc"));
      const querySnapshot = await getDocs(q);
      const items: ClientItem[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        items.push({
          id: doc.id,
          name: data.name || "",
          description: data.description || "",
          logoUrl: data.logoUrl || "",
          address: data.address || "",
          agreementUrl: data.agreementUrl || "",
          isActive: data.isActive !== undefined ? data.isActive : true,
        });
      });
      setClients(items);
    } catch (error) {
      console.error("Gagal mengambil data klien:", error);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user && role === "admin") {
      fetchClients();
    }
  }, [user, role]);

  // -------------------------------------------------------------
  // 💾 PROSES SIMPAN: SweetAlert2 Konfirmasi & Toast Berhasil
  // -------------------------------------------------------------
  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = await Swal.fire({
      title: "Simpan Data Mitra?",
      text: "Pastikan seluruh informasi profil berkas kerja sama klien sudah valid.",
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
      const docRef = currentId ? doc(db, "clients", currentId) : doc(collection(db, "clients"));
      
      await setDoc(docRef, {
        name: name.trim(),
        description: description.trim(),
        logoUrl: logoUrl.trim(),
        address: address.trim(),
        agreementUrl: agreementUrl.trim(),
        isActive,
        updatedAt: new Date(),
      }, { merge: true });

      Swal.fire({
        icon: "success",
        title: currentId ? "Profil Diperbarui" : "Mitra Ditambahkan",
        text: currentId ? "Data profil korporasi mitra berhasil diperbarui." : "Kemitraan bisnis baru sukses tercatat di ekosistem.",
        timer: 3000,
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });

      resetForm();
      fetchClients();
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
  const handleDeleteClient = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus Data Klien?",
      text: "Arsip kemitraan ini akan dihapus secara permanen dari basis data administrasi.",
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
      await deleteDoc(doc(db, "clients", id));
      
      Swal.fire({
        icon: "success",
        title: "Terhapus",
        text: "Arsip data korporasi klien berhasil disingkirkan.",
        timer: 2000,
        showConfirmButton: false,
        background: "#fafaf9"
      });

      fetchClients();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Aksi Gagal",
        text: "Gagal memproses penghapusan entitas data.",
        confirmButtonColor: "#78716c",
        background: "#fafaf9"
      });
    }
  };

  // Switch Toggle Status Langsung Beri Feedback Toast Pojok Layar
  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const docRef = doc(db, "clients", id);
      await updateDoc(docRef, { isActive: !currentStatus });
      setClients(prev => prev.map(item => item.id === id ? { ...item, isActive: !currentStatus } : item));
      
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `Mitra diatur sebagai ${!currentStatus ? "Aktif" : "Nonaktif"}`,
        showConfirmButton: false,
        timer: 2000,
        background: "#fafaf9"
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditClick = (item: ClientItem) => {
    setCurrentId(item.id);
    setName(item.name);
    setDescription(item.description);
    setLogoUrl(item.logoUrl);
    setAddress(item.address);
    setAgreementUrl(item.agreementUrl);
    setIsActive(item.isActive);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setCurrentId(null);
    setName("");
    setDescription("");
    setLogoUrl("");
    setAddress("");
    setAgreementUrl("");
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
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
              </svg>
              Corporate Clients Hub
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Manajemen repositori data relasi kerja sama, dokumen legalitas formal MoU/MoA, alamat kantor pusat, beserta logistik profil ekosistem klien.
            </p>
          </div>

          {/* GRID UTAMA RESPONSIVE */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* PANEL FORM INPUT MITRA KLIEN */}
            <form onSubmit={handleSaveClient} className="lg:col-span-5 bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs h-fit space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                <h3 className="font-bold text-xs uppercase tracking-wider text-stone-400">
                  {currentId ? "Modifikasi Profil Mitra" : "Registrasi Klien"}
                </h3>
                {currentId && (
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-medium">Active Edit</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Nama Perusahaan</label>
                  <input 
                    type="text" 
                    required 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    placeholder="Contoh: PT Techno Asia"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Logo URL</label>
                  <input 
                    type="url" 
                    required 
                    value={logoUrl} 
                    onChange={(e) => setLogoUrl(e.target.value)} 
                    placeholder="https://domain.com/logo.png"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Alamat Head Office</label>
                  <input 
                    type="text" 
                    required 
                    value={address} 
                    onChange={(e) => setAddress(e.target.value)} 
                    placeholder="Kota, Wilayah Regional"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Tautan Dokumen Perjanjian</label>
                  <input 
                    type="url" 
                    required 
                    value={agreementUrl} 
                    onChange={(e) => setAgreementUrl(e.target.value)} 
                    placeholder="Tautan PDF Cloud / Drive"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Deskripsi & Ruang Lingkup Proyek</label>
                <textarea 
                  rows={3} 
                  required 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)} 
                  placeholder="Deskripsikan rincian integrasi platform, modul kontrak kerja, atau lingkup kemitraan korporasi..."
                  className="w-full p-3 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors resize-none leading-relaxed" 
                />
              </div>

              {/* TOGGLE SWITCH STATUS MITRA */}
              <div className="flex items-center justify-between bg-stone-50 border border-stone-100 p-3 rounded-lg w-full">
                <span className="text-xs font-medium text-stone-700">Mitra Aktif (Tampilkan di Klien)</span>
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
                  {saving ? "Memproses..." : "Simpan Konten"}
                </button>
              </div>
            </form>

            {/* TABEL LIST KLIEN ADMIN */}
            <div className="lg:col-span-7 bg-white rounded-xl border border-amber-200/30 overflow-hidden shadow-xs h-fit">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[500px]">
                  <thead>
                    <tr className="bg-stone-50 text-stone-500 border-b border-stone-100 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-4">Logo</th>
                      <th className="p-4">Nama Perusahaan</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {loadingData ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-stone-400 font-medium animate-pulse">
                          Sinkronisasi data master kemitraan...
                        </td>
                      </tr>
                    ) : clients.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-stone-400 italic">
                          Belum ada badan usaha mitra yang terdaftar.
                        </td>
                      </tr>
                    ) : (
                      clients.map((item) => (
                        <tr key={item.id} className="hover:bg-amber-50/20 transition-colors">
                          <td className="p-4">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img 
                              src={item.logoUrl && item.logoUrl.trim() !== "" ? item.logoUrl : "https://placehold.co/150?text=No+Logo"} 
                              alt="logo" 
                              className="h-9 w-14 object-contain bg-stone-50 p-1 border border-stone-200 rounded" 
                              onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/150?text=No+Logo'; }}
                            />
                          </td>
                          <td className="p-4 font-bold text-stone-900 max-w-[180px] truncate">{item.name}</td>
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
                          <td className="p-4 text-right space-x-3 font-semibold">
                            <button 
                              type="button" 
                              onClick={() => setSelectedClient(item)} 
                              className="text-stone-500 hover:text-stone-900 bg-stone-100 px-2 py-1 rounded text-[11px] transition-colors"
                            >
                              Detail
                            </button>
                            <button 
                              type="button" 
                              onClick={() => handleEditClick(item)} 
                              className="text-amber-600 hover:text-amber-800 transition-colors"
                            >
                              Edit
                            </button>
                            <button 
                              type="button" 
                              onClick={() => handleDeleteClient(item.id)} 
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

      {/* MODAL LIGHTBOX: ACTION DETAIL VIEW */}
      {selectedClient && (
        <div className="fixed inset-0 bg-stone-950/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 transition-opacity animate-fadeIn">
          <div className="bg-white rounded-xl border border-amber-200/30 max-w-md w-full overflow-hidden shadow-xl animate-scaleIn">
            <div className="p-5 border-b border-stone-100 flex justify-between items-center">
              <h3 className="font-bold text-base text-stone-950 tracking-tight">Detail Informasi Perusahaan</h3>
              <button 
                onClick={() => setSelectedClient(null)} 
                className="text-stone-400 hover:text-stone-600 transition-colors text-sm focus:outline-none"
              >
                ✕
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs text-stone-600">
              <div className="flex justify-center bg-stone-50 p-4 rounded-xl border border-dashed border-stone-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={selectedClient.logoUrl && selectedClient.logoUrl.trim() !== "" ? selectedClient.logoUrl : "https://placehold.co/150?text=No+Logo"} 
                  alt="logo-detail" 
                  className="h-14 w-28 object-contain" 
                  onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/150?text=No+Logo'; }}
                />
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">Nama Perusahaan</span>
                <p className="text-sm font-bold text-stone-900 mt-0.5">{selectedClient.name}</p>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">Alamat Lengkap</span>
                <p className="mt-0.5 leading-relaxed text-stone-700">{selectedClient.address || "-"}</p>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">Deskripsi Ringkas Kerja Sama</span>
                <p className="mt-0.5 leading-relaxed text-stone-700 whitespace-pre-wrap">{selectedClient.description}</p>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">Berkas Perjanjian Kontrak MoA / MoU</span>
                {selectedClient.agreementUrl ? (
                  <a 
                    href={selectedClient.agreementUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-flex items-center text-[11px] font-semibold text-amber-700 hover:text-amber-800 mt-1.5 bg-amber-50 border border-amber-200/50 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    Buka Dokumen Kerja Sama ↗
                  </a>
                ) : (
                  <p className="text-stone-400 mt-0.5 italic">Tidak ada lampiran berkas digital.</p>
                )}
              </div>
            </div>
            <div className="p-4 bg-stone-50 border-t border-stone-100 flex justify-end">
              <button 
                onClick={() => setSelectedClient(null)} 
                className="px-4 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all"
              >
                Tutup Tampilan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}