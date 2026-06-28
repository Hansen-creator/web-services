"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCompass, faArrowLeft } from "@fortawesome/free-solid-svg-icons";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 flex flex-col justify-between overflow-x-hidden antialiased">
      <Navbar />

      <main className="flex-1 flex flex-col items-center justify-center px-4 pt-32 pb-24 relative z-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl h-[400px] pointer-events-none overflow-hidden opacity-20 z-0">
          <div className="absolute top-10 right-1/4 w-[350px] h-[350px] rounded-full bg-gradient-to-br from-yellow-100 to-amber-200 blur-[100px]" />
        </div>

        <div className="max-w-md w-full text-center space-y-6 p-8 sm:p-12 bg-white border border-amber-500/10 rounded-2xl shadow-[0_10px_40px_rgba(217,119,6,0.04)] relative z-10">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200/60 shadow-sm">
            <span className="font-mono text-xs font-black text-amber-600 tracking-wider">ERROR 404</span>
            <span className="w-1 h-1 rounded-full bg-zinc-300" />
            <span className="font-mono text-[10px] font-bold text-zinc-500 uppercase tracking-wide">NOT FOUND</span>
          </div>

          <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto text-2xl border border-amber-500/20 shadow-sm">
            <FontAwesomeIcon icon={faCompass} />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-black tracking-tight text-zinc-900">
              Gerbang Rute Tidak Tersedia
            </h2>
            <p className="text-zinc-500 text-xs sm:text-sm leading-relaxed font-medium">
              Maaf, alamat atau manifes rute halaman yang Anda tuju tidak ditemukan atau sudah dihapus dari arsitektur sistem.
            </p>
          </div>

          <div className="h-px bg-zinc-100 w-full" />

          <div className="pt-2 text-xs font-bold uppercase tracking-wider">
            <Link
              href="/"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-zinc-950 text-white rounded-xl hover:bg-amber-600 transition-all shadow-sm hover:shadow-amber-500/10"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="text-[10px]" /> Kembali ke Dashboard
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}