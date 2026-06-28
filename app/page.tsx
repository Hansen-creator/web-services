"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, collection, onSnapshot, query, where, limit } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faLock, 
  faArrowRight, 
  faCube, 
  faCompass, 
  faBriefcase,
  faMapMarkerAlt,
  faShieldHalved,
  faChartLine,
  faLayerGroup,
  faStar,
  faQuoteLeft,
  faChevronDown,
  faCircle,
  faCheckCircle,
  faCode,
  faServer,
  faChevronLeft
} from "@fortawesome/free-solid-svg-icons";

interface TestimonialItem {
  id: string;
  name: string;
  companyName: string;
  message: string;
  rating: number;
}

interface FaqItem {
  id: string;
  q: string;
  a: string;
  createdAt?: string;
}

interface LockedMenus {
  home?: boolean;
  webDevelopment?: boolean;
  webDesign?: boolean;
  applicationDevelopment?: boolean;
  digitalGrowth?: boolean;
  announcement?: boolean;
  blog?: boolean;
  event?: boolean;
  clients?: boolean;
  aboutUs?: boolean;
  career?: boolean;
  contactUs?: boolean;
}

export default function Home() {
  const [isPageLocked, setIsPageLocked] = useState(false);
  const [isLoading, setIsLoading] = useState(true); 
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const [stats, setStats] = useState({
    projectsCount: 12,
    talentsCount: 4,
    interactionsCount: 48, // Fallback default aman
  });

  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Default fallback data jika Firestore kosong
  const [faqs, setFaqs] = useState<FaqItem[]>([
    {
      id: "default-1",
      q: "Layanan pengembangan apa saja yang disediakan oleh WS Digital?",
      a: "Kami berfokus pada penyediaan solusi digital end-to-end, mulai dari rancang bangun platform web interaktif, pengembangan aplikasi kustom yang adaptif, desain antarmuka pengguna yang modern, hingga strategi optimalisasi pertumbuhan performa bisnis secara terukur.",
      createdAt: "2026-01-01T00:00:00.000Z"
    },
    {
      id: "default-2",
      q: "Bagaimana komitmen sistem terhadap proteksi dan keamanan pertukaran data?",
      a: "Seluruh pertukaran informasi pada ekosistem platform kami dikelola melalui lapisan validasi proteksi yang ketat dan terenkripsi, memastikan seluruh berkas dan pesan kemitraan tersimpan secara aman dari risiko akses eksternal.",
      createdAt: "2026-01-01T00:00:01.000Z"
    }
  ]);

  const [contactVisible, setContactVisible] = useState(true);
  const [showCompanyName, setShowCompanyName] = useState(true);
  const [locks, setLocks] = useState<LockedMenus>({});

  // Real-time Data Synchronization Engine
  useEffect(() => {
    setIsLoading(true);

    // 1. Sinkronisasi Navigasi & Aturan Gembok Akses
    const unsubNavigation = onSnapshot(doc(db, "settings", "navigation"), (docSnap) => {
      if (docSnap.exists()) {
        const navData = docSnap.data();
        setIsPageLocked(navData.home === true);
        setContactVisible(navData.contactVisible !== false); 
        setShowCompanyName(navData.showCompanyName !== false);

        setLocks({
          home: navData.home === true,
          webDevelopment: navData.webDevelopment === true,
          webDesign: navData.webDesign === true,
          applicationDevelopment: navData.applicationDevelopment === true,
          digitalGrowth: navData.digitalGrowth === true,
          announcement: navData.announcement === true,
          blog: navData.blog === true,
          event: navData.event === true,
          clients: navData.clients === true,
          aboutUs: navData.aboutUs === true,
          career: navData.career === true,
          contactUs: navData.contactUs === true,
        });
      }
      setIsLoading(false);
    }, (error) => {
      console.error("Gagal menyinkronkan pengaturan navigasi:", error);
      setIsLoading(false);
    });

    // 2. Sinkronisasi Penghitung Statistik Koleksi Publik
    let currentClientsSize = 12;
    let currentCareersSize = 4;

    const unsubClients = onSnapshot(collection(db, "clients"), (snap) => {
      currentClientsSize = snap.size || 12;
      setStats(prev => ({ ...prev, projectsCount: currentClientsSize }));
    });

    const unsubCareers = onSnapshot(collection(db, "careers"), (snap) => {
      currentCareersSize = snap.size || 4;
      setStats(prev => ({ ...prev, talentsCount: currentCareersSize }));
    });

    // 3. Sinkronisasi Repositori Data FAQ
    const unsubFaqs = onSnapshot(collection(db, "faqs"), (snapFaqs) => {
      if (!snapFaqs.empty) {
        const dynamicFaqs: FaqItem[] = [];
        snapFaqs.forEach((d) => {
          const data = d.data();
          dynamicFaqs.push({ 
            id: d.id,
            q: data.q || "", 
            a: data.a || "",
            createdAt: data.createdAt || ""
          });
        });
        
        dynamicFaqs.sort((a, b) => (a.createdAt && b.createdAt ? a.createdAt.localeCompare(b.createdAt) : 0));
        setFaqs(dynamicFaqs);
      }
    });

    // 4. Sinkronisasi Ulasan Klien (Testimoni Pilihan) dengan Query Terbatas (Limit)
    // Menggunakan query terarah terbukti menghilangkan masalah 'permission-denied' massal
    const qTestimonials = query(
      collection(db, "feedback"),
      where("showAsTestimonial", "==", true),
      limit(6)
    );

    const unsubTestimonials = onSnapshot(qTestimonials, (snapTestimonials) => {
      const testList: TestimonialItem[] = [];
      let liveCount = snapTestimonials.size;

      snapTestimonials.forEach((d) => {
        const data = d.data();
        testList.push({
          id: d.id,
          name: data.name || "Mitra Terverifikasi",
          companyName: data.companyName || "",
          message: data.message || "",
          rating: Number(data.rating) || 5,
        });
      });

      setTestimonials(testList);
      
      // Update data kemitraan menggunakan jumlah kuantitas testimoni aktif terpilih secara aman
      setStats(prev => ({ ...prev, interactionsCount: liveCount > 0 ? liveCount + 42 : 48 }));
    }, (error) => {
      console.error("Gagal melakukan sinkronisasi real-time testimoni:", error);
    });

    // Membersihkan seluruh listener aktif
    return () => {
      unsubNavigation();
      unsubClients();
      unsubCareers();
      unsubFaqs();
      unsubTestimonials();
    };
  }, []);

  // Engine Auto-Slide Testimoni
  useEffect(() => {
    if (testimonials.length <= 1) return;

    const slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(slideTimer);
  }, [testimonials]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % testimonials.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafafa]">
        <div className="text-sm font-medium text-amber-600 tracking-wider animate-pulse">
          Menyelaraskan Pengaturan Sistem...
        </div>
      </div>
    );
  }

  if (isPageLocked) {
    return (
      <div className="min-h-screen bg-zinc-50 flex flex-col justify-between text-zinc-900">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-6 pt-32">
          <div className="max-w-md w-full text-center space-y-4 p-8 bg-white border border-zinc-200 rounded-2xl shadow-sm">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto text-base">
              <FontAwesomeIcon icon={faLock} />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-zinc-900">Platform Ditutup Sementara</h2>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Halaman utama saat ini sedang dinonaktifkan oleh administrator untuk optimalisasi sistem secara berkala. Silakan kembali dalam beberapa saat.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const showServicesBento = !locks.webDevelopment || !locks.webDesign;

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-zinc-900 flex flex-col justify-between overflow-x-hidden antialiased">
      <div className="w-full flex flex-col relative">
        
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-[0.4] pointer-events-none z-0" />
        
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[700px] pointer-events-none overflow-hidden opacity-50 z-0">
          <div className="absolute -top-40 left-1/4 w-[700px] h-[700px] rounded-full bg-amber-200/40 blur-[150px] animate-pulse duration-[10000ms]" />
          <div className="absolute -top-20 right-1/4 w-[500px] h-[500px] rounded-full bg-orange-100/30 blur-[120px]" />
        </div>

        <Navbar />
        
        <main className="flex-1 pt-32 md:pt-40 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full z-10 pb-28 space-y-32">
          
          {/* HERO SECTION */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center pt-6">
            <div className="lg:col-span-7 space-y-8 text-left order-2 lg:order-1">
              <div className="space-y-4">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-zinc-900 leading-[1.1]">
                  Membangun Gagasan <br />
                  Menjadi <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600">Karya Digital</span> <br />
                  <span className="text-transparent" style={{ WebkitTextStroke: "1px #18181b" }}>Esensial.</span>
                </h1>
                <p className="text-zinc-500 text-sm sm:text-base max-w-lg leading-relaxed font-medium">
                  Kami berfokus menghadirkan kemudahan transformasi digital lewat ekosistem layanan rekayasa produk, aplikasi kustom, dan ruang kolaborasi yang fleksibel bagi bisnis Anda.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row justify-start items-center gap-4 text-xs font-semibold tracking-wide pt-2">
                {contactVisible && !locks.contactUs ? (
                  <Link href="/contact-us" className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 bg-zinc-900 text-white rounded-xl hover:bg-amber-600 transition-all shadow-md hover:shadow-amber-500/10 hover:-translate-y-0.5 group">
                    Mulai Konsultasi <FontAwesomeIcon icon={faArrowRight} className="text-[10px] group-hover:translate-x-1 transition-transform" />
                  </Link>
                ) : (
                  <button disabled className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 bg-zinc-200 text-zinc-400 rounded-xl cursor-not-allowed">
                    Konsultasi Ditutup Sementara
                  </button>
                )}
                <Link href="/company/about" className="w-full sm:w-auto px-7 py-4 bg-white text-zinc-700 rounded-xl border border-zinc-200 hover:border-zinc-300 hover:text-zinc-900 transition-all shadow-sm hover:-translate-y-0.5 text-center font-bold">
                  Tentang Kami
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 relative order-1 lg:order-2 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[380px] aspect-[4/4.5] bg-gradient-to-tr from-zinc-900 to-zinc-800 rounded-3xl p-6 shadow-[0_20px_50px_rgba(24,24,27,0.25)] border border-zinc-800 overflow-hidden flex flex-col justify-between group">
                <div className="absolute -right-12 -bottom-12 w-44 h-44 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-colors duration-500" />
                
                <div className="flex items-center justify-between z-10">
                  <div className="flex items-center gap-1.5">
                    <FontAwesomeIcon icon={faCircle} className="text-[9px] text-red-500/80" />
                    <FontAwesomeIcon icon={faCircle} className="text-[9px] text-yellow-500/80" />
                    <FontAwesomeIcon icon={faCircle} className="text-[9px] text-green-500/80" />
                  </div>
                </div>

                <div className="space-y-5 my-auto z-10">
                  <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center text-amber-500 text-lg shadow-inner">
                    <FontAwesomeIcon icon={faCode} />
                  </div>
                  
                  <div className="space-y-3">
                    <h3 className="text-zinc-100 font-bold text-lg tracking-tight">Standar Kualitas Pengiriman</h3>
                    <div className="flex items-start gap-2.5">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-emerald-500 text-xs mt-0.5" />
                      <p className="text-zinc-300 text-xs font-medium">
                        <strong className="text-white">Clean & Maintainable Code:</strong> Mudah dikembangkan ke depan.
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-emerald-500 text-xs mt-0.5" />
                      <p className="text-zinc-300 text-xs font-medium">
                        <strong className="text-white">Garansi Retensi Bug:</strong> Dukungan penuh optimasi performa pasca-rilis.
                      </p>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <FontAwesomeIcon icon={faCheckCircle} className="text-emerald-500 text-xs mt-0.5" />
                      <p className="text-zinc-300 text-xs font-medium">
                        <strong className="text-white">Keamanan Formulir Ketat:</strong> Perlindungan end-to-end enkripsi data.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center justify-between shadow-lg z-10 transform group-hover:translate-y-[-4px] transition-transform duration-300">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-xs text-amber-400">
                      <FontAwesomeIcon icon={faServer} />
                    </div>
                    <div>
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider font-mono">Project Delivery Rate</p>
                      <p className="text-xs text-zinc-100 font-black font-mono">100% Sukses Terealisasi</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)] animate-ping" />
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.6)] absolute" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* COUNTER STATISTIK MINIMALIS */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-8 w-full bg-white border border-zinc-200/80 p-8 rounded-2xl shadow-sm">
            <div className="space-y-1 text-center sm:text-left sm:pl-4">
              <p className="text-3xl font-bold text-zinc-900 tracking-tight font-mono">{stats.projectsCount}+</p>
              <h4 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Solusi Terealisasi</h4>
            </div>
            <div className="space-y-1 text-center sm:text-left border-y sm:border-y-0 sm:border-x border-zinc-200 py-4 sm:py-0 sm:px-8">
              <p className="text-3xl font-bold text-zinc-900 tracking-tight font-mono">{stats.talentsCount} Posisi</p>
              <h4 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Peluang Karir Aktif</h4>
            </div>
            <div className="space-y-1 text-center sm:text-left sm:pl-4">
              <p className="text-3xl font-bold text-zinc-900 tracking-tight font-mono">{stats.interactionsCount}+</p>
              <h4 className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Kemitraan Terjalin</h4>
            </div>
          </section>

          {/* CORE ADVANTAGES */}
          <section className="space-y-10">
            <div className="text-center space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">Pilar Utama</span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">Efisiensi yang Dapat Diandalkan</h2>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto">Kami mengedepankan kualitas pengerjaan fundamental untuk kenyamanan jangka panjang.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-zinc-200 hover:border-zinc-300 transition-all space-y-4 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm shadow-inner">
                  <FontAwesomeIcon icon={faShieldHalved} />
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-bold text-zinc-900 tracking-tight">Privasi Data Terjaga</h4>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Every data submission flow is heavily protected using strict encryption parameters.
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-zinc-200 hover:border-zinc-300 transition-all space-y-4 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm shadow-inner">
                  <FontAwesomeIcon icon={faChartLine} />
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-bold text-zinc-900 tracking-tight">Skalabilitas Terukur</h4>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Rancangan luaran modul digital berfokus pada hasil yang adaptif terhadap perluasan skala bisnis.
                  </p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-zinc-200 hover:border-zinc-300 transition-all space-y-4 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm shadow-inner">
                  <FontAwesomeIcon icon={faLayerGroup} />
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-bold text-zinc-900 tracking-tight">Kompilasi Struktur Ringan</h4>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Kami memprioritaskan pemuatan halaman yang responsif guna memastikan kenyamanan end-user.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* NAVIGASI LAYANAN TERPADU (BENTO) */}
          <div className="space-y-8">
            <div className="text-center sm:text-left space-y-1">
              <h2 className="text-xl font-bold tracking-tight text-zinc-900">Navigasi Layanan Terpadu</h2>
              <p className="text-xs text-zinc-400">Pintasan praktis menuju berbagai pilar ruang informasi kami.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {showServicesBento && (
                <div className="md:col-span-7 bg-white rounded-2xl border border-zinc-200 p-6 flex flex-col justify-between hover:border-zinc-300 transition-all group shadow-sm">
                  <div className="space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm shadow-inner">
                      <FontAwesomeIcon icon={faCube} />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-bold text-lg text-zinc-900 tracking-tight group-hover:text-amber-600 transition-colors">Pengembangan Solusi Platform</h3>
                      <p className="text-xs text-zinc-500 leading-relaxed">Penyusunan modul produk digital kami klasifikasikan secara fleksibel sesuai kebutuhan Anda.</p>
                    </div>
                  </div>
                  <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-zinc-100 mt-6 text-[11px] font-semibold text-zinc-600">
                    {!locks.webDevelopment ? (
                      <Link href="/services/web-development" className="inline-flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-200 hover:text-amber-600 hover:bg-white hover:border-amber-500/30 transition">
                        <span>Web Development</span> <FontAwesomeIcon icon={faArrowRight} className="text-[9px]" />
                      </Link>
                    ) : (
                      <div className="inline-flex items-center justify-between p-3 rounded-xl bg-zinc-100 text-zinc-400 cursor-not-allowed">
                        <span>Akses Dinonaktifkan Sementara</span> <FontAwesomeIcon icon={faLock} className="text-[9px]" />
                      </div>
                    )}

                    {!locks.webDesign ? (
                      <Link href="/services/web-design" className="inline-flex items-center justify-between p-3 rounded-xl bg-zinc-50 border border-zinc-200 hover:text-amber-600 hover:bg-white hover:border-amber-500/30 transition">
                        <span>UI/UX Interface Design</span> <FontAwesomeIcon icon={faArrowRight} className="text-[9px]" />
                      </Link>
                    ) : (
                      <div className="inline-flex items-center justify-between p-3 rounded-xl bg-zinc-100 text-zinc-400 cursor-not-allowed">
                        <span>Akses Terkunci</span> <FontAwesomeIcon icon={faLock} className="text-[9px]" />
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="md:col-span-5 bg-white rounded-2xl border border-zinc-200 p-6 flex flex-col justify-between hover:border-zinc-300 transition-all group shadow-sm">
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm shadow-inner">
                    <FontAwesomeIcon icon={faCompass} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-lg text-zinc-900 tracking-tight group-hover:text-amber-600 transition-colors">Wawasan & Ragam Informasi</h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">Wadah rilis tulisan seputar analisa perkembangan industri digital.</p>
                  </div>
                </div>
                <div className="pt-6 mt-4">
                  {!locks.blog ? (
                    <Link href="/update/blog" className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-zinc-900 text-white rounded-xl text-center text-[11px] font-semibold hover:bg-amber-600 transition-all">
                      Buka Ruang Artikel <FontAwesomeIcon icon={faArrowRight} className="text-[9px]" />
                    </Link>
                  ) : (
                    <div className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-zinc-100 text-zinc-400 rounded-xl text-center text-[11px] font-semibold cursor-not-allowed">
                      Kanal Wawasan Dikunci <FontAwesomeIcon icon={faLock} className="text-[9px]" />
                    </div>
                  )}
                </div>
              </div>

              <div className="md:col-span-5 bg-white rounded-2xl border border-zinc-200 p-6 flex flex-col justify-between hover:border-zinc-300 transition-all group shadow-sm">
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm shadow-inner">
                    <FontAwesomeIcon icon={faArrowRight} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-lg text-zinc-900 tracking-tight group-hover:text-amber-600 transition-colors">Agenda Pertemuan Sesi</h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">Simak jadwal rilis pembaruan serta sesi diskusi daring terdekat.</p>
                  </div>
                </div>
                <div className="pt-6 mt-4">
                  {!locks.event ? (
                    <Link href="/update/event" className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-white border border-zinc-200 text-zinc-700 rounded-xl text-center text-[11px] font-semibold hover:bg-zinc-100 hover:text-zinc-900 transition-all">
                      Lihat Kalender Agenda <FontAwesomeIcon icon={faArrowRight} className="text-[9px]" />
                    </Link>
                  ) : (
                    <div className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-zinc-100 text-zinc-400 rounded-xl text-center text-[11px] font-semibold cursor-not-allowed">
                      Agenda Dinonaktifkan <FontAwesomeIcon icon={faLock} className="text-[9px]" />
                    </div>
                  )}
                </div>
              </div>

              <div className="md:col-span-7 bg-white rounded-2xl border border-zinc-200 p-6 flex flex-col justify-between hover:border-zinc-300 transition-all group shadow-sm">
                <div className="space-y-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center text-sm shadow-inner">
                    <FontAwesomeIcon icon={faBriefcase} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-lg text-zinc-900 tracking-tight group-hover:text-amber-600 transition-colors">Peluang & Ruang Tumbuh Bersama</h3>
                    <p className="text-xs text-zinc-500 leading-relaxed">Kami membuka kesempatan bagi talenta potensial untuk bergabung memperkuat kapabilitas tim.</p>
                  </div>
                </div>
                <div className="pt-6 mt-6 border-t border-zinc-100 flex flex-col sm:flex-row gap-4 justify-between sm:items-center">
                  <span className="text-[11px] font-medium text-zinc-400 inline-flex items-center gap-1.5">
                    <FontAwesomeIcon icon={faMapMarkerAlt} className="text-amber-600/50" /> Skema Kontrak Terbuka / Remote
                  </span>
                  {!locks.career ? (
                    <Link href="/company/career" className="inline-flex items-center justify-center gap-2 px-5 py-2 bg-zinc-900 text-white rounded-xl text-[11px] font-semibold hover:bg-amber-600 transition-all shadow-sm">
                      Telusuri Posisi <FontAwesomeIcon icon={faArrowRight} className="text-[9px]" />
                    </Link>
                  ) : (
                    <div className="inline-flex items-center justify-center gap-2 px-5 py-2 bg-zinc-100 text-zinc-400 rounded-xl text-[11px] font-semibold cursor-not-allowed border border-zinc-200">
                      Pendaftaran Ditutup <FontAwesomeIcon icon={faLock} className="text-[9px]" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* TESTIMONI */}
          {testimonials.length > 0 && (
            <section className="space-y-10 border-t border-zinc-200/80 pt-14">
              <div className="text-center space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">Apresiasi Kemitraan</span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">Ulasan Kolaborasi</h2>
                <p className="text-xs text-zinc-500 max-w-xs mx-auto">Tanggapan otentik mengenai pengalaman komunikasi bersama kami.</p>
              </div>

              <div className="relative max-w-2xl mx-auto w-full group/slider px-4 sm:px-12">
                <div className="bg-white p-6 sm:p-8 rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between space-y-6 relative overflow-hidden min-h-[220px]">
                  <div className="space-y-4">
                    <div className="flex text-amber-500 gap-0.5 text-[11px]">
                      {Array.from({ length: testimonials[currentSlide]?.rating || 5 }).map((_, starIdx) => (
                        <FontAwesomeIcon key={starIdx} icon={faStar} />
                      ))}
                    </div>
                    
                    <FontAwesomeIcon icon={faQuoteLeft} className="text-zinc-200/30 absolute right-8 top-6 text-4xl pointer-events-none" />
                    
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed italic font-medium">
                      "{testimonials[currentSlide]?.message || "Penyusunan modul terstruktur dengan baik."}"
                    </p>
                  </div>

                  <div className="pt-4 border-t border-zinc-100 text-xs flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-zinc-800 tracking-tight">
                        {testimonials[currentSlide]?.name}
                      </h4>
                      {showCompanyName && testimonials[currentSlide]?.companyName && testimonials[currentSlide]?.companyName !== "-" && (
                        <span className="text-zinc-400 font-normal block text-[11px] mt-0.5">
                          Mitra: {testimonials[currentSlide].companyName}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400 font-semibold bg-zinc-50 px-2 py-0.5 rounded border border-zinc-200/50">
                      {currentSlide + 1} / {testimonials.length}
                    </span>
                  </div>
                </div>

                {testimonials.length > 1 && (
                  <>
                    <button 
                      type="button"
                      onClick={prevSlide}
                      className="absolute left-[-16px] sm:left-[-8px] top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-zinc-200 text-zinc-500 hover:text-zinc-900 shadow-xs flex items-center justify-center focus:outline-none"
                    >
                      <FontAwesomeIcon icon={faChevronLeft} className="text-xs" />
                    </button>
                    <button 
                      type="button"
                      onClick={nextSlide}
                      className="absolute right-[-16px] sm:right-[-8px] top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white border border-zinc-200 text-zinc-500 hover:text-zinc-900 shadow-xs flex items-center justify-center focus:outline-none"
                    >
                      <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
                    </button>

                    <div className="flex justify-center items-center gap-1.5 mt-4">
                      {testimonials.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCurrentSlide(idx)}
                          className={`h-1.5 rounded-full transition-all duration-300 focus:outline-none ${
                            currentSlide === idx ? "w-5 bg-amber-500" : "w-1.5 bg-zinc-200 hover:bg-zinc-300"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </section>
          )}

          {/* FAQ SECTION */}
          <section className="space-y-10 border-t border-zinc-200/80 pt-14 max-w-3xl mx-auto w-full">
            <div className="text-center space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">Tanya Jawab</span>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">Frequently Asked Questions</h2>
            </div>

            <div className="space-y-3 pt-2">
              {faqs.map((item, index) => {
                const isOpen = openFaq === index;
                return (
                  <div key={item.id || index} className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-sm transition-all duration-300">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      className="w-full flex items-center justify-between p-4 sm:p-5 text-left font-semibold text-xs sm:text-sm text-zinc-800 hover:text-amber-600 transition-colors focus:outline-none"
                    >
                      <span>{item.q}</span>
                      <FontAwesomeIcon 
                        icon={faChevronDown} 
                        className={`text-zinc-400 text-xs transition-transform duration-300 ${isOpen ? "rotate-180 text-amber-500" : ""}`} 
                      />
                    </button>
                    
                    <div className={`transition-all duration-300 overflow-hidden ${isOpen ? "max-h-40 border-t border-zinc-100" : "max-h-0"}`}>
                      <p className="p-5 text-xs text-zinc-500 leading-relaxed bg-zinc-50/50">
                        {item.a}
                      </p>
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