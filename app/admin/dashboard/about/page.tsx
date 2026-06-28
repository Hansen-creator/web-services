"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, setDoc, collection, addDoc, deleteDoc, updateDoc, onSnapshot, Timestamp } from "firebase/firestore";
import Sidebar from "@/components/Sidebar";
import Swal from "sweetalert2";

interface TeamMemberAdmin {
  id: string;
  name: string;
  role: string;
  photo: string;
  initial: string;
  color: string;
  quote: string;
}

interface MilestoneAdmin {
  id: string;
  year: string;      
  phase: string;      
  title: string;
  desc: string;
  status: string;     
  isVisible: boolean; 
}

export default function AdminAboutUsDashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // State terintegrasi untuk konfigurasi identitas bisnis
  const [navbarLogo, setNavbarLogo] = useState<string>("");
  const [companyLongName, setCompanyLongName] = useState<string>("");
  const [companyShortName, setCompanyShortName] = useState<string>("");

  // Team States
  const [team, setTeam] = useState<TeamMemberAdmin[]>([
    { id: "member1", name: "Aulia", role: "Chief Executive Officer", photo: "", initial: "A", color: "bg-purple-500", quote: "" },
    { id: "member2", name: "Given", role: "Chief Technology Officer", photo: "", initial: "G", color: "bg-emerald-500", quote: "" },
    { id: "member3", name: "Fasia", role: "Chief Product Officer", photo: "", initial: "F", color: "bg-amber-500", quote: "" },
    { id: "member4", name: "Hansen Pratama", role: "Chief Machine Learning Officer", photo: "", initial: "H", color: "bg-blue-500", quote: "" }
  ]);

  const [milestones, setMilestones] = useState<MilestoneAdmin[]>([]);
  const [mYear, setMYear] = useState("");
  const [mPhase, setMPhase] = useState("");
  const [mTitle, setMTitle] = useState("");
  const [mDesc, setMDesc] = useState("");
  const [mStatus, setMStatus] = useState("Upcoming");
  const [mIsVisible, setMIsVisible] = useState(true);

  const MAX_TITLE_LENGTH = 50;
  const MAX_DESC_LENGTH = 100;

  const chiefRoles = [
    "Chief Executive Officer",
    "Chief Technology Officer",
    "Chief Product Officer",
    "Chief Machine Learning Officer",
    "Chief Operating Officer",
    "Chief Marketing Officer",
    "Chief Information Security Officer"
  ];

  const isMilestoneFormDirty = mYear.trim() !== "" || mPhase.trim() !== "" || mTitle.trim() !== "" || mDesc.trim() !== "";

  // Perlindungan Halaman Menyeluruh (Route Guard)
  useEffect(() => {
    if (!authLoading) {
      if (!user || role !== "admin") {
        Swal.fire({
          icon: "error",
          title: "Akses Ditolak",
          text: "Anda harus login sebagai admin untuk mengakses panel ini.",
          confirmButtonColor: "#dc2626",
          timer: 3000,
          showConfirmButton: false
        });
        router.push("/admin/login");
      }
    }
  }, [user, role, authLoading, router]);

  // ⚡ SINKRONISASI DATA REAL-TIME ENGINE
  useEffect(() => {
    if (authLoading || !user || role !== "admin") return;

    setLoadingData(true);

    // 1. Mendengarkan Perubahan Identitas Korporat secara Real-Time
    const unsubSettings = onSnapshot(doc(db, "settings", "navigation"), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.logoUrl) setNavbarLogo(data.logoUrl);
        setCompanyLongName(data.companyLongName || "Web Services Digital");
        setCompanyShortName(data.companyShortName || "WS DIGITAL");
      } else {
        setCompanyLongName("Web Services Digital");
        setCompanyShortName("WS DIGITAL");
      }
      setLoadingData(false);
    }, (err) => {
      console.error("Gagal sinkronisasi real-time identitas korporat:", err);
      setLoadingData(false);
    });

    // 2. Mendengarkan Perubahan Struktur Anggota Tim secara Real-Time
    const unsubTeam = onSnapshot(doc(db, "pages", "about_us_team"), (teamSnap) => {
      if (teamSnap.exists() && teamSnap.data().members) {
        const mappedMembers = teamSnap.data().members.map((m: any) => ({
          ...m,
          quote: m.quote || ""
        }));
        setTeam(mappedMembers);
      }
    }, (err) => {
      console.error("Gagal sinkronisasi real-time struktur tim:", err);
    });

    // 3. Mendengarkan Perubahan Data Milestones secara Real-Time
    const unsubMilestones = onSnapshot(collection(db, "milestones"), (querySnap) => {
      const milestoneList: MilestoneAdmin[] = [];
      querySnap.forEach((d) => {
        const mData = d.data();
        milestoneList.push({
          id: d.id,
          year: mData.year || "",
          phase: mData.phase || "",
          title: mData.title || "",
          desc: mData.desc || "",
          status: mData.status || "Upcoming",
          isVisible: mData.isVisible !== undefined ? mData.isVisible : true
        });
      });
      
      milestoneList.sort((a, b) => a.year.localeCompare(b.year) || a.phase.localeCompare(b.phase));
      setMilestones(milestoneList);
    }, (err) => {
      console.error("Gagal sinkronisasi real-time data milestones:", err);
    });

    // Membersihkan seluruh alur data listener saat dashboard ditutup
    return () => {
      unsubSettings();
      unsubTeam();
      unsubMilestones();
    };
  }, [user, role, authLoading]);

  // Form Unsaved Changes Warning Guard
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isMilestoneFormDirty) {
        e.preventDefault();
        e.returnValue = "Pekerjaan Anda belum disimpan. Apakah Anda yakin ingin keluar?";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => { window.removeEventListener("beforeunload", handleBeforeUnload); };
  }, [isMilestoneFormDirty]);

  const handleLogoUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1000000) {
      Swal.fire({
        icon: "error",
        title: "Logo Terlalu Besar",
        text: "Maksimal kapasitas dokumen aset gambar logo adalah 1 MB.",
        confirmButtonColor: "#78716c",
        background: "#fafaf9"
      });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => { setNavbarLogo(reader.result as string); };
    reader.readAsDataURL(file);
  };

  const handleSaveCorporateIdentity = async () => {
    if (!companyLongName.trim() || !companyShortName.trim()) {
      Swal.fire({ icon: "warning", title: "Validasi Gagal", text: "Nama usaha tidak boleh dibiarkan kosong.", confirmButtonColor: "#78716c", background: "#fafaf9" });
      return;
    }

    setSavingSettings(true);
    try {
      const docRef = doc(db, "settings", "navigation");

      // ✨ MENGGUNAKAN { merge: true } AGAR TIDAK MENIMPA/MENGHAPUS KONFIGURASI LAIN (GEMBOK SETTINGS)
      await setDoc(docRef, {
        logoUrl: navbarLogo,
        companyLongName: companyLongName.trim(),
        companyShortName: companyShortName.trim(),
        identityUpdatedAt: Timestamp.now()
      }, { merge: true });

      Swal.fire({
        icon: "success",
        title: "Identitas Korporat Diperbarui",
        text: "Aset logo dan nama usaha berhasil disinkronisasi ke seluruh sistem web secara live.",
        timer: 2500,
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });
    } catch (error) {
      console.error(error);
      Swal.fire({ icon: "error", title: "Aksi Gagal", text: "Gagal memperbarui data. Cek Firestore Permission Rules Anda.", confirmButtonColor: "#78716c", background: "#fafaf9" });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleInputChange = (id: string, field: "name" | "role" | "quote", value: string) => {
    setTeam((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const updated = { ...m, [field]: value };
          if (field === "name") {
            updated.initial = value.trim() ? value.trim().charAt(0).toUpperCase() : "?";
          }
          return updated;
        }
        return m;
      })
    );
  };

  const handleFileChange = (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1000000) {
      Swal.fire({ icon: "error", title: "File Terlalu Besar", text: "Maksimal resolusi foto adalah 1 MB.", confirmButtonColor: "#78716c", background: "#fafaf9" });
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setTeam((prev) => prev.map((m) => (m.id === id ? { ...m, photo: reader.result as string } : m)));
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = (id: string) => {
    setTeam((prev) => prev.map((m) => (m.id === id ? { ...m, photo: "" } : m)));
  };

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await Swal.fire({
      title: "Simpan Formasi Diluar?",
      text: "Susunan nama, jabatan, serta kutipan filosofi akan langsung diperbarui secara live.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d97706",
      cancelButtonColor: "#78716c",
      confirmButtonText: "Ya, Perbarui",
      cancelButtonText: "Batal",
      background: "#fafaf9"
    });

    if (!result.isConfirmed) return;

    setSaving(true);
    try {
      await setDoc(doc(db, "pages", "about_us_team"), {
        members: team,
        updatedAt: Timestamp.now(),
        updatedBy: user?.email || "Admin",
      });
      Swal.fire({ icon: "success", title: "Formasi Diperbarui", text: "Susunan komite direksi beserta kutipan sukses diperbarui.", timer: 3000, confirmButtonColor: "#d97706", background: "#fafaf9" });
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: "error", title: "Gagal Memperbarui", text: "Terjadi gangguan izin Firestore saat menyimpan perubahan data.", confirmButtonColor: "#78716c", background: "#fafaf9" });
    } finally {
      setSaving(false);
    }
  };

  const handleTitleChange = (val: string) => {
    if (val.length > MAX_TITLE_LENGTH) {
      Swal.fire({ toast: true, position: "top-end", icon: "warning", title: `Judul dipotong (Maks. ${MAX_TITLE_LENGTH} ka)`, showConfirmButton: false, timer: 2500, background: "#fafaf9" });
      setMTitle(val.substring(0, MAX_TITLE_LENGTH));
    } else {
      setMTitle(val);
    }
  };

  const handleDescChange = (val: string) => {
    if (val.length > MAX_DESC_LENGTH) {
      Swal.fire({ toast: true, position: "top-end", icon: "warning", title: `Narasi dipotong (Maks. ${MAX_DESC_LENGTH} ka)`, showConfirmButton: false, timer: 2500, background: "#fafaf9" });
      setMDesc(val.substring(0, MAX_DESC_LENGTH));
    } else {
      setMDesc(val);
    }
  };

  const handleUpdateStatusLive = async (id: string, newStatus: string) => {
    try {
      const milestoneDocRef = doc(db, "milestones", id);
      await updateDoc(milestoneDocRef, { status: newStatus });
      Swal.fire({ toast: true, position: "top-end", icon: "success", title: "Status milestone disinkronkan secara live", showConfirmButton: false, timer: 2000, background: "#fafaf9" });
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: "error", title: "Error", text: "Gagal memperbarui status secara live.", confirmButtonColor: "#78716c" });
    }
  };

  const handleUpdateVisibilityLive = async (id: string, currentVisibility: boolean) => {
    try {
      const nextVisibility = !currentVisibility;
      const milestoneDocRef = doc(db, "milestones", id);
      await updateDoc(milestoneDocRef, { isVisible: nextVisibility });
      Swal.fire({ toast: true, position: "top-end", icon: "success", title: `Milestone dialihkan ke ${nextVisibility ? "Ditampilkan" : "Disembunyikan"}`, showConfirmButton: false, timer: 2000, background: "#fafaf9" });
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: "error", title: "Error", text: "Gagal mengubah visibilitas.", confirmButtonColor: "#78716c" });
    }
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mYear.trim() || !mPhase.trim() || !mTitle.trim() || !mDesc.trim()) return;

    if (mTitle.length > MAX_TITLE_LENGTH || mDesc.length > MAX_DESC_LENGTH) {
      Swal.fire({ icon: "error", title: "Validasi Gagal", text: "Payload melanggar batas regulasi.", confirmButtonColor: "#78716c", background: "#fafaf9" });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        year: mYear.trim(),
        phase: mPhase.trim(),
        title: mTitle.trim(),
        desc: mDesc.trim(),
        status: mStatus,
        isVisible: mIsVisible,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, "milestones"), payload);
      setMYear(""); setMPhase(""); setMTitle(""); setMDesc(""); setMIsVisible(true);
      Swal.fire({ icon: "success", title: "Milestone Ditambahkan", text: "Poin jejak sejarah baru berhasil direkam.", timer: 2500, confirmButtonColor: "#d97706", background: "#fafaf9" });
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: "error", title: "Unggah Gagal", text: "Gagal mengunggah milestone baru. Cek izin akses database.", confirmButtonColor: "#78716c", background: "#fafaf9" });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMilestone = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus Poin Sejarah?",
      text: "Rekam kisah pengembaraan milestone ini akan disingkirkan secara permanen.",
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
      await deleteDoc(doc(db, "milestones", id));
      Swal.fire({ icon: "success", title: "Berhasil Dihapus", text: "Poin milestone berhasil disingkirkan.", timer: 2000, showConfirmButton: false, background: "#fafaf9" });
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: "error", title: "Aksi Gagal", text: "Gagal menghapus entitas riwayat kisah sejarah.", confirmButtonColor: "#78716c", background: "#fafaf9" });
    }
  };

  if (authLoading || (loadingData && role === "admin")) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-sm font-medium text-amber-700 tracking-wider animate-pulse">
          Sinkronisasi Pusat Manajemen Profil Admin...
        </div>
      </div>
    );
  }

  if (!user || role !== "admin") return null;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 flex flex-col lg:flex-row">
      <Sidebar />
      
      <main className="flex-1 w-full lg:ml-64 pt-20 pb-12 px-4 sm:px-6 lg:pt-8 lg:px-10 transition-all duration-300 overflow-y-auto">
        <div className="max-w-6xl mx-auto space-y-10">
          
          {/* HEADER DASHBOARD */}
          <div className="border-b border-amber-200/30 pb-4">
            <h1 className="text-xl sm:text-2xl font-black text-stone-950 tracking-tight flex items-center">
              <svg className="w-5 h-5 mr-3 text-amber-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A1 1 0 0019 20.25V4.75A1 1 0 0017.25 4L11.42 9.83a1 1 0 01-1.42 0L4.17 4A1 1 0 002.5 4.75v15.5A1 1 0 004.17 21l5.83-5.83a1 1 0 011.42 0z" />
              </svg>
              Corporate Profiler Control Room
            </h1>
            <p className="text-xs text-stone-500 mt-1">Kelola susunan direksi C-Level eksekutif serta buat lini masa kisah pengembaraan milestone perusahaan.</p>
          </div>

          {/* SINKRONISASI IDENTITAS BISNIS */}
          <div className="bg-white p-6 rounded-xl border border-amber-200/30 shadow-xs space-y-6">
            <div className="border-b border-stone-100 pb-2">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">Visual & Identitas Usaha (Navbar / Footer / OTP)</h3>
              <p className="text-[10px] text-stone-400 mt-0.5">Perbarui berkas visual identitas brand serta nama legalitas yang tayang langsung pada aplikasi publik.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1">Nama Panjang Usaha</label>
                <input 
                  type="text" 
                  value={companyLongName} 
                  onChange={(e) => setCompanyLongName(e.target.value)} 
                  placeholder="Contoh: Web Services Digital"
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1">Nama Singkat Usaha (Format Logo)</label>
                <input 
                  type="text" 
                  value={companyShortName} 
                  onChange={(e) => setCompanyShortName(e.target.value)} 
                  placeholder="Contoh: WS DIGITAL"
                  className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6 border-t border-stone-50 pt-4">
              <div className="w-16 h-16 rounded-xl border border-stone-200 bg-stone-50 overflow-hidden flex items-center justify-center p-2 shrink-0">
                {navbarLogo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={navbarLogo} alt="Navbar Current Logo" className="w-full h-full object-contain" />
                ) : (
                  <span className="text-[10px] text-stone-400 font-bold">No Logo</span>
                )}
              </div>
              <div className="flex-1 w-full space-y-3">
                <input 
                  type="file" 
                  autoComplete="off"
                  accept="image/png, image/jpeg, image/svg+xml" 
                  onChange={handleLogoUploadChange}
                  className="block w-full text-xs text-stone-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-bold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100 transition-all"
                />
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={handleSaveCorporateIdentity}
                  className="px-4 py-2 bg-stone-950 hover:bg-stone-900 text-white font-bold text-xs rounded-lg shadow-xs transition-all disabled:opacity-40"
                >
                  {savingSettings ? "Menyimpan Perubahan..." : "Terapkan Konfigurasi Identitas"}
                </button>
              </div>
            </div>
          </div>

          {/* PANEL 1: KENDALI TIM DIREKSI */}
          <div className="space-y-4">
            <h2 className="text-xs font-bold text-stone-400 uppercase tracking-wider">Anggota Eksekutif & Kutipan Kata</h2>
            <form onSubmit={handleSaveTeam} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {team.map((member) => (
                  <div key={member.id} className="bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                      <div className="flex items-center space-x-4">
                        <div className="relative group w-16 h-16 rounded-full overflow-hidden bg-stone-50 border border-stone-200 flex-shrink-0 flex items-center justify-center text-center">
                          {member.photo ? (
                            <>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={member.photo} alt={member.name} className="w-full h-full object-cover" />
                              <button type="button" onClick={() => handleRemovePhoto(member.id)} className="absolute inset-0 bg-stone-950/70 text-[9px] text-white font-bold opacity-0 group-hover:opacity-100 transition flex items-center justify-center">Hapus</button>
                            </>
                          ) : (
                            <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-amber-50/40 transition">
                              <span className={`w-9 h-9 ${member.color} text-white font-black text-xs flex items-center justify-center rounded-full shadow-inner mb-0.5`}>{member.initial}</span>
                              <span className="text-[8px] font-bold uppercase tracking-wide text-stone-400">Upload</span>
                              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(member.id, e)} />
                            </label>
                          )}
                        </div>
                        <div className="flex-1 space-y-1 min-w-0">
                          <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-wide">Nama Lengkap</label>
                          <input 
                            type="text" required value={member.name || ""} maxLength={40}
                            onChange={(e) => handleInputChange(member.id, "name", e.target.value)}
                            className="w-full px-3 py-1.5 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 truncate transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-wide mb-1">Jabatan Eksekutif</label>
                        <div className="relative">
                          <select
                            value={member.role} onChange={(e) => handleInputChange(member.id, "role", e.target.value)}
                            className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 appearance-none transition-colors"
                          >
                            {chiefRoles.map((roleOpt, rIdx) => (
                              <option key={rIdx} value={roleOpt} className="text-stone-900">{roleOpt}</option>
                            ))}
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-stone-400 uppercase tracking-wide mb-1">Kutipan Filosofi Personal (Maks. 140 Karakter)</label>
                        <textarea
                          rows={2}
                          maxLength={140}
                          placeholder="Masukkan kata-kata inspirasi profesional..."
                          value={member.quote || ""}
                          onChange={(e) => handleInputChange(member.id, "quote", e.target.value)}
                          className="w-full p-2.5 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 resize-none leading-relaxed transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={saving} className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs font-bold rounded-lg shadow-xs transition-all disabled:opacity-50">
                  {saving ? "Memproses..." : "Simpan Formasi & Kutipan Direksi"}
                </button>
              </div>
            </form>
          </div>

          {/* PANEL 2: MANAJEMEN MILESTONE */}
          <div className="space-y-4 border-t border-amber-200/20 pt-8">
            <h2 className="text-xs font-bold text-stone-400 uppercase tracking-wider">Alur Kisah & Manajemen Milestone</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* FORM SEJARAH BARU */}
              <form onSubmit={handleAddMilestone} className="lg:col-span-5 bg-white rounded-xl border border-amber-200/30 p-5 shadow-xs space-y-4">
                <div className="border-b border-stone-100 pb-2">
                  <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider">Tambah Kisah Baru</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 mb-1">Tahun</label>
                    <input 
                      type="text" required placeholder="Ex: 2026" value={mYear} onChange={(e) => setMYear(e.target.value)} maxLength={4}
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs font-mono text-stone-900 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 mb-1">Fase / Kuartal</label>
                    <input 
                      type="text" required placeholder="Ex: Q1 2026" value={mPhase} onChange={(e) => setMPhase(e.target.value)} maxLength={12}
                      className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[10px] font-bold text-stone-600">Judul Pencapaian</label>
                    <span className="text-[9px] font-mono font-bold text-stone-400">
                      {mTitle.length}/{MAX_TITLE_LENGTH}
                    </span>
                  </div>
                  <input 
                    type="text" required placeholder="Contoh: Inisiasi Core Engine" value={mTitle} 
                    onChange={(e) => handleTitleChange(e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none transition-colors ${
                      mTitle.length >= MAX_TITLE_LENGTH ? "border-amber-500 focus:border-amber-500" : "border-stone-200 focus:border-amber-500"
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 mb-1">Status Lini</label>
                    <div className="relative">
                      <select 
                        value={mStatus} onChange={(e) => setMStatus(e.target.value)}
                        className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 appearance-none transition-colors"
                      >
                        <option value="Completed" className="text-stone-900">Completed</option>
                        <option value="In Progress" className="text-stone-900">In Progress</option>
                        <option value="Upcoming" className="text-stone-900">Upcoming</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-stone-600 mb-1">Visibilitas</label>
                    <div className="relative">
                      <select 
                        value={mIsVisible ? "true" : "false"} onChange={(e) => setMIsVisible(e.target.value === "true")}
                        className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none focus:border-amber-500 appearance-none transition-colors"
                      >
                        <option value="true" className="text-stone-900">Tampilkan</option>
                        <option value="false" className="text-stone-900">Sembunyikan</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-stone-500">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[10px] font-bold text-stone-600">Narasi Detail Kisah</label>
                    <span className="text-[9px] font-mono font-bold text-stone-400">
                      {mDesc.length}/{MAX_DESC_LENGTH}
                    </span>
                  </div>
                  <textarea 
                    rows={4} required placeholder="Gambarkan perjalanan pencapaian secara ringkas..." 
                    value={mDesc} onChange={(e) => handleDescChange(e.target.value)}
                    className={`w-full p-3 border rounded-lg bg-stone-50/50 text-xs text-stone-900 focus:outline-none leading-relaxed resize-none transition-colors ${
                      mDesc.length >= MAX_DESC_LENGTH ? "border-amber-500 focus:border-amber-500" : "border-stone-200 focus:border-amber-500"
                    }`}
                  />
                </div>

                <button type="submit" disabled={saving} className="w-full py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-xs rounded-lg shadow-xs transition-all disabled:opacity-50">
                  {saving ? "Menyimpan..." : "Rekam Milestone"}
                </button>
              </form>

              {/* ARSIP TIMELINE MONITOR */}
              <div className="lg:col-span-7 bg-white rounded-xl border border-amber-200/30 p-5 shadow-xs space-y-4 h-fit">
                <div className="border-b border-stone-100 pb-2">
                  <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider">Garis Waktu Terarsip ({milestones.length})</h3>
                </div>
                
                {milestones.length === 0 ? (
                  <p className="text-xs text-stone-400 p-4 italic text-center">Belum ada data milestone di database.</p>
                ) : (
                  <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                    {milestones.map((m) => (
                      <div key={m.id} className="p-4 border border-stone-100 rounded-xl flex items-start justify-between gap-4 bg-stone-50/30 hover:border-amber-200/50 transition-all text-xs">
                        <div className="space-y-2 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono bg-stone-100 px-2 py-0.5 rounded font-black text-stone-800 text-[10px] border border-stone-200">{m.year}</span>
                            <span className="text-stone-400 text-[10px] font-medium truncate max-w-[100px]">— {m.phase}</span>
                            
                            <select
                              value={m.status}
                              onChange={(e) => handleUpdateStatusLive(m.id, e.target.value)}
                              className="text-[10px] font-bold rounded px-2 py-0.5 border bg-white cursor-pointer focus:outline-none transition-colors text-stone-500 border-stone-200 bg-stone-50/50"
                            >
                              <option value="Completed">Completed</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Upcoming">Upcoming</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => handleUpdateVisibilityLive(m.id, m.isVisible)}
                              className={`text-[9px] font-bold tracking-wide px-2 py-0.5 rounded border transition-all ${
                                m.isVisible
                                  ? "bg-green-50 text-green-700 border-green-200/60"
                                  : "bg-stone-100 text-stone-500 border-stone-200"
                              }`}
                            >
                              {m.isVisible ? "Tampil" : "Sembunyi"}
                            </button>
                          </div>
                          
                          <p className="font-bold text-stone-900 pt-0.5 break-words tracking-tight">
                            {m.title}
                          </p>
                          <p className="text-stone-500 leading-relaxed break-words text-[11px]">
                            {m.desc}
                          </p>
                        </div>
                        
                        <button 
                          type="button" onClick={() => handleDeleteMilestone(m.id)}
                          className="px-2.5 py-1 text-[10px] font-bold text-stone-400 hover:text-red-600 border border-stone-200 hover:border-red-100 rounded-lg hover:bg-red-50/50 transition-all shrink-0 self-start"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>
      </main>
    </div>
  );
}