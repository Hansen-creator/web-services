"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, setDoc, collection, addDoc, deleteDoc, onSnapshot, query, orderBy } from "firebase/firestore";
import Sidebar from "@/components/Sidebar";
import Swal from "sweetalert2";

interface FaqItem {
  id: string;
  q: string;
  a: string;
  createdAt?: string;
}

export default function AdminSettingsDashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  const [lockedMenus, setLockedMenus] = useState<{ [key: string]: boolean }>({
    home: false,
    webDevelopment: false,
    webDesign: false,
    applicationDevelopment: false,
    digitalGrowth: false,
    announcement: false,
    blog: false,
    event: false,
    clients: false,
    aboutUs: false,
    career: false,
    contactUs: false,
  });

  const [whatsAppNumber, setWhatsAppNumber] = useState("6288293348218");
  const [companyEmail, setCompanyEmail] = useState("");
  const [termsContent, setTermsContent] = useState("");
  const [privacyContent, setPrivacyContent] = useState("");

  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [newQuestion, setNewQuestion] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [loadingFaqs, setLoadingFaqs] = useState(true);

  const [socialLinks, setSocialLinks] = useState({
    tiktokUrl: "",
    tiktokActive: true,
    instagramUrl: "",
    instagramActive: true,
    linkedinUrl: "",
    linkedinActive: true,
    xUrl: "",
    xActive: true,
    facebookUrl: "",
    facebookActive: true,
    youtubeUrl: "",
    youtubeActive: true,
  });

  const [loadingData, setLoadingData] = useState(true);
  const [saving, setSaving] = useState(false);

  const isFaqDirty = newQuestion.trim() !== "" || newAnswer.trim() !== "";
  
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isFaqDirty) {
        e.preventDefault();
        e.returnValue = "Pekerjaan Anda belum disimpan. Apakah Anda yakin ingin keluar?";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isFaqDirty]);

  // Validasi Hak Akses Admin
  useEffect(() => {
    if (!authLoading && role !== null) {
      if (!user || role !== "admin") router.push("/admin/login");
    }
  }, [user, role, authLoading, router]);

  // Listening data setelan global dan data koleksi FAQ secara real-time
  useEffect(() => {
    if (!user || role !== "admin") return;

    setLoadingData(true);
    setLoadingFaqs(true);

    // 1. Ambil & pantau setelan navigasi korporat serta kontak resmi
    const unsubSettings = onSnapshot(doc(db, "settings", "navigation"), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        if (data.whatsAppNumber) setWhatsAppNumber(data.whatsAppNumber);
        if (data.companyEmail) setCompanyEmail(data.companyEmail);
        if (data.termsContent) setTermsContent(data.termsContent);
        if (data.privacyContent) setPrivacyContent(data.privacyContent);
        
        setSocialLinks({
          tiktokUrl: data.tiktokUrl || "",
          tiktokActive: data.tiktokActive !== undefined ? data.tiktokActive : true,
          instagramUrl: data.instagramUrl || "",
          instagramActive: data.instagramActive !== undefined ? data.instagramActive : true,
          linkedinUrl: data.linkedinUrl || "",
          linkedinActive: data.linkedinActive !== undefined ? data.linkedinActive : true,
          xUrl: data.xUrl || "",
          xActive: data.xActive !== undefined ? data.xActive : true,
          facebookUrl: data.facebookUrl || "",
          facebookActive: data.facebookActive !== undefined ? data.facebookActive : true,
          youtubeUrl: data.youtubeUrl || "",
          youtubeActive: data.youtubeActive !== undefined ? data.youtubeActive : true,
        });

        const extractedLocks: { [key: string]: boolean } = {};
        const keys = [
          "home", "webDevelopment", "webDesign", "applicationDevelopment", 
          "digitalGrowth", "announcement", "blog", "event", "clients", 
          "aboutUs", "career", "contactUs"
        ];
        keys.forEach((key) => {
          extractedLocks[key] = data[key] === true;
        });
        setLockedMenus(extractedLocks);
      }
      setLoadingData(false);
    }, (error) => {
      console.error("Gagal menyinkronkan setelan dashboard:", error);
      setLoadingData(false);
    });

    // 2. Ambil & pantau koleksi repositori FAQ secara real-time
    const qFaqs = query(collection(db, "faqs"), orderBy("createdAt", "asc"));
    const unsubFaqs = onSnapshot(qFaqs, (faqSnap) => {
      const faqList: FaqItem[] = [];
      faqSnap.forEach((d) => {
        const fData = d.data();
        faqList.push({
          id: d.id,
          q: fData.q || "",
          a: fData.a || "",
          createdAt: fData.createdAt || ""
        });
      });
      
      faqList.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateA - dateB;
      });

      setFaqs(faqList);
      setLoadingFaqs(false);
    }, (error) => {
      console.error("Gagal mendengarkan koleksi FAQ:", error);
      setLoadingFaqs(false);
    });

    return () => {
      unsubSettings();
      unsubFaqs();
    };
  }, [user, role]);

  const handleToggleLock = (key: string) => {
    setLockedMenus((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleUpdateSocialField = (key: string, value: any) => {
    setSocialLinks((prev) => ({ ...prev, [key]: value }));
  };

  // Fungsi Tambah FAQ Baru ke Firestore
  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQ = newQuestion.trim();
    const cleanA = newAnswer.trim();

    if (!cleanQ || !cleanA) return;

    try {
      const timestamp = new Date().toISOString();
      await addDoc(collection(db, "faqs"), {
        q: cleanQ,
        a: cleanA,
        createdAt: timestamp,
      });

      setNewQuestion("");
      setNewAnswer("");
      
      Swal.fire({
        icon: "success",
        title: "FAQ Ditambahkan",
        text: "Pertanyaan FAQ baru berhasil dipublikasikan secara live.",
        timer: 2500,
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });
    } catch (err) {
      console.error("Gagal menambahkan FAQ:", err);
      Swal.fire({ icon: "error", title: "Gagal Menambahkan", text: "Terjadi gangguan saat menyimpan FAQ baru.", confirmButtonColor: "#78716c", background: "#fafaf9" });
    }
  };

  // Fungsi Hapus FAQ dari Firestore
  const handleDeleteFaq = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus Item FAQ?",
      text: "Item FAQ ini akan dihapus secara permanen dari website utama.",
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
      await deleteDoc(doc(db, "faqs", id));
      
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Item FAQ berhasil dihapus",
        showConfirmButton: false,
        timer: 2000,
        background: "#fafaf9"
      });
    } catch (err) {
      console.error("Gagal menghapus FAQ:", err);
      Swal.fire({ icon: "error", title: "Gagal Menapus", text: "Gagal melenyapkan dokumen FAQ pilihan.", confirmButtonColor: "#78716c", background: "#fafaf9" });
    }
  };

  // Menyimpan seluruh konfigurasi global ke Firestore tanpa merusak berkas logo/nama perusahaan
  const handleSaveSettings = async () => {
    const result = await Swal.fire({
      title: "Simpan Konfigurasi Global?",
      text: "Seluruh perubahan sistem, aturan blokir akses navigasi, dan kontak akan langsung diterapkan.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d97706",
      cancelButtonColor: "#78716c",
      confirmButtonText: "Ya, Terapkan",
      cancelButtonText: "Batal",
      background: "#fafaf9",
      color: "#1c1917"
    });

    if (!result.isConfirmed) return;

    setSaving(true);
    let cleanNumber = whatsAppNumber.replace(/[^0-9]/g, "");
    if (cleanNumber.startsWith("0")) {
      cleanNumber = "62" + cleanNumber.slice(1);
    }

    try {
      const payload = {
        ...lockedMenus,
        ...socialLinks,
        whatsAppNumber: cleanNumber,
        companyEmail: companyEmail.trim(),
        termsContent: termsContent.trim(),
        privacyContent: privacyContent.trim(),
        updatedAt: new Date().toISOString(),
        updatedBy: user?.email || "Admin"
      };

      // ✨ FIX: Menambahkan argumen { merge: true } untuk mengamankan data logo & nama perusahaan
      await setDoc(doc(db, "settings", "navigation"), payload, { merge: true });
      setWhatsAppNumber(cleanNumber);
      
      Swal.fire({
        icon: "success",
        title: "Konfigurasi Diperbarui",
        text: "Seluruh konfigurasi sistem, gembok akses menu, media sosial, dan email berhasil diperbarui.",
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });
    } catch (err) {
      console.error(err);
      Swal.fire({ icon: "error", title: "Gagal Memperbarui", text: "Terjadi kendala saat menyimpan konfigurasi sistem.", confirmButtonColor: "#78716c", background: "#fafaf9" });
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-sm font-medium text-amber-700 tracking-wider animate-pulse">
          Loading Gatekeeper Settings...
        </div>
      </div>
    );
  }

  if (!user || role !== "admin") return null;

  const menuSchema = [
    { label: "Halaman Utama (Home)", key: "home" },
    { label: "Layanan: Web Development", key: "webDevelopment" },
    { label: "Layanan: Web Design", key: "webDesign" },
    { label: "Layanan: Application Development", key: "applicationDevelopment" },
    { label: "Layanan: Digital Growth Services", key: "digitalGrowth" },
    { label: "Update: Announcement", key: "announcement" },
    { label: "Update: Blog Publik", key: "blog" },
    { label: "Update: Event Agenda", key: "event" },
    { label: "Update: Clients Portfolio", key: "clients" },
    { label: "Company: About Us", key: "aboutUs" },
    { label: "Company: Career Lowongan Kerja", key: "career" },
    { label: "Hubungi Kami (Contact Us)", key: "contactUs" },
  ];

  const socialSchema = [
    { label: "LinkedIn Link", urlKey: "linkedinUrl", activeKey: "linkedinActive", placeholder: "https://linkedin.com/company/..." },
    { label: "Instagram Link", urlKey: "instagramUrl", activeKey: "instagramActive", placeholder: "https://instagram.com/..." },
    { label: "TikTok Link", urlKey: "tiktokUrl", activeKey: "tiktokActive", placeholder: "https://tiktok.com/@..." },
    { label: "X (Twitter) Link", urlKey: "xUrl", activeKey: "xActive", placeholder: "https://x.com/..." },
    { label: "Facebook Link", urlKey: "facebookUrl", activeKey: "facebookActive", placeholder: "https://facebook.com/..." },
    { label: "YouTube Link", urlKey: "youtubeUrl", activeKey: "youtubeActive", placeholder: "https://youtube.com/..." },
  ];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 flex flex-col lg:flex-row">
      <Sidebar />
      
      <main className="flex-1 w-full lg:ml-64 pt-20 pb-12 px-4 sm:px-6 lg:pt-8 lg:px-10 transition-all duration-300">
        <div className="max-w-4xl mx-auto space-y-6 pb-12">
          
          {/* HEADER DASHBOARD */}
          <div className="border-b border-amber-200/30 pb-4">
            <h1 className="text-xl sm:text-2xl font-black text-stone-950 tracking-tight flex items-center">
              <svg className="w-5 h-5 mr-3 text-amber-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12a7.5 7.5 0 0015 0m-15 0a7.5 7.5 0 1115 0m-15 0H3m16.5 0H21m-1.5 0H12m-8.457 3.077l1.41-.513m14.095-5.128l1.41-.513M5.106 17.785l1.15-.827m11.379-8.16l1.15-.827M8.14 21.27l.707-1.03m6.604-9.61l.707-1.03M12 3v1.5m0 15V21m-3.077-2.457l.513-1.41m5.128-14.095l.513-1.41M4.215 12.894l.827-1.15m8.16-11.379l.827-1.15M2.73 8.14l1.03-.707m9.61-6.604l1.03-.707" />
              </svg>
              Global Gatekeeper Settings
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Kontrol penuh penonaktifan akses halaman guest, manajemen FAQ dinamis, legalitas, kontak perusahaan, dan tautan sosial media produk.
            </p>
          </div>

          <div className="space-y-6">
            
            {/* PANEL 1: CONTACT INTEGRATION */}
            <div className="bg-white rounded-xl border border-amber-200/30 p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 border-b border-stone-100 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">Integrasi Kontak Resmi</h3>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Nomor WhatsApp Floating</label>
                <input
                  type="text" required value={whatsAppNumber}
                  onChange={(e) => setWhatsAppNumber(e.target.value)}
                  className="w-full px-3 py-2 font-mono text-xs border border-stone-200 rounded-lg bg-stone-50/50 text-stone-900 focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="Contoh: 6288293348218"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Alamat Email Perusahaan (Gmail)</label>
                <input
                  type="email" required value={companyEmail}
                  onChange={(e) => setCompanyEmail(e.target.value)}
                  className="w-full px-3 py-2 font-mono text-xs border border-stone-200 rounded-lg bg-stone-50/50 text-stone-900 focus:outline-none focus:border-amber-500 transition-colors"
                  placeholder="company@gmail.com"
                />
              </div>
            </div>

            {/* PANEL 2: DYNAMIC FAQ MANAGER */}
            <div className="bg-white rounded-xl border border-amber-200/30 p-5 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-12 border-b border-stone-100 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">Manajemen Frequently Asked Questions (FAQ)</h3>
                <p className="text-[10px] text-stone-400 mt-0.5">Tambah atau hapus kumpulan pertanyaan interaktif yang muncul pada antarmuka publik klien.</p>
              </div>

              {/* Form Input FAQ */}
              <form onSubmit={handleAddFaq} className="md:col-span-5 bg-stone-50 border border-stone-100 p-4 rounded-xl space-y-3 h-fit">
                <div>
                  <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1">Pertanyaan Baru</label>
                  <input
                    type="text" required value={newQuestion} onChange={(e) => setNewQuestion(e.target.value)}
                    placeholder="Masukkan poin pertanyaan..."
                    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg bg-white text-stone-900 focus:outline-none focus:border-amber-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wide mb-1">Jawaban Solusi</label>
                  <textarea
                    rows={3} required value={newAnswer} onChange={(e) => setNewAnswer(e.target.value)}
                    placeholder="Tuliskan uraian jawaban..."
                    className="w-full p-2.5 text-xs border border-stone-200 rounded-lg bg-white text-stone-900 focus:outline-none focus:border-amber-500 transition-colors resize-none leading-relaxed"
                  />
                </div>
                <button type="submit" className="w-full py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold text-xs rounded-lg shadow-xs transition-all">
                  Sematkan FAQ
                </button>
              </form>

              {/* Monitor List FAQ */}
              <div className="md:col-span-7 space-y-3">
                <h4 className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Daftar FAQ Aktif ({faqs.length})</h4>
                {loadingFaqs ? (
                  <p className="text-xs text-stone-400 font-medium animate-pulse">Menyinkronkan repositori data FAQ...</p>
                ) : faqs.length === 0 ? (
                  <p className="text-xs text-stone-400 italic bg-stone-50 p-4 rounded-xl border border-dashed border-stone-200 text-center">Belum ada FAQ khusus yang disimpan.</p>
                ) : (
                  <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                    {faqs.map((item) => (
                      <div key={item.id} className="p-3 bg-stone-50/50 border border-stone-100 rounded-lg flex items-start justify-between gap-4 text-xs hover:border-amber-200/50 transition-all shadow-2xs">
                        <div className="space-y-1 min-w-0 flex-1">
                          <p className="font-bold text-stone-900 tracking-tight">Q: {item.q}</p>
                          <p className="text-stone-500 text-[11px] leading-relaxed break-words">A: {item.a}</p>
                        </div>
                        <button
                          type="button" onClick={() => handleDeleteFaq(item.id)}
                          className="px-2 py-0.5 text-[10px] font-bold text-stone-400 hover:text-red-600 border border-stone-200 hover:border-red-100 rounded-md hover:bg-red-50/50 transition-all shrink-0"
                        >
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* PANEL 3: MANAJEMEN KONTEN LEGALITAS */}
            <div className="bg-white rounded-xl border border-amber-200/30 p-5 shadow-xs space-y-4">
              <div className="border-b border-stone-100 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">Manajemen Konten Hukum & Legalitas</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Terms & Conditions</label>
                  <textarea 
                    rows={5} value={termsContent} onChange={(e) => setTermsContent(e.target.value)}
                    placeholder="Masukkan poin-poin syarat & ketentuan layanan website..."
                    className="w-full p-3 border border-stone-200 rounded-lg bg-stone-50/50 leading-relaxed text-stone-900 focus:outline-none focus:border-amber-500 font-medium resize-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Privacy Policy</label>
                  <textarea 
                    rows={5} value={privacyContent} onChange={(e) => setPrivacyContent(e.target.value)}
                    placeholder="Masukkan aturan kebijakan privasi penampungan data pelamar..."
                    className="w-full p-3 border border-stone-200 rounded-lg bg-stone-50/50 leading-relaxed text-stone-900 focus:outline-none focus:border-amber-500 font-medium resize-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* PANEL 4: MANAJEMEN SOSIAL MEDIA */}
            <div className="bg-white rounded-xl border border-amber-200/30 p-5 shadow-xs space-y-4">
              <div className="border-b border-stone-100 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">Manajemen Sosial Media Footer</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                {socialSchema.map((soc) => (
                  <div key={soc.urlKey} className="flex flex-col space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="block text-xs font-semibold text-stone-700">{soc.label}</label>
                      
                      <button
                        type="button"
                        onClick={() => handleUpdateSocialField(soc.activeKey, !(socialLinks as any)[soc.activeKey])}
                        className={`relative inline-flex h-4 w-8 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          (socialLinks as any)[soc.activeKey] ? "bg-amber-500" : "bg-stone-200"
                        }`}
                      >
                        <span className={`pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                          (socialLinks as any)[soc.activeKey] ? "translate-x-4" : "translate-x-0"
                        }`} />
                      </button>
                    </div>
                    <input
                      type="url" value={(socialLinks as any)[soc.urlKey]}
                      onChange={(e) => handleUpdateSocialField(soc.urlKey, e.target.value)}
                      placeholder={soc.placeholder}
                      className="w-full px-3 py-1.5 border border-stone-200 rounded-lg bg-stone-50/50 text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 font-mono transition-colors"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* PANEL 5: ATURAN BLOKIR AKSES NAVIGASI PUBLIK */}
            <div className="bg-white rounded-xl border border-amber-200/30 p-5 shadow-xs space-y-4">
              <div className="border-b border-stone-100 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">Aturan Blokir Akses Navigasi Publik</h3>
              </div>
              <div className="divide-y divide-stone-100 max-h-[300px] overflow-y-auto pr-2">
                {menuSchema.map((item) => (
                  <div key={item.key} className="flex items-center justify-between py-3">
                    <div className="min-w-0 flex-1 pr-4">
                      <p className="text-xs font-bold text-stone-900 tracking-tight">{item.label}</p>
                      <p className={`text-[10px] mt-0.5 font-medium ${lockedMenus[item.key] ? "text-red-600" : "text-green-700"}`}>
                        {lockedMenus[item.key] ? "Status: Dikunci (Akses Publik Ditutup)" : "Status: Terbuka untuk Publik"}
                      </p>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => handleToggleLock(item.key)}
                      className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        lockedMenus[item.key] ? "bg-red-500" : "bg-stone-200"
                      }`}
                    >
                      <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                        lockedMenus[item.key] ? "translate-x-5" : "translate-x-0"
                      }`} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-stone-100 flex justify-end">
                <button
                  type="button" disabled={saving} onClick={handleSaveSettings}
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all disabled:opacity-50"
                >
                  {saving ? "Menerapkan Aturan..." : "Simpan Konfigurasi Global"}
                </button>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}