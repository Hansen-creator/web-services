// src/components/Sidebar.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";

export default function Sidebar() {
  const { logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // State untuk mengontrol buka/tutup sidebar di perangkat mobile
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // State tunggal untuk mengatur menu dropdown mana yang sedang aktif/terbuka (Auto-Close System)
  const [openDropdown, setOpenDropdown] = useState<string | null>(() => {
    if (
      pathname.includes("/admin/dashboard/web-") ||
      pathname.includes("/admin/dashboard/digital-") ||
      pathname.includes("/admin/dashboard/application-")
    ) {
      return "services";
    }
    if (
      pathname.includes("/dashboard/promos") ||
      pathname.includes("/dashboard/announcement") ||
      pathname.includes("/dashboard/blog") ||
      pathname.includes("/dashboard/event") ||
      pathname.includes("/dashboard/clients")
    ) {
      return "update";
    }
    if (
      pathname.includes("/dashboard/about") ||
      pathname.includes("/dashboard/career") ||
      pathname.includes("/dashboard/contact-us") ||
      pathname.includes("/dashboard/workspace") ||
      pathname.includes("/dashboard/settings")
    ) {
      return "company";
    }
    return null;
  });

  const toggleDropdown = (menuName: string) => {
    setOpenDropdown(openDropdown === menuName ? null : menuName);
  };

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await logout();
    router.push("/admin/login");
  };

  const serviceSubItems = [
    { name: "Web Development", path: "/admin/dashboard/web-development" },
    { name: "Web Design", path: "/admin/dashboard/web-design" },
    { name: "Application Dev", path: "/admin/dashboard/application-development" },
    { name: "Digital Growth", path: "/admin/dashboard/digital-growth" },
  ];

  const updateSubItems = [
    { name: "Promo Management", path: "/admin/dashboard/promos" },
    { name: "Announcement", path: "/admin/dashboard/announcement" },
    { name: "Blog", path: "/admin/dashboard/blog" },
    { name: "Event", path: "/admin/dashboard/event" },
    { name: "Clients", path: "/admin/dashboard/clients" },
  ];

  const companySubItems = [
    { name: "About Us", path: "/admin/dashboard/about" },
    { name: "Career", path: "/admin/dashboard/career" },
    { name: "Contact Us", path: "/admin/dashboard/contact-us" },
    { name: "Workspace Hub", path: "/admin/dashboard/workspace" },
    { name: "Settings", path: "/admin/dashboard/settings" },
  ];

  return (
    <>
      {/* TRIGGER BAR MOBILE (Warna campuran putih-emas hangat dengan border bawah emas) */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-stone-50/90 backdrop-blur-md border-b border-amber-200/40 px-4 flex items-center justify-between lg:hidden z-30">
        <div className="text-sm font-bold tracking-wider text-stone-800">
          WS <span className="text-amber-600 font-light">SYSTEM</span>
        </div>
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          type="button"
          className="p-2 text-stone-600 hover:text-amber-600 transition-colors focus:outline-none"
          aria-label="Toggle Navigation"
        >
          {isMobileOpen ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* OVERLAY LATAR MOBILE */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-stone-900/30 backdrop-blur-xs lg:hidden transition-opacity duration-300"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* SIDEBAR UTAMA */}
      {/* Menggunakan `bg-stone-50` (putih hangat/broken white) dan border kanan `border-amber-200/40` */}
      <aside
        className={`fixed top-0 left-0 z-40 w-64 h-screen bg-stone-50 text-stone-800 transition-transform duration-300 ease-in-out lg:translate-x-0 overflow-y-auto select-none
          ${isMobileOpen ? "translate-x-0 pt-16 lg:pt-0" : "-translate-x-full"}
          lg:border-r lg:border-amber-200/40
        `}
      >
        <div className="p-6 flex flex-col h-full justify-between">
          <div>
            {/* BRANDING LOGO (Desktop) */}
            <div className="hidden lg:block mb-10 px-2 tracking-widest border-b border-amber-200/30 pb-4">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-amber-600/60">Control Panel</div>
              <div className="text-lg font-black text-stone-900 mt-0.5 tracking-tight">
                WS <span className="text-amber-500 font-normal">SYSTEM</span>
              </div>
            </div>

            {/* NAVIGASI UTAMA */}
            <nav className="space-y-1.5">
              {/* MENU: OVERVIEW */}
              <Link
                href="/admin/dashboard"
                className={`flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
                  pathname === "/admin/dashboard"
                    ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white border-amber-600 shadow-xs"
                    : "text-stone-600 border-transparent hover:text-amber-700 hover:bg-amber-50/40 hover:border-amber-200/30"
                }`}
              >
                <svg className="w-4 h-4 mr-3.5 shrink-0 opacity-80" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4zM14 16a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2v-4z" />
                </svg>
                Overview
              </Link>

              {/* DROPDOWN 1: SERVICES MANAGEMENT */}
              <div className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => toggleDropdown("services")}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
                    openDropdown === "services"
                      ? "text-amber-700 bg-amber-50/60 border-amber-200/60"
                      : "text-stone-600 border-transparent hover:text-amber-700 hover:bg-amber-50/40 hover:border-amber-200/30"
                  }`}
                >
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-3.5 shrink-0 opacity-80" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span>Services</span>
                  </div>
                  <svg className={`w-3 h-3 transition-transform duration-200 opacity-60 ${openDropdown === "services" ? "rotate-180" : "rotate-0"}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {openDropdown === "services" && (
                  <div className="pl-11 pr-2 py-1 space-y-0.5 transition-all">
                    {serviceSubItems.map((subItem, idx) => (
                      <Link
                        key={idx}
                        href={subItem.path}
                        className={`block px-3 py-1.5 rounded-md text-xs border transition-all duration-150 ${
                          pathname === subItem.path
                            ? "text-amber-700 font-semibold bg-amber-100/40 border-amber-200/50"
                            : "text-stone-500 border-transparent hover:text-amber-700 hover:bg-amber-50/30"
                        }`}
                      >
                        {subItem.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* DROPDOWN 2: UPDATE MANAGEMENT */}
              <div className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => toggleDropdown("update")}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
                    openDropdown === "update"
                      ? "text-amber-700 bg-amber-50/60 border-amber-200/60"
                      : "text-stone-600 border-transparent hover:text-amber-700 hover:bg-amber-50/40 hover:border-amber-200/30"
                  }`}
                >
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-3.5 shrink-0 opacity-80" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.033 6.033 0 00-4.502-5.855M17 11a5.032 5.032 0 00-1-3.466M9 21h6m-6 0a3 3 0 01-3-3V11a6.033 6.033 0 014.502-5.855M9 21h6m-6 0a3 3 0 003-3V11m0 0V7a3 3 0 116 0v4m-6 0h6" />
                    </svg>
                    <span>Updates</span>
                  </div>
                  <svg className={`w-3 h-3 transition-transform duration-200 opacity-60 ${openDropdown === "update" ? "rotate-180" : "rotate-0"}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {openDropdown === "update" && (
                  <div className="pl-11 pr-2 py-1 space-y-0.5 transition-all">
                    {updateSubItems.map((subItem, idx) => (
                      <Link
                        key={idx}
                        href={subItem.path}
                        className={`block px-3 py-1.5 rounded-md text-xs border transition-all duration-150 ${
                          pathname === subItem.path
                            ? "text-amber-700 font-semibold bg-amber-100/40 border-amber-200/50"
                            : "text-stone-500 border-transparent hover:text-amber-700 hover:bg-amber-50/30"
                        }`}
                      >
                        {subItem.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* DROPDOWN 3: COMPANY MANAGEMENT */}
              <div className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => toggleDropdown("company")}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 border ${
                    openDropdown === "company"
                      ? "text-amber-700 bg-amber-50/60 border-amber-200/60"
                      : "text-stone-600 border-transparent hover:text-amber-700 hover:bg-amber-50/40 hover:border-amber-200/30"
                  }`}
                >
                  <div className="flex items-center">
                    <svg className="w-4 h-4 mr-3.5 shrink-0 opacity-80" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <span>Company</span>
                  </div>
                  <svg className={`w-3 h-3 transition-transform duration-200 opacity-60 ${openDropdown === "company" ? "rotate-180" : "rotate-0"}`} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {openDropdown === "company" && (
                  <div className="pl-11 pr-2 py-1 space-y-0.5 transition-all">
                    {companySubItems.map((subItem, idx) => (
                      <Link
                        key={idx}
                        href={subItem.path}
                        className={`block px-3 py-1.5 rounded-md text-xs border transition-all duration-150 ${
                          pathname === subItem.path
                            ? "text-amber-700 font-semibold bg-amber-100/40 border-amber-200/50"
                            : "text-stone-500 border-transparent hover:text-amber-700 hover:bg-amber-50/30"
                        }`}
                      >
                        {subItem.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </nav>
          </div>

          {/* TOMBOL SIGN OUT */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-2.5 text-stone-500 border border-transparent hover:text-red-600 hover:bg-red-50/50 hover:border-red-200/30 rounded-lg text-sm font-medium transition-all duration-200"
          >
            <svg className="w-4 h-4 mr-3.5 shrink-0 opacity-70" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}