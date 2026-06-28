// src/app/admin/dashboard/career/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, getDocs, doc, setDoc, deleteDoc, updateDoc } from "firebase/firestore";
import Sidebar from "@/components/Sidebar";
import Swal from "sweetalert2";

interface CareerItem {
  id: string;
  position: string;
  location: string;
  jobType: string;
  jobdesk: string;
  requirement: string;
  notes: string; 
  isActive: boolean;
}

interface LocationItem {
  id: string;
  name: string;
}

interface JobTypeItem {
  id: string;
  name: string;
}

interface ApplicantItem {
  id: string;
  careerId: string;
  appliedPosition: string;
  name: string;
  email: string;
  nik: string;
  address: string;
  driveUrl: string;
  createdAt: any;
  officeLocation: string;
  isRead: boolean; // Properti baru untuk status baca pelamar
}

export default function AdminCareerDashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  // State List Master Data
  const [careers, setCareers] = useState<CareerItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]); 
  const [jobTypes, setJobTypes] = useState<JobTypeItem[]>([]); 
  const [applicants, setApplicants] = useState<ApplicantItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [activeTab, setActiveTab] = useState<"jobs" | "applicants">("jobs");

  // State Filter & Pencarian Pelamar
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPosition, setFilterPosition] = useState("");
  const [filterLocation, setFilterFilterLocation] = useState(""); 
  const [filterReadStatus, setFilterReadStatus] = useState(""); // Filter baru berdasarkan status baca

  // State Form Lowongan
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [position, setPosition] = useState("");
  const [location, setLocation] = useState(""); 
  const [jobType, setJobType] = useState(""); 
  const [jobdesk, setJobdesk] = useState("");
  const [requirement, setRequirement] = useState("");
  const [notes, setNotes] = useState(""); 
  const [isActive, setIsActive] = useState(true);

  // State Form Tambah Lokasi & Kategori Baru
  const [newLocationName, setNewLocationName] = useState("");
  const [savingLocation, setSavingLocation] = useState(false);
  const [newJobTypeName, setNewJobTypeName] = useState("");
  const [savingJobType, setSavingJobType] = useState(false);

  const [saving, setSaving] = useState(false);

  // -------------------------------------------------------------
  // 🛡️ PROTEKSI FORM: Peringatan jika admin keluar saat form terisi
  // -------------------------------------------------------------
  const isFormDirty = position.trim() !== "" || jobdesk.trim() !== "" || requirement.trim() !== "" || notes.trim() !== "";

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

  // Proteksi Halaman Admin
  useEffect(() => {
    if (!authLoading && role !== null) {
      if (!user || role !== "admin") {
        router.push("/admin/login");
      }
    }
  }, [user, role, authLoading, router]);

  // Fetch Semua Data secara kolektif
  const fetchData = async () => {
    setLoadingData(true);
    try {
      // 1. Fetch Master Data Lokasi
      const snapLocs = await getDocs(query(collection(db, "locations"), orderBy("name", "asc")));
      const locList: LocationItem[] = [];
      snapLocs.forEach((docSnap) => {
        locList.push({ id: docSnap.id, name: docSnap.data().name || "" });
      });
      setLocations(locList);

      // 2. Fetch Master Data Kategori Pekerjaan
      const snapTypes = await getDocs(query(collection(db, "jobTypes"), orderBy("name", "asc")));
      const typeList: JobTypeItem[] = [];
      snapTypes.forEach((docSnap) => {
        typeList.push({ id: docSnap.id, name: docSnap.data().name || "" });
      });
      setJobTypes(typeList);

      // 3. Fetch Lowongan Kerja
      const qCareers = query(collection(db, "careers"), orderBy("createdAt", "desc"));
      const snapCareers = await getDocs(qCareers);
      const careerList: CareerItem[] = [];
      const careerMap: { [key: string]: string } = {}; 
      
      snapCareers.forEach((docSnap) => {
        const data = docSnap.data();
        careerList.push({
          id: docSnap.id,
          position: data.position || "",
          location: data.location || "",
          jobType: data.jobType || "",
          jobdesk: data.jobdesk || "",
          requirement: data.requirement || "",
          notes: data.notes || "", 
          isActive: data.isActive !== undefined ? data.isActive : true,
        });
        careerMap[docSnap.id] = data.location || "Pusat";
      });
      setCareers(careerList);

      // 4. Fetch Pelamar Masuk
      const qApplicants = query(collection(db, "applications"), orderBy("createdAt", "desc"));
      const snapApplicants = await getDocs(qApplicants);
      const applicantList: ApplicantItem[] = [];
      snapApplicants.forEach((docSnap) => {
        const data = docSnap.data();
        applicantList.push({
          id: docSnap.id,
          careerId: data.careerId || "",
          appliedPosition: data.appliedPosition || "Posisi Tidak Diketahui",
          name: data.name || "",
          email: data.email || "",
          nik: data.nik || "",
          address: data.address || "",
          driveUrl: data.driveUrl || "",
          createdAt: data.createdAt ? new Date(data.createdAt).toLocaleString("id-ID") : "-",
          officeLocation: data.careerId ? (careerMap[data.careerId] || "Pusat") : (data.location || "Pusat"),
          isRead: data.isRead !== undefined ? data.isRead : false // Default false jika properti belum ada
        });
      });
      setApplicants(applicantList);
    } catch (error) {
      console.error("Gagal sinkronisasi data Firebase:", error);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user && role === "admin") {
      fetchData();
    }
  }, [user, role]);

  // Aksi 1: Simpan Master Lokasi Baru
  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocationName.trim()) return;
    setSavingLocation(true);
    try {
      const newLocRef = doc(collection(db, "locations"));
      await setDoc(newLocRef, { name: newLocationName.trim() });
      setNewLocationName("");
      fetchData();
      Swal.fire({ toast: true, position: "top-end", icon: "success", title: "Lokasi berhasil ditambahkan", showConfirmButton: false, timer: 2000, background: "#fafaf9" });
    } catch (error) {
      console.error(error);
    } finally {
      setSavingLocation(false);
    }
  };

  // Aksi 2: Hapus Master Lokasi
  const handleDeleteLocation = async (id: string, name: string) => {
    const result = await Swal.fire({
      title: "Hapus Opsi Lokasi?",
      text: `Menghapus "${name}" tidak mengubah lowongan yang sudah terpasang.`,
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
      await deleteDoc(doc(db, "locations", id));
      setLocations(prev => prev.filter(l => l.id !== id));
      if (location === name) setLocation("");
      Swal.fire({ icon: "success", title: "Terhapus", text: "Opsi lokasi berhasil dihapus.", timer: 2000, showConfirmButton: false, background: "#fafaf9" });
    } catch (error) {
      console.error(error);
    }
  };

  // Aksi 3: Simpan Master Kategori Pekerjaan Baru
  const handleAddJobType = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobTypeName.trim()) return;
    setSavingJobType(true);
    try {
      const newTypeRef = doc(collection(db, "jobTypes"));
      await setDoc(newTypeRef, { name: newJobTypeName.trim() });
      setNewJobTypeName("");
      fetchData();
      Swal.fire({ toast: true, position: "top-end", icon: "success", title: "Kategori berhasil ditambahkan", showConfirmButton: false, timer: 2000, background: "#fafaf9" });
    } catch (error) {
      console.error(error);
    } finally {
      setSavingJobType(false);
    }
  };

  // Aksi 4: Hapus Master Kategori
  const handleDeleteJobType = async (id: string, name: string) => {
    const result = await Swal.fire({
      title: "Hapus Kategori?",
      text: `Menghapus "${name}" tidak memengaruhi lowongan aktif yang sudah ada.`,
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
      await deleteDoc(doc(db, "jobTypes", id));
      setJobTypes(prev => prev.filter(t => t.id !== id));
      if (jobType === name) setJobType("");
      Swal.fire({ icon: "success", title: "Terhapus", text: "Kategori pekerjaan berhasil dihapus.", timer: 2000, showConfirmButton: false, background: "#fafaf9" });
    } catch (error) {
      console.error(error);
    }
  };

  // Handle Simpan/Update Lowongan Kerja
  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location || !jobType) {
      Swal.fire({ icon: "warning", title: "Data Belum Lengkap", text: "Silakan tentukan penempatan lokasi dan jenis pekerjaan.", confirmButtonColor: "#d97706", background: "#fafaf9" });
      return;
    }

    const result = await Swal.fire({
      title: "Simpan Lowongan?",
      text: "Pastikan seluruh deskripsi kualifikasi jabatan sudah sesuai kebutuhan rekrutmen.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d97706",
      cancelButtonColor: "#78716c",
      confirmButtonText: "Ya, Simpan",
      cancelButtonText: "Batal",
      background: "#fafaf9"
    });

    if (!result.isConfirmed) return;

    setSaving(true);
    try {
      const docRef = currentId ? doc(db, "careers", currentId) : doc(collection(db, "careers"));
      await setDoc(docRef, {
        position: position.trim(),
        location: location, 
        jobType: jobType, 
        jobdesk: jobdesk.trim(),
        requirement: requirement.trim(),
        notes: notes.trim(), 
        isActive,
        updatedAt: new Date().toISOString(),
        ...(currentId ? {} : { createdAt: new Date().toISOString() })
      }, { merge: true });

      Swal.fire({ icon: "success", title: currentId ? "Lowongan Diperbarui" : "Lowongan Ditambahkan", text: "Data lowongan kerja berhasil disinkronkan ke publik.", timer: 3000, confirmButtonColor: "#d97706", background: "#fafaf9" });
      resetForm();
      fetchData();
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteJob = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus Lowongan?",
      text: "Arsip lowongan ini akan dihapus secara permanen dari portal karir publik.",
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
      await deleteDoc(doc(db, "careers", id));
      Swal.fire({ icon: "success", title: "Terhapus", text: "Lowongan kerja berhasil dibersihkan.", timer: 2000, showConfirmButton: false, background: "#fafaf9" });
      fetchData();
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, "careers", id), { isActive: !currentStatus });
      setCareers(prev => prev.map(item => item.id === id ? { ...item, isActive: !currentStatus } : item));
      Swal.fire({ toast: true, position: "top-end", icon: "success", title: `Lowongan diubah menjadi ${!currentStatus ? "Aktif" : "Nonaktif"}`, showConfirmButton: false, timer: 2000, background: "#fafaf9" });
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditClick = (item: CareerItem) => {
    setCurrentId(item.id);
    setPosition(item.position);
    setLocation(item.location); 
    setJobType(item.jobType); 
    setJobdesk(item.jobdesk);
    setRequirement(item.requirement);
    setNotes(item.notes); 
    setIsActive(item.isActive);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setCurrentId(null);
    setPosition("");
    setLocation("");
    setJobType("");
    setJobdesk("");
    setRequirement("");
    setNotes("");
    setIsActive(true);
  };

  // -------------------------------------------------------------
  // ✉️ ACTION: Mengubah Status Baca Pelamar Secara Otomatis
  // -------------------------------------------------------------
  const handleMarkAsRead = async (id: string, driveUrl: string) => {
    try {
      const docRef = doc(db, "applications", id);
      await updateDoc(docRef, { isRead: true });
      
      // Update state lokal secara instan tanpa fetch ulang seluruh DB
      setApplicants(prev => prev.map(item => item.id === id ? { ...item, isRead: true } : item));
      
      // Buka tautan CV di tab browser baru
      window.open(driveUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Gagal memperbarui status baca pelamar:", error);
    }
  };

  // 🔍 LOGIKA ENGINE PENCARIAN & FILTER MULTI-VARIABEL (Termasuk Status Baca)
  const filteredApplicants = applicants.filter((appl) => {
    const matchesSearch = 
      appl.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      appl.nik.includes(searchQuery);
    
    const matchesPosition = filterPosition === "" || appl.appliedPosition === filterPosition;
    const matchesLocation = filterLocation === "" || appl.officeLocation === filterLocation;
    
    let matchesReadStatus = true;
    if (filterReadStatus === "read") matchesReadStatus = appl.isRead === true;
    if (filterReadStatus === "unread") matchesReadStatus = appl.isRead === false;
    
    return matchesSearch && matchesPosition && matchesLocation && matchesReadStatus;
  });

  // Hitung jumlah pelamar yang belum dibaca untuk lencana notifikasi
  const unreadCount = applicants.filter(a => !a.isRead).length;

  if (authLoading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-sm font-medium text-amber-700 tracking-wider animate-pulse">
          Sinkronisasi Pusat Manajemen Karir...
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
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 .414-.336.75-.75.75H4.5a.75 .75 0 01-.75-.75v-4.25m16.5 0a3 3 0 00-3-3H6.75a3 3 0 00-3 3m16.5 0M6.75 6h10.5M6.75 9h10.5" />
              </svg>
              Human Resources Control Room
            </h1>
            <p className="text-xs text-stone-500 mt-1">Kelola publikasi lowongan kerja korporasi, kustomisasi parameter master wilayah, serta seleksi berkas CV pelamar masuk.</p>
          </div>

          {/* NAVIGASI TAB UTAMA */}
          <div className="flex space-x-6 border-b border-stone-200/60 pb-1">
            <button 
              onClick={() => setActiveTab("jobs")} 
              className={`pb-3 text-xs uppercase tracking-wider font-bold border-b-2 transition-all ${
                activeTab === "jobs" ? "border-amber-500 text-amber-700" : "border-transparent text-stone-400 hover:text-stone-600"
              }`}
            >
              Manajemen Lowongan & Master
            </button>
            <button 
              onClick={() => setActiveTab("applicants")} 
              className={`pb-3 text-xs uppercase tracking-wider font-bold border-b-2 transition-all flex items-center ${
                activeTab === "applicants" ? "border-amber-500 text-amber-700" : "border-transparent text-stone-400 hover:text-stone-600"
              }`}
            >
              Pelamar Masuk
              {unreadCount > 0 ? (
                <span className="ml-2 bg-amber-500 text-white text-[10px] px-2 py-0.5 rounded-full font-mono font-bold animate-pulse">
                  {unreadCount} New
                </span>
              ) : (
                <span className="ml-2 bg-stone-200 text-stone-700 text-[10px] px-2 py-0.5 rounded-full font-mono">{applicants.length}</span>
              )}
            </button>
          </div>

          {activeTab === "jobs" ? (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* PANEL FORM INPUT LOWONGAN */}
                <form onSubmit={handleSaveJob} className="lg:col-span-8 bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs h-fit space-y-4">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-stone-400">
                      {currentId ? "Modifikasi Parameter Jabatan" : "Rilis Posisi Baru"}
                    </h3>
                    {currentId && (
                      <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-medium">Active Edit</span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">Nama Posisi / Jabatan</label>
                      <input type="text" required value={position} onChange={(e) => setPosition(e.target.value)} placeholder="Contoh: Senior Backend Engineer" className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">Lokasi Penempatan</label>
                      <div className="relative">
                        <select required value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 appearance-none transition-colors">
                          <option value="">Pilih Kantor Regional</option>
                          {locations.map((loc) => <option key={loc.id} value={loc.name} className="text-stone-900">{loc.name}</option>)}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">Tipe Kontrak Kerja</label>
                      <div className="relative">
                        <select required value={jobType} onChange={(e) => setJobType(e.target.value)} className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 appearance-none transition-colors">
                          <option value="">Pilih Kategori Sistem</option>
                          {jobTypes.map((type) => <option key={type.id} value={type.name} className="text-stone-900">{type.name}</option>)}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">Tugas Utama (Jobdesk)</label>
                      <textarea rows={4} required value={jobdesk} onChange={(e) => setJobdesk(e.target.value)} placeholder="Tuliskan poin-poin tanggung jawab pekerjaan..." className="w-full p-3 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors resize-none leading-relaxed" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-600 mb-1">Kualifikasi (Requirement)</label>
                      <textarea rows={4} required value={requirement} onChange={(e) => setRequirement(e.target.value)} placeholder="Tuliskan spesifikasi teknologi, pengalaman, serta keahlian..." className="w-full p-3 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors resize-none leading-relaxed" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-600 mb-1">Catatan Tambahan (Opsional)</label>
                    <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Contoh: Kandidat wajib melampirkan portofolio tautan GitHub aktif" className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" />
                  </div>

                  {/* TOGGLE SWITCH STATUS AKTIF */}
                  <div className="flex items-center justify-between bg-stone-50 border border-stone-100 p-3 rounded-lg w-full">
                    <span className="text-xs font-medium text-stone-700">Publikasikan Lowongan ke Publik</span>
                    <button type="button" onClick={() => setIsActive(!isActive)} className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isActive ? "bg-amber-500" : "bg-stone-200"}`}>
                      <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${isActive ? "translate-x-5" : "translate-x-0"}`} />
                    </button>
                  </div>

                  <div className="flex justify-end space-x-2 pt-2 border-t border-stone-100">
                    {currentId && <button type="button" onClick={resetForm} className="px-4 py-2 border border-stone-200 text-stone-600 hover:bg-stone-50 rounded-lg text-xs font-bold transition-colors">Batal</button>}
                    <button type="submit" disabled={saving} className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all disabled:opacity-50">{saving ? "Memproses..." : currentId ? "Perbarui Lowongan" : "Simpan Lowongan"}</button>
                  </div>
                </form>

                {/* MANAGEMENT MASTER BOX */}
                <div className="lg:col-span-4 space-y-6">
                  {/* MASTER LOKASI */}
                  <div className="bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs space-y-4">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">Master Lokasi</h3>
                      <p className="text-[10px] text-stone-400 mt-0.5 leading-tight">Buat entitas master referensi wilayah penempatan rekrutmen.</p>
                    </div>
                    <form onSubmit={handleAddLocation} className="flex gap-2">
                      <input type="text" required value={newLocationName} onChange={(e) => setNewLocationName(e.target.value)} placeholder="Contoh: Bandung Office" className="flex-1 px-3 py-1.5 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 placeholder-stone-400" />
                      <button type="submit" disabled={savingLocation} className="px-3 bg-stone-950 text-white font-bold text-xs rounded-lg shadow-xs hover:bg-stone-800 transition-colors">+</button>
                    </form>
                    <div className="max-h-[110px] overflow-y-auto space-y-1 pr-1 border-t border-stone-100 pt-3">
                      {locations.length === 0 ? <p className="text-stone-400 italic text-[11px] text-center py-2">Belum ada lokasi.</p> : locations.map((loc) => (
                        <div key={loc.id} className="flex justify-between items-center bg-stone-50/80 p-2 rounded-lg border border-stone-100 group">
                          <span className="text-xs font-medium text-stone-800">Penempatan {loc.name}</span>
                          <button type="button" onClick={() => handleDeleteLocation(loc.id, loc.name)} className="text-stone-400 hover:text-red-600 font-semibold text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">Hapus</button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* MASTER KATEGORI */}
                  <div className="bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs space-y-4">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900">Master Kategori Kerja</h3>
                      <p className="text-[10px] text-stone-400 mt-0.5 leading-tight">Gubah tipe kontrak kerja.</p>
                    </div>
                    <form onSubmit={handleAddJobType} className="flex gap-2">
                      <input type="text" required value={newJobTypeName} onChange={(e) => setNewJobTypeName(e.target.value)} placeholder="Contoh: Remote / Part-time" className="flex-1 px-3 py-1.5 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 placeholder-stone-400" />
                      <button type="submit" disabled={savingJobType} className="px-3 bg-stone-950 text-white font-bold text-xs rounded-lg shadow-xs hover:bg-stone-800 transition-colors">+</button>
                    </form>
                    <div className="max-h-[110px] overflow-y-auto space-y-1 pr-1 border-t border-stone-100 pt-3">
                      {jobTypes.length === 0 ? <p className="text-stone-400 italic text-[11px] text-center py-2">Belum ada tipe kontrak.</p> : jobTypes.map((type) => (
                        <div key={type.id} className="flex justify-between items-center bg-stone-50/80 p-2 rounded-lg border border-stone-100 group">
                          <span className="text-xs font-medium text-stone-800">Skema {type.name}</span>
                          <button type="button" onClick={() => handleDeleteJobType(type.id, type.name)} className="text-stone-400 hover:text-red-600 font-semibold text-[10px] opacity-0 group-hover:opacity-100 transition-opacity">Hapus</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* TABEL LOWONGAN KERJA UTAMA */}
              <div className="bg-white rounded-xl border border-amber-200/30 overflow-hidden shadow-xs h-fit">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[550px]">
                    <thead>
                      <tr className="bg-stone-50 text-stone-500 border-b border-stone-100 font-bold uppercase tracking-wider text-[10px]">
                        <th className="p-4">Nama Posisi / Jabatan</th>
                        <th className="p-4">Lokasi Wilayah</th>
                        <th className="p-4">Tipe Kontrak</th>
                        <th className="p-4 text-center">Status</th>
                        <th className="p-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {careers.map((job) => (
                        <tr key={job.id} className="hover:bg-amber-50/20 transition-colors">
                          <td className="p-4 font-bold text-stone-900">{job.position}</td>
                          <td className="p-4 text-stone-600 font-medium">📍 {job.location}</td>
                          <td className="p-4">
                            <span className="px-2 py-0.5 rounded border border-stone-200 bg-stone-50 text-stone-600 text-[10px] tracking-wide font-medium">
                              {job.jobType || "Uncategorized"}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <button type="button" onClick={() => handleToggleStatus(job.id, job.isActive)} className={`px-3 py-0.5 text-[10px] font-bold rounded-full border transition-all ${job.isActive ? "bg-green-50 text-green-700 border-green-200/60" : "bg-stone-100 text-stone-500 border-stone-200"}`}>{job.isActive ? "Aktif" : "Nonaktif"}</button>
                          </td>
                          <td className="p-4 text-right space-x-4 font-semibold">
                            <button type="button" onClick={() => handleEditClick(job)} className="text-amber-600 hover:text-amber-800 transition-colors">Edit</button>
                            <button type="button" onClick={() => handleDeleteJob(job.id)} className="text-stone-400 hover:text-red-600 transition-colors">Hapus</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            /* TAB 2: UTILITY INBOX PELAMAR MASUK (DENGAN ENGINE STATUS BACA & MULTI-FILTER) */
            <div className="space-y-4 animate-fadeIn">
              
              {/* INTERFACES SEARCH & TRIPLE FILTERS */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white p-4 rounded-xl border border-amber-200/30 shadow-xs">
                {/* Search Bar */}
                <div className="md:col-span-4 relative">
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama lengkap atau NIK..."
                    className="w-full pl-9 pr-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  </div>
                </div>

                {/* Filter Posisi */}
                <div className="md:col-span-3 relative">
                  <select 
                    value={filterPosition}
                    onChange={(e) => setFilterPosition(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 appearance-none transition-colors"
                  >
                    <option value="">Semua Posisi Jabatan</option>
                    {Array.from(new Set(applicants.map(a => a.appliedPosition))).map((pos, idx) => (
                      <option key={idx} value={pos}>{pos}</option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>

                {/* Filter Wilayah Kantor */}
                <div className="md:col-span-3 relative">
                  <select 
                    value={filterLocation}
                    onChange={(e) => setFilterFilterLocation(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 appearance-none transition-colors"
                  >
                    <option value="">Semua Kantor Wilayah</option>
                    {Array.from(new Set(applicants.map(a => a.officeLocation))).map((loc, idx) => (
                      <option key={idx} value={loc}>Kantor {loc}</option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>

                {/* BARU: Filter Berdasarkan Status Baca */}
                <div className="md:col-span-2 relative">
                  <select 
                    value={filterReadStatus}
                    onChange={(e) => setFilterReadStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 appearance-none transition-colors"
                  >
                    <option value="">Semua Berkas</option>
                    <option value="unread">Belum Dibaca</option>
                    <option value="read">Sudah Dibaca</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>
              </div>

              {/* LIST MONITORING BERKAS PELAMAR */}
              <div className="bg-white rounded-xl border border-amber-200/30 overflow-hidden shadow-xs">
                {filteredApplicants.length === 0 ? (
                  <div className="p-12 text-center text-stone-400 italic text-xs">
                    Tidak ditemukan berkas lamaran yang memenuhi kriteria pencarian / filter Anda.
                  </div>
                ) : (
                  <div className="divide-y divide-stone-100">
                    {filteredApplicants.map((appl) => (
                      <div 
                        key={appl.id} 
                        className={`p-5 transition-colors space-y-3 ${
                          !appl.isRead ? "bg-amber-50/20 hover:bg-amber-50/40" : "hover:bg-stone-50/50"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-3 border-b border-stone-50 pb-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              {/* Tag Posisi */}
                              <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200/50 px-2.5 py-0.5 rounded font-bold tracking-wide uppercase">
                                {appl.appliedPosition}
                              </span>
                              {/* Tag Wilayah Kantor Penempatan */}
                              <span className="text-[10px] bg-stone-100 text-stone-700 border border-stone-200 px-2.5 py-0.5 rounded font-semibold tracking-wide flex items-center">
                                <svg className="w-3 h-3 mr-1 text-amber-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503-3.498l4.99-3.327A.75.75 0 0121 9.682V19.5a.75.75 0 01-1.114.653l-4.773-2.652a1.125 1.125 0 00-1.077 0l-4.223 2.346a1.125 1.125 0 01-1.077 0L3.921 17.18A.75.75 0 013.5 16.5V6.732a.75.75 0 011.114-.653l4.773 2.652a1.125 1.125 0 001.077 0l4.223-2.346a1.125 1.125 0 011.077 0z" />
                                </svg>
                                Kantor: {appl.officeLocation}
                              </span>
                              {/* BARU: Tag Petunjuk Indikator Status Baca */}
                              <span className={`text-[9px] px-2 py-0.5 rounded-md font-bold tracking-wider uppercase border ${
                                appl.isRead 
                                  ? "bg-stone-50 text-stone-400 border-stone-200/60" 
                                  : "bg-green-50 text-green-700 border-green-200/60 animate-pulse"
                              }`}>
                                {appl.isRead ? "Sudah Dibaca" : "Baru / Unread"}
                              </span>
                            </div>
                            <h3 className="text-sm font-black mt-2 text-stone-950 tracking-tight">{appl.name}</h3>
                          </div>
                          <span className="text-[10px] text-stone-400 font-mono font-semibold bg-stone-50 border border-stone-100 px-2 py-0.5 rounded-md flex items-center">
                            <svg className="w-3 h-3 mr-1 text-stone-400" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            {appl.createdAt}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-stone-600">
                          <div className="space-y-0.5">
                            <span className="block text-[10px] uppercase font-bold text-stone-400 tracking-wider">Kontak Surat</span>
                            <p className="font-medium text-stone-800">{appl.email}</p>
                          </div>
                          <div className="space-y-0.5">
                            <span className="block text-[10px] uppercase font-bold text-stone-400 tracking-wider">Nomor Registrasi NIK</span>
                            <p className="font-mono text-stone-800 font-semibold tracking-wide">{appl.nik}</p>
                          </div>
                          <div className="space-y-0.5">
                            <span className="block text-[10px] uppercase font-bold text-stone-400 tracking-wider">Alamat Tinggal Domisili</span>
                            <p className="font-medium text-stone-800 truncate" title={appl.address}>{appl.address}</p>
                          </div>
                        </div>

                        <div className="pt-1">
                          {/* Modifikasi Klik Button: Menjalankan Fungsi Penanda Baca Langsung */}
                          <button 
                            type="button"
                            onClick={() => handleMarkAsRead(appl.id, appl.driveUrl)}
                            className={`text-xs border px-3 py-1.5 rounded-lg font-bold inline-flex items-center transition-all ${
                              appl.isRead 
                                ? "bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100" 
                                : "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100/80"
                            }`}
                          >
                            <svg className="w-3.5 h-3.5 mr-1.5 opacity-90" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
                            Periksa Berkas Lampiran CV Klien ↗
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}