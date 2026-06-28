// src/components/WhatsAppFloating.tsx
"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

export default function WhatsAppFloating() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [formattedNumber, setFormattedNumber] = useState("6288293348218");

  useEffect(() => {
    // PROTEKSI SISI ADMIN
    if (pathname?.startsWith("/admin")) {
      setIsVisible(false);
      setShowBubble(false);
      return;
    }

    const fetchWhatsAppSettings = async () => {
      try {
        const docRef = doc(db, "settings", "navigation");
        const docSnap = await getDoc(docRef);

        if (docSnap.exists() && docSnap.data().whatsAppNumber) {
          let rawNumber = docSnap.data().whatsAppNumber.toString().trim();
          
          if (rawNumber.startsWith("0")) {
            rawNumber = "62" + rawNumber.slice(1);
          }
          
          setFormattedNumber(rawNumber);
        }
      } catch (error) {
        console.error("Gagal mengambil nomor WhatsApp dinamis dari Firestore:", error);
      } finally {
        // Delay 1 detik untuk kemunculan halus tombol utama
        setTimeout(() => {
          setIsVisible(true);
        }, 1000);

        // Delay 3.5 detik untuk memunculkan gelembung chat interaktif
        setTimeout(() => {
          setShowBubble(true);
        }, 3500);
      }
    };

    fetchWhatsAppSettings();
  }, [pathname]);

  if (!isVisible || pathname?.startsWith("/admin")) {
    return null;
  }

  const defaultMessage = encodeURIComponent(
    "Halo WS Digital, saya tertarik dengan layanan pengembangan Anda dan ingin berkonsultasi mengenai proyek saya."
  );
  const whatsAppUrl = `https://wa.me/${formattedNumber}?text=${defaultMessage}`;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end space-y-2 select-none">
      
      {/* GELEMBUNG PESAN SAMBUTAN INTERAKTIF */}
      {showBubble && (
        <div className="relative bg-white text-stone-800 p-3.5 rounded-xl border border-amber-200/40 shadow-xl max-w-xs animate-in fade-in slide-in-from-bottom-3 duration-300 flex flex-col space-y-1.5 mr-1">
          {/* Tombol Close Mini */}
          <button 
            type="button" 
            onClick={() => setShowBubble(false)}
            className="absolute top-2 right-2 text-stone-400 hover:text-stone-600 transition-colors focus:outline-none"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          <div className="text-[11px] font-black tracking-wider uppercase text-amber-700 flex items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
            Konsultasi
          </div>
          <p className="text-xs font-semibold text-stone-900 leading-normal pr-3">
            Ada proyek digital yang ingin Anda diskusikan? Konsultasi Gratis Sekarang!
          </p>
          <a 
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setShowBubble(false)}
            className="text-[10px] text-center font-bold bg-stone-950 hover:bg-amber-600 text-white py-1.5 px-3 rounded-md transition-all uppercase tracking-wider"
          >
            Mulai Diskusi
          </a>
          
          {/* Segitiga Penunjuk Arah Chat Bubble */}
          <div className="absolute bottom-[-6px] right-5 w-3 h-3 bg-white border-r border-b border-amber-200/40 transform rotate-45" />
        </div>
      )}

      {/* STRUKTUR TOMBOL UTAMA */}
      <div className="relative">
        {/* Gelombang Pulsa Radar (Ping Animation) */}
        <span className="absolute inset-0 rounded-full bg-emerald-500 opacity-40 animate-ping" />

        {/* Lencana Notifikasi Penarik Minat (Notification Badge) */}
        <span className="absolute top-0 right-0 z-10 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] font-black flex items-center justify-center border border-white shadow-xs">
          1
        </span>

        {/* Tautan Anchor Utama */}
        <a
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          title="Hubungi kami melalui WhatsApp"
          className="relative flex items-center justify-center w-14 h-14 bg-emerald-500 hover:bg-emerald-600 text-white rounded-full shadow-xl hover:shadow-emerald-500/30 hover:-translate-y-1 transition-all duration-300 group"
        >
          {/* Ikon SVG Resmi WhatsApp */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-7 h-7 transition-transform duration-300 group-hover:scale-110"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.455 5.703 1.456h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>

          {/* Tooltip Teks Indikator Deskripsi */}
          <span className="absolute right-16 bg-stone-950 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg whitespace-nowrap shadow-md opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300 pointer-events-none border border-stone-800">
            Konsultasi Proyek Langsung
          </span>
        </a>
      </div>

    </div>
  );
}