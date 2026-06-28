"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faServer, 
  faCloud, 
  faHourglassEnd,
  faRotateRight,
  faHome,
  faWifi
} from "@fortawesome/free-solid-svg-icons";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ServerErrorDetail({ error, reset }: ErrorProps) {
  const [errorConfig, setErrorConfig] = useState({
    code: "500",
    status: "INTERNAL SERVER ERROR",
    title: "Gangguan Komputasi Internal",
    message: "Terjadi kesalahan pada sistem internal server kami. Tim arsitektur data sedang melakukan mitigasi.",
    icon: faServer,
  });

  useEffect(() => {
    // Log error ke konsol pengembang untuk keperluan debugging
    console.error("System Error Terdeteksi di Arsitektur Utama:", error);
    
    const msg = error.message?.toLowerCase() || "";

    // 1. Deteksi Kondisi Pengguna Tidak Ada Jaringan Internet (Offline)
    if (typeof window !== "undefined" && !navigator.onLine || msg.includes("network error") || msg.includes("failed to fetch")) {
      setErrorConfig({
        code: "OFFLINE",
        status: "NETWORK DISCONNECTED",
        title: "Koneksi Internet Terputus",
        message: "Gagal menghubungkan ke infrastruktur Web Services. Harap periksa kembali indikator Wi-Fi atau paket data pada perangkat Anda.",
        icon: faWifi,
      });
    }
    // 2. Deteksi Error 408 - Request Timeout (Koneksi Lambat / Firebase Timeout)
    else if (msg.includes("timeout") || msg.includes("deadline-exceeded") || msg.includes("expired")) {
      setErrorConfig({
        code: "408",
        status: "REQUEST TIME OUT",
        title: "Waktu Permintaan Habis",
        message: "Server membutuhkan waktu terlalu lama untuk merespons sirkuit data. Periksa kembali stabilitas jaringan Anda.",
        icon: faHourglassEnd,
      });
    } 
    // 3. Deteksi Error 502 - Bad Gateway (Server Proxy / Jembatan Firebase Terputus)
    else if (msg.includes("bad gateway") || msg.includes("network-request-failed")) {
      setErrorConfig({
        code: "502",
        status: "BAD GATEWAY",
        title: "Gerbang Server Bermasalah",
        message: "Server utama menerima respons yang tidak valid dari hulu jaringan data (jembatan Firebase/API terputus).",
        icon: faCloud,
      });
    }
    // 4. Default ke 500 jika tidak terdefinisi spesifik secara run-time
    else {
      setErrorConfig({
        code: "500",
        status: "INTERNAL SERVER ERROR",
        title: "Arsitektur Sistem Malfungsi",
        message: "Terjadi kendala internal yang tidak terduga pada server. Tim pengembang kami sedang menyelaraskan kembali kode.",
        icon: faServer,
      });
    }
  }, [error]);

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 flex flex-col justify-between overflow-x-hidden antialiased">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 pt-32 pb-24 relative z-10">
        {/* Ambient Gold Glow Background Effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl h-[400px] pointer-events-none overflow-hidden opacity-25 z-0">
          <div className="absolute top-10 left-1/4 w-[380px] h-[380px] rounded-full bg-gradient-to-br from-amber-100 to-yellow-200 blur-[110px]" />
        </div>

        <div className="max-w-xl w-full text-center space-y-6 p-8 sm:p-12 bg-white border border-amber-500/10 rounded-2xl shadow-[0_12px_45px_rgba(217,119,6,0.05)] relative z-10">
          
          {/* Metadata Error Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200/60 shadow-sm mx-auto">
            <span className="font-mono text-xs font-black text-amber-600 tracking-wider">STATUS {errorConfig.code}</span>
            <span className="w-1 h-1 rounded-full bg-zinc-300" />
            <span className="font-mono text-[10px] font-bold text-zinc-500 uppercase tracking-wide">{errorConfig.status}</span>
          </div>

          {/* Dynamic Error Icon Container */}
          <div className="w-16 h-16 bg-gradient-to-b from-amber-50 to-white text-amber-600 rounded-2xl flex items-center justify-center mx-auto text-2xl border border-amber-500/20 shadow-inner group relative overflow-hidden">
            <FontAwesomeIcon icon={errorConfig.icon} className="animate-pulse" />
          </div>

          {/* Contextual Text Error */}
          <div className="space-y-2">
            <h2 className="text-2xl font-black tracking-tight text-zinc-900">
              {errorConfig.title}
            </h2>
            <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed font-medium max-w-md mx-auto">
              {errorConfig.message}
            </p>
          </div>

          {/* Render Digest Token Next.js jika tersedia */}
          {error.digest && (
            <div className="text-[10px] font-mono text-zinc-400 bg-zinc-50 border border-zinc-200/60 rounded-lg p-2 max-w-xs mx-auto">
              Sirkuit Token ID: {error.digest}
            </div>
          )}

          <div className="h-px bg-zinc-100 w-full" />

          {/* Interactive Control Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 text-xs font-bold uppercase tracking-wider w-full">
            <button
              onClick={() => reset()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 bg-zinc-950 text-white rounded-xl hover:bg-amber-600 transition-all shadow-sm hover:shadow-amber-500/10 hover:-translate-y-0.5"
            >
              <FontAwesomeIcon icon={faRotateRight} className="text-[10px]" /> Pulihkan Jaringan Sistem
            </button>
            
            <a
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 bg-white text-zinc-800 rounded-xl border border-zinc-200 hover:border-amber-500 hover:text-amber-600 transition-all text-center shadow-sm hover:-translate-y-0.5"
            >
              <FontAwesomeIcon icon={faHome} className="text-[10px]" /> Dasbor Utama Portal
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}