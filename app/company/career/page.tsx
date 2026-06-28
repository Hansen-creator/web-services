"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, getDocs, doc, getDoc, setDoc, orderBy } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faLock, 
  faCircleNotch, 
  faMagnifyingGlass, 
  faGlobe, 
  faLocationDot, 
  faBriefcase, 
  faGraduationCap, 
  faThumbtack, 
  faPaperPlane,
  faFilter,
  faChevronDown,
  faCircleInfo,
  faTags
} from "@fortawesome/free-solid-svg-icons";

interface CareerItem {
  id: string;
  position: string;
  location: string;
  jobType: string; 
  jobdesk: string;
  requirement: string;
  notes: string;
}

export default function CareerGuestPage() {
  const [careers, setCareers] = useState<CareerItem[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [jobTypes, setJobTypes] = useState<string[]>([]);
  const [isPageLocked, setIsPageLocked] = useState(false);
  const [loading, setLoading] = useState(true);

  // State Fitur Pencarian & Filter Dropdown Multi-kombinasi
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [selectedJobType, setSelectedJobType] = useState("All"); 
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isTypeDropdownOpen, setIsTypeDropdownOpen] = useState(false); 

  // State Form Pelamar Digital
  const [selectedJobId, setSelectedJobId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [nik, setNik] = useState("");
  const [address, setAddress] = useState("");
  const [driveUrl, setDriveUrl] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formStatus, setFormStatus] = useState({ text: "", isError: false });

  // 🛠️ Efek Injeksi CDN SweetAlert2 Secara Dinamis agar Gratis Selamanya & Instan
  useEffect(() => {
    if (typeof window !== "undefined" && !document.getElementById("sweetalert2-cdn")) {
      const script = document.createElement("script");
      script.id = "sweetalert2-cdn";
      script.src = "https://cdn.jsdelivr.net/npm/sweetalert2@11";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    const fetchJobsLocationsAndTypes = async () => {
      try {
        const lockSnap = await getDoc(doc(db, "settings", "navigation"));
        if (lockSnap.exists() && lockSnap.data().career === true) {
          setIsPageLocked(true);
          setLoading(false);
          return;
        }

        const snapLocs = await getDocs(query(collection(db, "locations"), orderBy("name", "asc")));
        const locList: string[] = [];
        snapLocs.forEach((d) => {
          if (d.data().name) locList.push(d.data().name);
        });
        setLocations(locList);

        const snapTypes = await getDocs(query(collection(db, "jobTypes"), orderBy("name", "asc")));
        const typeList: string[] = [];
        snapTypes.forEach((d) => {
          if (d.data().name) typeList.push(d.data().name);
        });
        setJobTypes(typeList);

        const q = query(collection(db, "careers"));
        const querySnapshot = await getDocs(q);
        const activeList: CareerItem[] = [];

        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.isActive === true) {
            activeList.push({
              id: docSnap.id,
              position: data.position || "Posisi Baru",
              location: data.location || "Jakarta",
              jobType: data.jobType || "Full-time", 
              jobdesk: data.jobdesk || "",
              requirement: data.requirement || "",
              notes: data.notes || "",
            });
          }
        });

        setCareers(activeList);
        if (activeList.length > 0) setSelectedJobId(activeList[0].id);
      } catch (error) {
        console.error("Gagal memuat infrastruktur data karir:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobsLocationsAndTypes();
  }, []);

  const filteredCareers = careers.filter((job) => {
    const matchesSearch = job.position.toLowerCase().includes(searchQuery.toLowerCase().trim());
    const matchesLocation = selectedLocation === "All" || job.location === selectedLocation;
    const matchesJobType = selectedJobType === "All" || job.jobType === selectedJobType;
    return matchesSearch && matchesLocation && matchesJobType;
  });

  useEffect(() => {
    const availableFormJobs = careers.filter(
      (job) => (selectedLocation === "All" || job.location === selectedLocation) &&
               (selectedJobType === "All" || job.jobType === selectedJobType)
    );
    if (availableFormJobs.length > 0) {
      setSelectedJobId(availableFormJobs[0].id);
    } else {
      setSelectedJobId("");
    }
  }, [selectedLocation, selectedJobType, careers]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormStatus({ text: "", isError: false });

    const currentJob = careers.find(c => c.id === selectedJobId);

    if (!driveUrl.startsWith("http://") && !driveUrl.startsWith("https://")) {
      setFormStatus({ text: "Tautan dokumen resume harus diawali dengan http:// atau https://", isError: true });
      setSubmitting(false);
      return;
    }

    try {
      const newAppRef = doc(collection(db, "applications"));
      await setDoc(newAppRef, {
        careerId: selectedJobId,
        appliedPosition: currentJob ? `${currentJob.position} (${currentJob.jobType})` : "Umum",
        name: name.trim(),
        email: email.trim().toLowerCase(),
        nik: nik.trim(),
        address: address.trim(),
        driveUrl: driveUrl.trim(),
        createdAt: new Date().toISOString()
      });

      // 🛠️ INTEGRASI PREMIUM BERWARNA EMAS DENGAN SWEETALERT2 (GRATIS SELAMANYA)
      if ((window as any).Swal) {
        (window as any).Swal.fire({
          title: "<strong>Lamaran Terkirim!</strong>",
          icon: "success",
          html: `Halo <b>${name.trim()}</b>, berkas CV Anda untuk posisi <b>${currentJob?.position}</b> telah berhasil kami amankan di pusat data rekrutmen. Tim HR kami akan segera melakukan evaluasi berkas internal secara berkala.`,
          confirmButtonText: "Selesai",
          confirmButtonColor: "#d97706", // Warna Amber/Emas kustom sesuai tema branding Anda
          customClass: {
            popup: "rounded-2xl font-sans text-xs sm:text-sm",
            title: "text-zinc-900 font-black tracking-tight",
            confirmButton: "rounded-xl font-bold uppercase tracking-widest text-[10px] px-6 py-3"
          }
        });
      } else {
        // Fallback jika jaringan lambat memuat CDN
        alert(`🎉 Selamat ${name.trim()}!\nLamaran untuk posisi "${currentJob?.position}" berhasil dikirim.`);
      }

      setFormStatus({ text: "Berhasil! Berkas lamaran Anda telah terkirim secara resmi ke sistem rekrutmen kami.", isError: false });
      setName("");
      setEmail("");
      setNik("");
      setAddress("");
      setDriveUrl("");
    } catch (error) {
      console.error(error);
      setFormStatus({ text: "Gagal mengirim lembar lamaran ke database. Silakan coba lagi nanti.", isError: true });
      
      // 🛠️ Alert Error Menggunakan SweetAlert2
      if ((window as any).Swal) {
        (window as any).Swal.fire({
          icon: "error",
          title: "Pengiriman Gagal",
          text: "Terjadi kesalahan enkripsi sirkuit database. Silakan coba kirim ulang lembar formulir beberapa saat lagi.",
          confirmButtonColor: "#18181b"
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const jobTypeOptions = ["Full-time", "Part-time", "Contract", "Internship", "Remote"];

  if (!loading && isPageLocked) {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-between text-zinc-900">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-4 pt-32">
          <div className="max-w-md w-full text-center space-y-4 p-8 bg-white border border-amber-500/10 rounded-2xl shadow-[0_4px_25px_rgba(217,119,6,0.02)]">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto text-sm">
              <FontAwesomeIcon icon={faLock} />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-zinc-900">Peluang Karir Ditutup</h2>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Maaf, gerbang pengisian lowongan kerja dan karir publik saat ini sedang ditutup sementara oleh pihak administrator untuk evaluasi berkas internal.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 flex flex-col justify-between overflow-x-hidden antialiased">
      <div className="w-full flex flex-col relative">
        
        {/* Ambient Gold Mesh Glow Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[550px] pointer-events-none overflow-hidden opacity-25 z-0">
          <div className="absolute -top-40 left-1/4 w-[550px] h-[550px] rounded-full bg-gradient-to-br from-amber-100 to-yellow-200 blur-[130px] animate-pulse duration-[8000ms]" />
          <div className="absolute -top-30 right-1/4 w-[450px] h-[450px] rounded-full bg-gradient-to-br from-yellow-100 to-amber-200 blur-[120px] animate-pulse duration-[6000ms]" />
        </div>

        <Navbar />
        
        {/* Core Content Framework */}
        <main className="flex-1 pt-36 md:pt-44 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pb-24 w-full z-10 space-y-10">
          
          <header className="border-b border-amber-500/10 pb-6 space-y-3 text-center md:text-left">
            <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest text-amber-800 bg-amber-50 border border-amber-500/20 px-4 py-1.5 rounded-full shadow-sm">
              Join Our Squad
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight mt-1">
              Peluang Karir & Kemitraan
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 font-bold max-w-3xl leading-relaxed">
              Temukan spesifikasi posisi talenta rekayasa digital yang sesuai di bawah ini. Pastikan Anda memilih dan melamar posisi yang akurat serta relevan dengan rekam jejak pengalaman profesional Anda sebelumnya.
            </p>
          </header>

          {/* BAR PENCARIAN & PANEL MULTI FILTER */}
          <section className="flex flex-col md:flex-row items-stretch md:items-center gap-3 w-full relative z-30">
            
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-zinc-400 text-xs">
                <FontAwesomeIcon icon={faMagnifyingGlass} />
              </span>
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama jabatan / posisi lowongan kerja..." 
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-amber-500/15 rounded-xl text-xs font-bold focus:outline-none focus:border-amber-500/40 shadow-sm transition-all"
              />
            </div>

            {/* BUTTON TRIGGER FILTER 1: WILAYAH INTERAKTIF */}
            <div className="relative">
              <button
                type="button"
                onClick={() => { setIsDropdownOpen(!isDropdownOpen); setIsTypeDropdownOpen(false); }}
                className="w-full h-full px-5 py-3.5 bg-white border border-amber-500/15 hover:border-amber-500/30 rounded-xl text-xs font-black uppercase tracking-wider text-zinc-700 flex items-center justify-between gap-3 shadow-sm min-w-[170px]"
              >
                <span className="inline-flex items-center gap-2">
                  <FontAwesomeIcon icon={faFilter} className="text-amber-600 text-[10px]" />
                  {selectedLocation === "All" ? "Semua Wilayah" : selectedLocation}
                </span>
                <FontAwesomeIcon icon={faChevronDown} className={`text-[9px] text-zinc-400 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-amber-500/20 rounded-xl shadow-lg py-2 z-50">
                  <button
                    type="button"
                    onClick={() => { setSelectedLocation("All"); setIsDropdownOpen(false); }}
                    className={`w-full text-left px-4 py-2 text-xs font-bold flex items-center justify-between ${selectedLocation === "All" ? "bg-amber-50 text-amber-700" : "text-zinc-600 hover:bg-zinc-50"}`}
                  >
                    <span className="inline-flex items-center gap-2"><FontAwesomeIcon icon={faGlobe} className="text-[10px]" />Semua Wilayah</span>
                    <span className="text-[10px] bg-zinc-100 text-zinc-400 px-1.5 py-0.5 rounded font-mono font-black">{careers.length}</span>
                  </button>

                  {locations.map((loc, idx) => {
                    const count = careers.filter(c => c.location === loc).length;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => { setSelectedLocation(loc); setIsDropdownOpen(false); }}
                        className={`w-full text-left px-4 py-2 text-xs font-bold flex items-center justify-between ${selectedLocation === loc ? "bg-amber-50 text-amber-700" : "text-zinc-600 hover:bg-zinc-50"}`}
                      >
                        <span className="inline-flex items-center gap-2"><FontAwesomeIcon icon={faLocationDot} className="text-[10px]" />{loc}</span>
                        <span className="text-[10px] bg-zinc-100 text-zinc-400 px-1.5 py-0.5 rounded font-mono font-black">{count}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* BUTTON TRIGGER FILTER 2: JENIS KATEGORI DINAMIS FIRESTORE */}
            <div className="relative">
              <button
                type="button"
                onClick={() => { setIsTypeDropdownOpen(!isTypeDropdownOpen); setIsDropdownOpen(false); }}
                className="w-full h-full px-5 py-3.5 bg-white border border-amber-500/15 hover:border-amber-500/30 rounded-xl text-xs font-black uppercase tracking-wider text-zinc-700 flex items-center justify-between gap-3 shadow-sm min-w-[170px]"
              >
                <span className="inline-flex items-center gap-2">
                  <FontAwesomeIcon icon={faTags} className="text-amber-600 text-[10px]" />
                  {selectedJobType === "All" ? "Semua Kategori" : selectedJobType}
                </span>
                <FontAwesomeIcon icon={faChevronDown} className={`text-[9px] text-zinc-400 transition-transform ${isTypeDropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {isTypeDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-amber-500/20 rounded-xl shadow-lg py-2 z-50">
                  <button
                    type="button"
                    onClick={() => { setSelectedJobType("All"); setIsTypeDropdownOpen(false); }}
                    className={`w-full text-left px-4 py-2 text-xs font-bold flex items-center justify-between ${selectedJobType === "All" ? "bg-amber-50 text-amber-700" : "text-zinc-600 hover:bg-zinc-50"}`}
                  >
                    <span className="inline-flex items-center gap-2">Semua Kategori</span>
                    <span className="text-[10px] bg-zinc-100 text-zinc-400 px-1.5 py-0.5 rounded font-mono font-black">{careers.length}</span>
                  </button>

                  {jobTypes.map((type, idx) => {
                    const count = careers.filter(c => c.jobType === type).length;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => { setSelectedJobType(type); setIsTypeDropdownOpen(false); }}
                        className={`w-full text-left px-4 py-2 text-xs font-bold flex items-center justify-between ${selectedJobType === type ? "bg-amber-50 text-amber-700" : "text-zinc-600 hover:bg-zinc-50"}`}
                      >
                        <span>{type}</span>
                        <span className="text-[10px] bg-zinc-100 text-zinc-400 px-1.5 py-0.5 rounded font-mono font-black">{count}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

          </section>

          {/* SPLIT GRID LAYOUT */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full relative z-10">
            
            {/* KIRI: PANEL DAFTAR LOWONGAN KERJA */}
            <div className="lg:col-span-7 space-y-6">
              <h2 className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Hasil Pencarian Karir</h2>
              
              {loading ? (
                <div className="py-16 text-center space-y-3">
                  <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-xl text-amber-500" />
                  <p className="text-zinc-400 text-xs font-mono tracking-widest uppercase animate-pulse">Menghubungkan pusat rekrutmen data...</p>
                </div>
              ) : filteredCareers.length === 0 ? (
                <div className="p-8 bg-white rounded-2xl border border-amber-500/15 text-center text-zinc-400 text-xs font-bold italic shadow-sm">
                  Tidak ada lowongan aktif yang cocok dengan kriteria filter multi-kombinasi Anda.
                </div>
              ) : (
                filteredCareers.map((job) => (
                  <article key={job.id} className="bg-white p-6 rounded-2xl border border-amber-500/15 shadow-sm hover:shadow-md hover:border-amber-500/30 transition-all duration-300 space-y-5 group">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-500/10 pb-3.5">
                      <h3 className="text-lg font-black text-zinc-900 tracking-tight group-hover:text-amber-600 transition-colors">
                        {job.position}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-black text-zinc-700 bg-zinc-100 border px-2.5 py-1 rounded-md font-mono uppercase tracking-wider">
                          {job.jobType || "General"}
                        </span>
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-500/20 px-2.5 py-1 rounded-md font-mono uppercase tracking-wider inline-flex items-center gap-1">
                          <FontAwesomeIcon icon={faLocationDot} className="text-[9px]" />
                          {job.location}
                        </span>
                      </div>
                    </div>
                    
                    <div className="space-y-1.5">
                      <h4 className="text-[9px] font-black uppercase tracking-widest text-zinc-400 inline-flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faBriefcase} className="text-amber-500/60" />
                        Deskripsi Pekerjaan
                      </h4>
                      <p className="text-xs text-zinc-500 leading-relaxed whitespace-pre-line font-bold">{job.jobdesk}</p>
                    </div>

                    <div className="space-y-1.5">
                      <h4 className="text-[9px] font-black uppercase tracking-widest text-zinc-400 inline-flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faGraduationCap} className="text-amber-500/60" />
                        Kualifikasi Syarat
                      </h4>
                      <p className="text-xs text-zinc-500 leading-relaxed whitespace-pre-line font-bold">{job.requirement}</p>
                    </div>

                    {job.notes && (
                      <div className="bg-amber-50/40 border border-amber-500/20 p-4 rounded-xl space-y-1.5">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-800 flex items-center gap-1.5 font-mono">
                          <FontAwesomeIcon icon={faThumbtack} className="text-amber-600" />
                          Catatan:
                        </h4>
                        <p className="text-xs text-amber-900 italic font-bold leading-relaxed whitespace-pre-line">{job.notes}</p>
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>

            {/* KANAN: FORM DIGITAL SUBMIT APPLICATION */}
            <div className="lg:col-span-5 lg:sticky lg:top-36 w-full space-y-4 animate-fade-in">
              <div className="bg-amber-50 border border-amber-500/30 p-4 rounded-2xl flex items-start gap-3">
                <div className="text-amber-600 mt-0.5 text-sm flex-shrink-0">
                  <FontAwesomeIcon icon={faCircleInfo} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-amber-900 uppercase tracking-wide">Pemberitahuan Penting</h4>
                  <p className="text-[11px] text-amber-800 font-bold leading-relaxed">
                    Seluruh tahapan proses rekrutmen dan seleksi kandidat di platform kami <span className="underline decoration-2 text-amber-950 font-black">TIDAK DIPUNGUT BIAYA APAPUN (100% GRATIS)</span>. Waspadalah terhadap penipuan.
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-amber-500/15 shadow-sm space-y-5">
                <div>
                  <h2 className="text-base font-black tracking-tight text-zinc-900">Formulir Lamaran Digital</h2>
                  <p className="text-[10px] text-zinc-400 font-bold">Lengkapi rincian berkas biodata CV Anda dengan valid.</p>
                </div>

                {formStatus.text && (
                  <div className={`p-4 text-xs font-bold rounded-xl border ${formStatus.isError ? "bg-red-50 border-red-200 text-red-700" : "bg-green-50 border-green-200 text-green-700"}`}>
                    {formStatus.text}
                  </div>
                )}

                {careers.filter((c) => (selectedLocation === "All" || c.location === selectedLocation) && (selectedJobType === "All" || c.jobType === selectedJobType)).length > 0 ? (
                  <form onSubmit={handleApply} className="space-y-4 text-xs font-bold">
                    <div>
                      <label className="block text-[9px] font-black text-zinc-400 uppercase tracking-wider mb-1">Pilih Posisi Penempatan</label>
                      <select 
                        value={selectedJobId} 
                        onChange={(e) => setSelectedJobId(e.target.value)} 
                        className="w-full p-2.5 rounded-xl border border-amber-500/15 bg-white text-xs font-bold text-zinc-800 focus:outline-none focus:border-amber-500/40 shadow-sm"
                      >
                        {careers
                          .filter((c) => (selectedLocation === "All" || c.location === selectedLocation) && (selectedJobType === "All" || c.jobType === selectedJobType))
                          .map(c => (
                            <option key={c.id} value={c.id} className="text-zinc-900">
                              {c.position} [{c.jobType || "General"}] ({c.location})
                            </option>
                          ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-zinc-400 uppercase tracking-wider mb-1">Nama Lengkap Pelamar</label>
                      <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2.5 rounded-xl border border-amber-500/15 bg-white text-zinc-800 focus:outline-none focus:border-amber-500/40 shadow-sm" placeholder="Masukkan nama lengkap sesuai KTP" />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-zinc-400 uppercase tracking-wider mb-1">Alamat Email Gmail Resmi</label>
                      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-2.5 rounded-xl border border-amber-500/15 bg-white font-mono text-zinc-800 focus:outline-none focus:border-amber-500/40 shadow-sm" placeholder="username@gmail.com" />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-zinc-400 uppercase tracking-wider mb-1">Nomor Induk Kependudukan (NIK)</label>
                      <input type="text" required maxLength={16} value={nik} onChange={(e) => setNik(e.target.value.replace(/\D/g, ""))} className="w-full p-2.5 rounded-xl border border-amber-500/15 bg-white font-mono text-zinc-800 focus:outline-none focus:border-amber-500/40 shadow-sm" placeholder="Contoh: 31730XXXXXXXXXXX" />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-zinc-400 uppercase tracking-wider mb-1">Alamat Domisili Sekarang</label>
                      <textarea rows={2} required value={address} onChange={(e) => setAddress(e.target.value)} className="w-full p-2.5 rounded-xl border border-amber-500/15 bg-white text-xs text-zinc-800 focus:outline-none focus:border-amber-500/40 shadow-sm leading-relaxed" placeholder="Tulis alamat rumah domisili aktif saat ini" />
                    </div>

                    <div>
                      <label className="block text-[9px] font-black text-zinc-400 uppercase tracking-wider mb-1">Tautan Berkas Resume (Google Drive)</label>
                      <input type="url" required value={driveUrl} onChange={(e) => setDriveUrl(e.target.value)} className="w-full p-2.5 rounded-xl border border-amber-500/15 bg-white text-amber-700 font-mono focus:outline-none focus:border-amber-500/40 shadow-sm" placeholder="https://drive.google.com/file/d/..." />
                    </div>

                    <button 
                      type="submit" disabled={submitting} 
                      className="w-full py-3.5 bg-zinc-950 hover:bg-amber-600 text-white font-black rounded-xl shadow-sm mt-2 transition-all duration-300 uppercase tracking-widest text-[10px] inline-flex items-center justify-center gap-2 disabled:bg-zinc-400 disabled:cursor-not-allowed"
                    >
                      {submitting ? (
                        <><FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-xs" />Mengunggah Lamaran...</>
                      ) : (
                        <><FontAwesomeIcon icon={faPaperPlane} className="text-[9px]" />Kirim Lamaran Pekerjaan</>
                      )}
                    </button>
                  </form>
                ) : (
                  <p className="text-xs text-zinc-400 italic text-center py-4 font-bold">Kotak input aplikasi terkunci sementara karena kuota lowongan di filter terpilih kosong.</p>
                )}
              </div>
            </div>

          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}