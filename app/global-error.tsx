"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWifi, faRotateRight } from "@fortawesome/free-solid-svg-icons";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  // Cek apakah ini disebabkan oleh sirkuit offline yang kita lempar dari AuthContext
  const isOffline = error.message?.includes("offline") || !navigator.onLine;

  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-zinc-900 flex flex-col items-center justify-center p-4 antialiased font-sans relative overflow-hidden">
        
        {/* Ambient Gold Glow Effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md h-[300px] pointer-events-none overflow-hidden opacity-20 z-0">
          <div className="absolute top-0 left-0 w-[300px] h-[300px] rounded-full bg-gradient-to-br from-amber-100 to-yellow-200 blur-[80px]" />
        </div>

        <div className="max-w-md w-full text-center space-y-6 p-8 bg-white border border-amber-500/10 rounded-2xl shadow-[0_10px_40px_rgba(217,119,6,0.04)] relative z-10">
          
          {/* Metadata Error Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200/60 shadow-sm mx-auto">
            <span className="font-mono text-xs font-black text-amber-600 tracking-wider">
              {isOffline ? "STATUS OFFLINE" : "CRITICAL ERROR"}
            </span>
            <span className="w-1 h-1 rounded-full bg-zinc-300" />
            <span className="font-mono text-[10px] font-bold text-zinc-500 uppercase tracking-wide">
              {isOffline ? "NETWORK_DISCONNECTED" : "SYSTEM_MALFUNCTION"}
            </span>
          </div>

          {/* Icon Container */}
          <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto text-2xl border border-amber-500/20 shadow-sm animate-pulse">
            <FontAwesomeIcon icon={faWifi} />
          </div>

          {/* Contextual Message */}
          <div className="space-y-2">
            <h2 className="text-xl font-black tracking-tight text-zinc-900">
              {isOffline ? "Koneksi Jaringan Terputus" : "Kegagalan Sirkuit Utama"}
            </h2>
            <p className="text-zinc-500 text-xs leading-relaxed font-medium">
              {isOffline 
                ? "Tidak dapat memisahkan atau memuat modul ekosistem Web Services karena perangkat Anda terdeteksi tidak terhubung ke internet."
                : "Sistem utama gagal memuat konfigurasi otentikasi keamanan data eksternal."
              }
            </p>
          </div>

          <div className="h-px bg-zinc-100 w-full" />

          {/* Recovery Button */}
          <button
            onClick={() => {
              // Jika internet sudah menyala, sirkuit akan memuat ulang layout utama tanpa reload tab
              if (navigator.onLine) {
                reset();
              } else {
                window.location.reload(); // Hard reload sebagai fallback jaringan
              }
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-zinc-950 text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-amber-600 transition-all text-center shadow-sm hover:shadow-amber-500/10"
          >
            <FontAwesomeIcon icon={faRotateRight} className="text-[10px]" /> Pulihkan Koneksi Sistem
          </button>
        </div>
      </body>
    </html>
  );
}