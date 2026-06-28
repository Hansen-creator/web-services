// src/app/legal/about/page.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faLock, 
  faCircleNotch, 
  faLightbulb, 
  faRocket, 
  faBrain, 
  faChevronLeft,
  faChevronRight,
  faChevronDown,
  faFilter,
  faGlobe, 
  faQuoteRight
} from "@fortawesome/free-solid-svg-icons";

interface DynamicAboutData {
  vision: string;
  mission: string;
  valuesContent: string;
}

interface TeamMember {
  id: string;
  name: string;
  role: string;
  photo: string;
  initial: string;
  color: string;
  quote?: string;
}

interface MilestoneItem {
  id: string;
  year: string;
  phase: string;
  title: string;
  desc: string;
  status: string;
  isVisible?: boolean;
}

export default function AboutGuestPage() {
  const [dynamicData, setDynamicData] = useState<DynamicAboutData>({
    vision: "Menjadi mitra solusi digital terdepan yang menginspirasi transformasi teknologi secara global.",
    mission: "1. Menghadirkan produk software berkualitas tinggi.\n2. Membantu digitalisasi sektor industri bisnis.",
    valuesContent: "Integrity, Innovation, Excellence, Collaboration"
  });

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    { id: "member1", name: "Aulia", role: "Chief Executive Officer", photo: "", initial: "A", color: "from-amber-500 to-amber-600", quote: "Kepemimpinan transformasional didorong oleh inovasi berkelanjutan dan integritas arsitektur." },
    { id: "member3", name: "Fasia", role: "Chief Product Officer", photo: "", initial: "F", color: "from-yellow-500 to-amber-600", quote: "Mendesain fungsionalitas dengan mengutamakan kenyamanan sirkuit interaksi pengalaman pengguna." },
    { id: "member2", name: "Given", role: "Chief Technology Officer", photo: "", initial: "G", color: "from-amber-400 to-amber-500", quote: "Skalabilitas komputasi cloud dan clean code adalah pondasi mutlak ekosistem masa depan." },
    { id: "member4", name: "Hansen Pratama", role: "Chief Machine Learning Officer", photo: "", initial: "H", color: "from-amber-600 to-amber-700", quote: "Mengompilasi model prediktif kustom guna mengekstrak kecerdasan buatan dari data historis." }
  ]);

  const [dbMilestones, setDbMilestones] = useState<MilestoneItem[]>([]);
  const [uniqueYears, setUniqueYears] = useState<string[]>([]);
  
  const [selectedYear, setSelectedYear] = useState<string>("ALL");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isPageLocked, setIsPageLocked] = useState(false);
  const [loading, setLoading] = useState(true);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const getMilestoneIcon = (status: string) => {
    if (status === "Completed") return faLightbulb;
    if (status === "In Progress") return faRocket;
    return faBrain;
  };

  // Event listener untuk menutup dropdown jika pengguna mengeklik di luar area komponen
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchLiveAboutAndMilestoneData = async () => {
      try {
        const lockSnap = await getDoc(doc(db, "settings", "navigation"));
        if (lockSnap.exists() && lockSnap.data().aboutUs === true) {
          setIsPageLocked(true);
          setLoading(false);
          return;
        }

        const [aboutSnap, teamSnap, milestonesSnap] = await Promise.all([
          getDoc(doc(db, "pages", "about")),
          getDoc(doc(db, "pages", "about_us_team")),
          getDocs(collection(db, "milestones"))
        ]);

        if (aboutSnap.exists()) {
          const data = aboutSnap.data();
          setDynamicData({
            vision: data.vision || dynamicData.vision,
            mission: data.mission || dynamicData.mission,
            valuesContent: data.valuesContent || dynamicData.valuesContent,
          });
        }

        if (teamSnap.exists() && teamSnap.data().members) {
          const membersList: TeamMember[] = teamSnap.data().members;
          membersList.sort((a, b) => a.name.localeCompare(b.name));
          setTeamMembers(membersList);
        } else {
          setTeamMembers((prev) => [...prev].sort((a, b) => a.name.localeCompare(b.name)));
        }

        if (!milestonesSnap.empty) {
          const mList: MilestoneItem[] = [];
          milestonesSnap.forEach((d) => {
            const mData = d.data();
            const visible = mData.isVisible !== undefined ? mData.isVisible : true;
            
            if (visible) {
              mList.push({
                id: d.id,
                year: mData.year || "",
                phase: mData.phase || "",
                title: mData.title || "",
                desc: mData.desc || "",
                status: mData.status || "Upcoming",
                isVisible: visible
              });
            }
          });

          mList.sort((a, b) => a.year.localeCompare(b.year) || a.phase.localeCompare(b.phase));
          setDbMilestones(mList);

          const years = Array.from(new Set(mList.map((m) => m.year))).sort((a, b) => a.localeCompare(b));
          setUniqueYears(years);
        }

      } catch (error) {
        console.error("Gagal terhubung ke Firestore, memuat data default:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLiveAboutAndMilestoneData();
  }, []);

  const activeMilestones = selectedYear === "ALL" 
    ? dbMilestones 
    : dbMilestones.filter((m) => m.year === selectedYear);

  const handleScroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const { scrollLeft, clientWidth } = scrollContainerRef.current;
      const scrollAmount = clientWidth * 0.75; 
      scrollContainerRef.current.scrollTo({
        left: direction === "left" ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: "smooth"
      });
    }
  };

  if (!loading && isPageLocked) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex flex-col justify-between text-zinc-900">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-4 pt-32">
          <div className="max-w-md w-full text-center space-y-4 p-8 bg-white border border-zinc-200 rounded-2xl shadow-[0_4px_25px_rgba(0,0,0,0.02)]">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto text-xs border border-amber-500/10">
              <FontAwesomeIcon icon={faLock} />
            </div>
            <h2 className="text-lg font-bold tracking-tight text-zinc-900">Informasi Profil Ditutup</h2>
            <p className="text-xs text-zinc-500 leading-relaxed">Maaf, halaman profil korporat saat ini sedang dinonaktifkan sementara oleh administrator untuk pembaharuan berkala.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-zinc-900 flex flex-col justify-between overflow-x-hidden antialiased">
      <div className="w-full flex flex-col relative">
        
        {/* Background Overlay Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] bg-[size:5rem_5rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_60%,transparent_100%)] opacity-[0.25] pointer-events-none z-0" />
        
        {/* Ambient Premium Gold Mesh Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] pointer-events-none overflow-hidden opacity-30 z-0">
          <div className="absolute -top-40 left-1/3 w-[650px] h-[650px] rounded-full bg-amber-200/30 blur-[140px] animate-pulse duration-[10000ms]" />
          <div className="absolute -top-20 right-1/3 w-[450px] h-[450px] rounded-full bg-yellow-100/20 blur-[110px]" />
        </div>

        <Navbar />
        
        <main className="flex-1 pt-36 md:pt-44 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pb-28 space-y-28 w-full z-10">
          
          {/* SECTION 1: HERO BRANDING */}
          <section className="w-full text-center space-y-6 max-w-4xl mx-auto pb-4">
            <span className="inline-flex items-center text-[10px] font-bold uppercase tracking-widest text-amber-800 bg-amber-50 border border-amber-500/20 px-4 py-1.5 rounded-full shadow-3xs">
              Inovasi Agil
            </span>
            <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl text-zinc-900 leading-[1.15] max-w-3xl mx-auto">
              Akselerasi Ide Menjadi <span className="bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 bg-clip-text text-transparent">Infrastruktur Digital Valid</span>
            </h1>
            <p className="text-zinc-500 leading-relaxed text-xs sm:text-sm font-medium max-w-2xl mx-auto">
              Kami adalah kolektif rekayasa teknologi tahap awal yang fokus membangun pondasi digital minimum viable product (MVP) secara cepat, tangguh, dan adaptif. Kami mengeliminasi kerumitan teknis agar bisnis Anda dapat meluncur ke pasar dengan sirkuit produk yang siap bertumbuh secara modular.
            </p>
          </section>

          {/* SECTION 2: VISION, MISSION & VALUES */}
          {loading ? (
            <div className="py-12 text-center space-y-3">
              <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-xl text-amber-600" />
              <p className="text-zinc-400 text-[10px] font-mono tracking-widest uppercase animate-pulse">Sinkronisasi visi misi...</p>
            </div>
          ) : (
            <section className="w-full border-t border-zinc-200/60 pt-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-7 rounded-2xl border border-zinc-200 shadow-[0_4px_20px_rgba(0,0,0,0.01)] flex flex-col justify-between group hover:border-zinc-300 transition-all duration-300">
                  <div className="space-y-3">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-amber-600 font-mono">01 / Objective</span>
                    <h3 className="text-base font-bold tracking-tight text-zinc-950 border-b border-zinc-100 pb-2.5 group-hover:text-amber-600 transition-colors duration-300">Visi Kami</h3>
                    <p className="text-zinc-500 text-xs leading-relaxed font-medium whitespace-pre-line break-words">{dynamicData.vision}</p>
                  </div>
                </div>
                
                <div className="bg-white p-7 rounded-2xl border border-zinc-200 shadow-[0_4px_20px_rgba(0,0,0,0.01)] flex flex-col justify-between group hover:border-zinc-300 transition-all duration-300">
                  <div className="space-y-3">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-amber-600 font-mono">02 / Execution</span>
                    <h3 className="text-base font-bold tracking-tight text-zinc-950 border-b border-zinc-100 pb-2.5 group-hover:text-amber-600 transition-colors duration-300">Misi Kami</h3>
                    <p className="text-zinc-500 text-xs leading-relaxed font-medium whitespace-pre-line break-words">{dynamicData.mission}</p>
                  </div>
                </div>
                
                <div className="bg-white p-7 rounded-2xl border border-zinc-200 shadow-[0_4px_20px_rgba(0,0,0,0.01)] flex flex-col justify-between group hover:border-zinc-300 transition-all duration-300">
                  <div className="space-y-3">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-amber-600 font-mono">03 / Culture</span>
                    <h3 className="text-base font-bold tracking-tight text-zinc-950 border-b border-zinc-100 pb-2.5 group-hover:text-amber-600 transition-colors duration-300">Nilai Utama</h3>
                    <p className="text-zinc-600 text-xs leading-relaxed font-mono font-bold tracking-wide break-words bg-[#fafafa] p-3 rounded-xl border border-zinc-200 text-center">
                      {dynamicData.valuesContent}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* SECTION 3: RECONSTRUCTED DRAG TRACK TIMELINE WITH INTEGRATED PREMIUM DROPDOWN */}
          {!loading && dbMilestones.length > 0 && (
            <section className="space-y-8 border-t border-zinc-200 pt-16 relative">
              
              {/* Header Lini Masa */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 max-w-6xl mx-auto">
                <div className="space-y-1 text-left flex-1 min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-600 font-mono">Corporate Journey Track</span>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900">Alur Pengembaraan Usaha</h2>
                  <p className="text-xs text-zinc-400 font-medium">Gunakan tombol penyaring terpadu untuk memilih tahun pencapaian secara ringkas.</p>
                </div>

                {/* AREA DROPDOWN DAN KONTROL NAVIGASI (SOLUSI COMPACT & ANTI OVERFLOW) */}
                <div className="flex items-center gap-3 shrink-0 relative">
                  
                  {/* Komponen Dropdown Terpadu dalam Satu Tombol / Icon */}
                  <div className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="px-4 py-2 bg-white border border-zinc-200 hover:border-zinc-300 text-zinc-800 text-[11px] font-bold rounded-xl shadow-3xs transition-all flex items-center gap-2.5 min-w-[130px] justify-between focus:outline-none"
                    >
                      <span className="flex items-center gap-1.5">
                        <FontAwesomeIcon icon={selectedYear === "ALL" ? faGlobe : faFilter} className="text-[10px] text-amber-600" />
                        {selectedYear === "ALL" ? "Semua Tahun" : `Tahun ${selectedYear}`}
                      </span>
                      <FontAwesomeIcon icon={faChevronDown} className={`text-[9px] text-zinc-400 transition-transform duration-300 ${isDropdownOpen ? "rotate-180" : ""}`} />
                    </button>

                    {/* Menu Panel Dropdown */}
                    {isDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-44 bg-white border border-zinc-100 rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.08)] p-1.5 z-50 animate-fadeIn space-y-0.5">
                        <button
                          type="button"
                          onClick={() => { setSelectedYear("ALL"); setIsDropdownOpen(false); }}
                          className={`w-full text-left px-3 py-2 text-[11px] font-bold rounded-lg flex items-center gap-2 transition-colors ${
                            selectedYear === "ALL" ? "bg-amber-500 text-white" : "text-zinc-600 hover:bg-zinc-50 hover:text-amber-600"
                          }`}
                        >
                          <FontAwesomeIcon icon={faGlobe} className="text-[9px]" />
                          Semua Tahun
                        </button>
                        {uniqueYears.map((year) => (
                          <button
                            key={year}
                            type="button"
                            onClick={() => { setSelectedYear(year); setIsDropdownOpen(false); }}
                            className={`w-full text-left px-3 py-2 text-[11px] font-bold rounded-lg transition-colors ${
                              selectedYear === year ? "bg-amber-500 text-white" : "text-zinc-600 hover:bg-zinc-50 hover:text-amber-600"
                            }`}
                          >
                            Tahun {year}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Tombol Panah Navigasi Track Slider */}
                  <div className="flex items-center gap-1 shrink-0 border-l border-zinc-200 pl-3">
                    <button 
                      type="button" onClick={() => handleScroll("left")}
                      className="w-8 h-8 rounded-xl bg-white border border-zinc-200 text-zinc-600 hover:text-amber-600 hover:border-zinc-300 flex items-center justify-center text-xs transition-colors shadow-3xs focus:outline-none"
                    >
                      <FontAwesomeIcon icon={faChevronLeft} />
                    </button>
                    <button 
                      type="button" onClick={() => handleScroll("right")}
                      className="w-8 h-8 rounded-xl bg-white border border-zinc-200 text-zinc-600 hover:text-amber-600 hover:border-zinc-300 flex items-center justify-center text-xs transition-colors shadow-3xs focus:outline-none"
                    >
                      <FontAwesomeIcon icon={faChevronRight} />
                    </button>
                  </div>

                </div>
              </div>

              {/* CARD SLIDER TRACK AXIS */}
              <div className="relative w-full">
                <div className="absolute top-[38px] left-0 right-0 h-[2px] bg-gradient-to-r from-amber-500/40 via-zinc-200 to-transparent z-0" />

                <div 
                  ref={scrollContainerRef}
                  className="w-full flex items-start gap-6 overflow-x-auto pt-2 pb-6 px-2 scroll-smooth scrollbar-none snap-x snap-mandatory z-10 relative"
                >
                  {activeMilestones.map((step) => (
                    <div 
                      key={step.id} 
                      className="w-[290px] sm:w-[320px] shrink-0 snap-start flex flex-col space-y-5 group animate-fadeIn"
                    >
                      <div className="flex items-center relative z-10 pl-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center border shadow-sm transition-all duration-500 group-hover:rotate-6 group-hover:scale-105 ${
                          step.status === "Completed" 
                            ? "bg-zinc-950 border-zinc-950 text-white" 
                            : step.status === "In Progress"
                            ? "bg-white border-amber-500 text-amber-600 animate-pulse"
                            : "bg-zinc-50 border-zinc-200 text-zinc-400"
                        }`}>
                          <FontAwesomeIcon icon={getMilestoneIcon(step.status)} className="text-sm" />
                        </div>
                        <div className="h-[1px] w-4 bg-zinc-200 group-hover:bg-amber-500/40 transition-colors" />
                        <span className="text-[10px] font-mono font-bold tracking-wider text-zinc-400 group-hover:text-amber-700 uppercase transition-colors">
                          ● {step.status}
                        </span>
                      </div>

                      <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-3.5 shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-[0_12px_30px_rgba(0,0,0,0.03)] hover:border-zinc-300 transition-all duration-300 min-h-[170px] flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="text-[10px] font-bold font-mono tracking-wider text-amber-800 bg-amber-500/5 px-2.5 py-0.5 rounded border border-amber-500/10 w-fit">
                            {step.year} — {step.phase}
                          </div>
                          <h4 className="text-xs sm:text-sm font-bold text-zinc-950 tracking-tight leading-snug group-hover:text-amber-600 transition-colors line-clamp-2">
                            {step.title}
                          </h4>
                          <p className="text-zinc-500 text-[11px] sm:text-xs leading-relaxed font-medium break-words line-clamp-4 whitespace-pre-line">
                            {step.desc}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 4: MEET OUR BOARD OF DIRECTORS */}
          <section className="space-y-12 border-t border-zinc-200 pt-16">
            <div className="text-center space-y-2 max-w-md mx-auto">
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-amber-700 bg-amber-500/5 border border-amber-500/10 px-3 py-1 rounded-full font-mono">
                Leadership
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900">Meet Our Board of Directors</h2>
              <p className="text-xs text-zinc-400 leading-relaxed font-medium">Formasi eksekutif terurut alfabetis A-Z dikemas dalam arsitektur horizontal bertingkat premium.</p>
            </div>

            <div className="w-full flex flex-col gap-6 max-w-4xl mx-auto">
              {teamMembers.map((member, idx) => {
                const isPhotoRight = idx % 2 === 0;

                return (
                  <div 
                    key={member.id} 
                    className={`w-full group relative bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 sm:gap-10 transition-all duration-500 overflow-hidden shadow-[0_4px_25px_rgba(0,0,0,0.01)] hover:border-zinc-300 hover:shadow-[0_12px_40px_rgba(0,0,0,0.03)] ${
                      isPhotoRight ? "sm:flex-row text-left" : "sm:flex-row-reverse text-left sm:text-right"
                    }`}
                  >
                    <div className={`absolute w-64 h-64 rounded-full bg-amber-100/10 blur-3xl pointer-events-none transition-all duration-700 -z-10 group-hover:bg-amber-100/20 ${
                      isPhotoRight ? "-right-20 -top-20" : "-left-20 -bottom-20"
                    }`} />

                    {member.quote && (
                      <FontAwesomeIcon 
                        icon={faQuoteRight} 
                        className={`absolute text-[75px] text-zinc-50 pointer-events-none transform -z-10 transition-all duration-700 group-hover:scale-105 group-hover:text-zinc-100/70 ${
                          isPhotoRight ? "right-32 bottom-2" : "left-32 top-2"
                        }`}
                      />
                    )}

                    <div className="flex-1 space-y-3 min-w-0 relative z-10 w-full">
                      <div className={`space-y-1 flex flex-col ${isPhotoRight ? "items-start" : "items-start sm:items-end"}`}>
                        <h4 className="text-base sm:text-lg font-bold text-zinc-950 tracking-tight group-hover:text-amber-600 transition-colors duration-300 break-words max-w-full">
                          {member.name}
                        </h4>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-widest font-mono bg-[#fafafa] text-zinc-500 border border-zinc-200 group-hover:bg-amber-50 group-hover:text-amber-800 group-hover:border-amber-500/20 transition-all duration-300">
                          {member.role}
                        </span>
                      </div>

                      {member.quote && (
                        <div className={`pt-3 border-t border-zinc-100 flex w-full ${
                          isPhotoRight ? "justify-start text-left" : "justify-start sm:justify-end text-left sm:text-right"
                        }`}>
                          <p className="text-xs text-zinc-400 italic leading-relaxed font-medium max-w-xl">
                            "{member.quote}"
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="relative shrink-0 z-10 order-first sm:order-none">
                      <div className="absolute inset-0 rounded-full border border-dashed border-zinc-200 group-hover:border-amber-500/30 group-hover:rotate-45 transition-all duration-700" />
                      
                      <div className="w-20 h-20 sm:w-24 sm:h-24 m-1.5 rounded-full p-1 bg-white border border-zinc-200 flex items-center justify-center shadow-3xs group-hover:border-amber-500/20 transition-colors duration-500">
                        <div className="w-full h-full rounded-full overflow-hidden border border-zinc-100 flex items-center justify-center bg-[#fafafa] relative">
                          {member.photo ? (
                            <img 
                              src={member.photo} 
                              alt={member.name} 
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" 
                            />
                          ) : (
                            <div className={`w-full h-full bg-gradient-to-br ${member.color || "from-amber-500 to-amber-700"} text-white font-black text-xl flex items-center justify-center tracking-wider`}>
                              {member.initial || (member.name ? member.name.charAt(0).toUpperCase() : "?")}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          </section>

        </main>
      </div>

      <Footer />
    </div>
  );
}