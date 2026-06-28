"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown, faBars, faXmark } from "@fortawesome/free-solid-svg-icons";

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

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [locks, setLocks] = useState<LockedMenus>({});
  
  const [dynamicLogoUrl, setDynamicLogoUrl] = useState<string>("/logo.png");
  const [companyShortName, setCompanyShortName] = useState<string>("WS DIGITAL");
  const [companyLongName, setCompanyLongName] = useState<string>("Web Services Digital");
  const [isImageError, setIsImageError] = useState(false);

  useEffect(() => {
    const docRef = doc(db, "settings", "navigation");
    
    // Menambahkan error callback sebagai argumen kedua pada onSnapshot untuk meredam crash permission-denied
    const unsubscribe = onSnapshot(
      docRef, 
      (lockSnap) => {
        if (lockSnap.exists()) {
          const data = lockSnap.data();
          
          setLocks({
            home: data.home === true,
            webDevelopment: data.webDevelopment === true,
            webDesign: data.webDesign === true,
            applicationDevelopment: data.applicationDevelopment === true,
            digitalGrowth: data.digitalGrowth === true,
            announcement: data.announcement === true,
            blog: data.blog === true,
            event: data.event === true,
            clients: data.clients === true,
            aboutUs: data.aboutUs === true,
            career: data.career === true,
            contactUs: data.contactUs === true,
          });

          if (data.companyShortName && data.companyShortName.trim() !== "") {
            setCompanyShortName(data.companyShortName.toUpperCase());
          } else {
            setCompanyShortName("WS DIGITAL");
          }

          if (data.companyLongName && data.companyLongName.trim() !== "") {
            setCompanyLongName(data.companyLongName);
          } else {
            setCompanyLongName("Web Services Digital");
          }

          if (data.logoUrl && data.logoUrl.trim() !== "") {
            setDynamicLogoUrl(data.logoUrl);
            setIsImageError(false);
          } else {
            setDynamicLogoUrl("/logo.png");
          }
        }
      }, 
      (error) => {
        // Error diredam dan dialihkan ke console warning agar Next.js development overlay tidak muncul
        console.warn("Firestore Navigation Listener: Menggunakan mode fallback lokal akibat pembatasan izin transisi.", error.message);
        
        // Mode Fallback Aktif (UI Publik Tetap Berjalan Normal Menggunakan Data Default)
        setCompanyShortName("WS DIGITAL");
        setCompanyLongName("Web Services Digital");
        setDynamicLogoUrl("/logo.png");
        setLocks({}); // Membuka semua menu navigasi sebagai default darurat publik
      }
    );

    return () => unsubscribe();
  }, []); 

  const isServicesActive = !locks.webDevelopment || !locks.webDesign || !locks.applicationDevelopment || !locks.digitalGrowth;
  const isUpdateActive = !locks.blog || !locks.event || !locks.clients || !locks.announcement;
  const isCompanyActive = !locks.aboutUs || !locks.career;

  const linkStyle = (path: string) =>
    pathname === path
      ? "relative text-amber-600 font-semibold text-[11px] uppercase tracking-[0.15em] py-2 after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-gradient-to-r after:from-amber-500 after:to-amber-600 transition-all"
      : "relative text-zinc-600 hover:text-amber-600 font-semibold text-[11px] uppercase tracking-[0.15em] py-2 after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[2px] after:bg-amber-500 hover:after:w-full after:transition-all after:duration-300 will-change-transform transition-colors duration-200";

  const dropdownItemStyle = (path: string) =>
    pathname === path
      ? "block px-4 py-2.5 text-[11px] font-semibold bg-amber-500 text-white rounded-lg transition-all shadow-[0_4px_12px_rgba(245,158,11,0.2)]"
      : "block px-4 py-2.5 text-[11px] font-semibold text-zinc-600 hover:bg-zinc-50 hover:text-amber-600 rounded-lg transition-colors duration-200";

  // Memisahkan kata untuk memberikan efek pewarnaan emas pada kata terakhir nama singkat usaha
  const words = companyShortName.split(" ");
  const lastWord = words.pop() || "";
  const initialWords = words.join(" ");

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100 shadow-[0_4px_30px_rgba(0,0,0,0.02)] transition-all duration-300">
      <div className="w-full h-[2px] bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-600 opacity-90" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* BRANDING LOGO & SUB-TEXT IDENTITAS IDENTIK */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-3 group focus:outline-none">
              <div className="h-10 max-w-[120px] relative flex items-center justify-center transition-all duration-300 group-hover:opacity-90">
                {isImageError ? (
                  <div className="h-9 w-9 bg-zinc-50 border border-zinc-200 rounded-lg flex items-center justify-center">
                    <span className="text-amber-600 font-bold text-xs tracking-tighter select-none">
                      {companyShortName.substring(0, 2)}
                    </span>
                  </div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img 
                    key={dynamicLogoUrl}
                    src={dynamicLogoUrl} 
                    alt="Logo" 
                    className="h-9 w-auto max-w-full object-contain transition-all duration-300"
                    onError={() => {
                      if (dynamicLogoUrl !== "/logo.png") {
                        setDynamicLogoUrl("/logo.png");
                      } else {
                        setIsImageError(true);
                      }
                    }}
                  />
                )}
              </div>
              
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-sm font-black tracking-[0.05em] text-zinc-800 transition-colors duration-200 uppercase leading-none">
                  {initialWords}{" "}
                  <span className="bg-gradient-to-r from-amber-600 to-yellow-600 bg-clip-text text-transparent font-extrabold">
                    {lastWord}
                  </span>
                </span>
                <span className="text-[10px] font-semibold text-zinc-400 tracking-wide mt-1 truncate max-w-[180px] lg:max-w-[240px]">
                  {companyLongName}
                </span>
              </div>
            </Link>
          </div>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden md:flex items-center space-x-8">
            {!locks.home && (
              <Link href="/" className={linkStyle("/")}>
                Home
              </Link>
            )}

            {isServicesActive && (
              <div className="relative group py-5">
                <button className="flex items-center gap-1.5 text-zinc-600 group-hover:text-amber-600 font-semibold text-[11px] uppercase tracking-[0.15em] transition-colors focus:outline-none">
                  Services
                  <FontAwesomeIcon icon={faChevronDown} className="text-[8px] transition-transform duration-300 group-hover:rotate-180 group-hover:text-amber-500" />
                </button>
                <div className="absolute left-0 mt-3 h-auto w-56 bg-white border border-zinc-100 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.04)] p-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform scale-95 origin-top-left group-hover:scale-100 space-y-0.5">
                  {!locks.webDevelopment && (
                    <Link href="/services/web-development" className={dropdownItemStyle("/services/web-development")}>
                      Web Development
                    </Link>
                  )}
                  {!locks.applicationDevelopment && (
                    <Link href="/services/application-development" className={dropdownItemStyle("/services/application-development")}>
                      Application Dev
                    </Link>
                  )}
                  {!locks.webDesign && (
                    <Link href="/services/web-design" className={dropdownItemStyle("/services/web-design")}>
                      UI/UX Design
                    </Link>
                  )}
                  {!locks.digitalGrowth && (
                    <Link href="/services/digital-growth" className={dropdownItemStyle("/services/digital-growth")}>
                      Digital Growth
                    </Link>
                  )}
                </div>
              </div>
            )}

            {isUpdateActive && (
              <div className="relative group py-5">
                <button className="flex items-center gap-1.5 text-zinc-600 group-hover:text-amber-600 font-semibold text-[11px] uppercase tracking-[0.15em] transition-colors focus:outline-none">
                  Update
                  <FontAwesomeIcon icon={faChevronDown} className="text-[8px] transition-transform duration-300 group-hover:rotate-180 group-hover:text-amber-500" />
                </button>
                <div className="absolute left-0 mt-3 h-auto w-52 bg-white border border-zinc-100 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.04)] p-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform scale-95 origin-top-left group-hover:scale-100 space-y-0.5">
                  {!locks.blog && (
                    <Link href="/update/blog" className={dropdownItemStyle("/update/blog")}>
                      Blog & Articles
                    </Link>
                  )}
                  {!locks.event && (
                    <Link href="/update/event" className={dropdownItemStyle("/update/event")}>
                      Events & Webinars
                    </Link>
                  )}
                  {!locks.clients && (
                    <Link href="/update/clients" className={dropdownItemStyle("/update/clients")}>
                      Our Clients
                    </Link>
                  )}
                  {!locks.announcement && (
                    <Link href="/update/announcement" className={dropdownItemStyle("/update/announcement")}>
                      Announcements
                    </Link>
                  )}
                </div>
              </div>
            )}

            {isCompanyActive && (
              <div className="relative group py-5">
                <button className="flex items-center gap-1.5 text-zinc-600 group-hover:text-amber-600 font-semibold text-[11px] uppercase tracking-[0.15em] transition-colors focus:outline-none">
                  Company
                  <FontAwesomeIcon icon={faChevronDown} className="text-[8px] transition-transform duration-300 group-hover:rotate-180 group-hover:text-amber-500" />
                </button>
                <div className="absolute left-0 mt-3 h-auto w-52 bg-white border border-zinc-100 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.04)] p-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform scale-95 origin-top-left group-hover:scale-100 space-y-0.5">
                  {!locks.aboutUs && (
                    <Link href="/company/about" className={dropdownItemStyle("/company/about")}>
                      About Us
                    </Link>
                  )}
                  {!locks.career && (
                    <Link href="/company/career" className={dropdownItemStyle("/company/career")}>
                      Career Opportunities
                    </Link>
                  )}
                </div>
              </div>
            )}

            {!locks.contactUs && (
              <Link href="/contact-us" className={linkStyle("/contact-us")}>
                Contact Us
              </Link>
            )}
          </div>

          {/* MOBILE TOGGLE BUTTON */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-zinc-700 hover:text-amber-600 p-2 focus:outline-none transition-colors"
              aria-label="Toggle Menu"
            >
              <FontAwesomeIcon icon={isOpen ? faXmark : faBars} className="text-xl" />
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE PANEL CONTAINER */}
      {isOpen && (
        <div className="md:hidden bg-white/95 backdrop-blur-md border-t border-zinc-100 px-6 py-6 space-y-5 shadow-xl max-h-[calc(100vh-80px)] overflow-y-auto">
          {!locks.home && (
            <Link href="/" onClick={() => setIsOpen(false)} className="block py-1 text-[11px] font-bold uppercase tracking-widest text-zinc-700 hover:text-amber-600 transition-colors">
              Home
            </Link>
          )}

          {isServicesActive && (
            <div className="space-y-2.5 pl-3 border-l border-zinc-200">
              <span className="block text-[10px] font-bold tracking-[0.15em] text-amber-600 uppercase">Services</span>
              {!locks.webDevelopment && (
                <Link href="/services/web-development" onClick={() => setIsOpen(false)} className="block py-0.5 text-xs font-medium text-zinc-500 hover:text-amber-600">
                  Web Development
                </Link>
              )}
              {!locks.applicationDevelopment && (
                <Link href="/services/application-development" onClick={() => setIsOpen(false)} className="block py-0.5 text-xs font-medium text-zinc-500 hover:text-amber-600">
                  Application Dev
                </Link>
              )}
              {!locks.webDesign && (
                <Link href="/services/web-design" onClick={() => setIsOpen(false)} className="block py-0.5 text-xs font-medium text-zinc-500 hover:text-amber-600">
                  UI/UX Design
                </Link>
              )}
              {!locks.digitalGrowth && (
                <Link href="/services/digital-growth" onClick={() => setIsOpen(false)} className="block py-0.5 text-xs font-medium text-zinc-500 hover:text-amber-600">
                  Digital Growth
                </Link>
              )}
            </div>
          )}

          {isUpdateActive && (
            <div className="space-y-2.5 pl-3 border-l border-zinc-200">
              <span className="block text-[10px] font-bold tracking-[0.15em] text-amber-600 uppercase">Updates</span>
              {!locks.blog && (
                <Link href="/update/blog" onClick={() => setIsOpen(false)} className="block py-0.5 text-xs font-medium text-zinc-500 hover:text-amber-600">
                  Blog & Articles
                </Link>
              )}
              {!locks.event && (
                <Link href="/update/event" onClick={() => setIsOpen(false)} className="block py-0.5 text-xs font-medium text-zinc-500 hover:text-amber-600">
                  Events & Webinars
                </Link>
              )}
              {!locks.clients && (
                <Link href="/update/clients" onClick={() => setIsOpen(false)} className="block py-0.5 text-xs font-medium text-zinc-500 hover:text-amber-600">
                  Our Clients
                </Link>
              )}
              {!locks.announcement && (
                <Link href="/update/announcement" onClick={() => setIsOpen(false)} className="block py-0.5 text-xs font-medium text-zinc-500 hover:text-amber-600">
                  Announcements
                </Link>
              )}
            </div>
          )}

          {isCompanyActive && (
            <div className="space-y-2.5 pl-3 border-l border-zinc-200">
              <span className="block text-[10px] font-bold tracking-[0.15em] text-amber-600 uppercase">Company</span>
              {!locks.aboutUs && (
                <Link href="/company/about" onClick={() => setIsOpen(false)} className="block py-0.5 text-xs font-medium text-zinc-500 hover:text-amber-600">
                  About Us
                </Link>
              )}
              {!locks.career && (
                <Link href="/company/career" onClick={() => setIsOpen(false)} className="block py-0.5 text-xs font-medium text-zinc-500 hover:text-amber-600">
                  Career Opportunities
                </Link>
              )}
            </div>
          )}

          {!locks.contactUs && (
            <Link href="/contact-us" onClick={() => setIsOpen(false)} className="block py-1 text-[11px] font-bold uppercase tracking-widest text-zinc-700 hover:text-amber-600 transition-colors">
              Contact Us
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}