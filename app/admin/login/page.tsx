"use client";

import { useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faLaptopCode, 
  faArrowLeft, 
  faEnvelope, 
  faLock, 
  faCircleNotch 
} from "@fortawesome/free-solid-svg-icons";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Daftar email administrator yang sah (Whitelist)
  const allowedEmails = [
    "givvvvven@gmail.com",
    "auliadwiylnti@gmail.com",
    "hansenpratama562@gmail.com",
    "fasiasfr@gmail.com",
    "hansennpratamaa@gmail.com"
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1. Eksekusi otentikasi kredensial ke Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Filter Validasi Whitelist Email
      if (user && allowedEmails.includes(user.email || "")) {
        // Daftarkan token pengenal aman ke cookie browser (Berlaku 1 Hari)
        document.cookie = `admin_email=${user.email}; path=/; max-age=86400; SameSite=Strict; Secure`;
        
        // Alihkan gerbang menuju dashboard arsitektur admin
        router.push("/admin/dashboard");
      } else {
        // Jika email tidak terdaftar di whitelist, paksa sikit auth untuk sign out kembali
        await signOut(auth);
        setError("Akses Ditolak: Akun Anda tidak memiliki hak akses administrator.");
      }
    } catch (err: any) {
      console.error("Malfungsi otentikasi login:", err);
      setError("Email atau password salah. Silakan periksa kembali kredensial Anda.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900 flex flex-col justify-between overflow-x-hidden antialiased relative">
      
      {/* Ambient Gold Mesh Glow Effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-[500px] pointer-events-none overflow-hidden opacity-25 z-0">
        <div className="absolute top-10 left-1/4 w-[450px] h-[450px] rounded-full bg-gradient-to-br from-amber-100 to-yellow-200 blur-[120px]" />
      </div>

      {/* Main Container */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 pt-12 relative z-10 w-full">
        <div className="max-w-md w-full bg-white border border-amber-500/10 rounded-2xl shadow-[0_12px_45px_rgba(217,119,6,0.04)] p-8 space-y-6">
          
          {/* Header Visual Brand */}
          <div className="text-center space-y-3">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center mx-auto text-lg border border-amber-500/20 shadow-inner">
              <FontAwesomeIcon icon={faLaptopCode} />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-black tracking-tight text-zinc-900">Anjungan Kendali Otentikasi</h2>
              <p className="text-xs text-zinc-400 font-medium">Masuk menggunakan kredensial administrator terverifikasi.</p>
            </div>
          </div>

          {/* Feedback Notifikasi Error / Penolakan Akses */}
          {error && (
            <div className="bg-amber-50/50 text-amber-800 p-3.5 rounded-xl text-xs font-semibold border border-amber-500/20 leading-relaxed shadow-sm">
              {error}
            </div>
          )}

          {/* Sirkuit Input Formulir */}
          <form onSubmit={handleLogin} className="space-y-4 text-xs font-bold uppercase tracking-wider text-zinc-500">
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 pl-1 font-mono text-[10px]">
                <FontAwesomeIcon icon={faEnvelope} className="text-amber-600/70" /> Alamat Surat Elektronik
              </label>
              <input 
                type="email" 
                required 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                placeholder="CONTOH: ADMIN@EMAIL.COM"
                className="w-full p-3.5 border border-zinc-200 rounded-xl font-sans normal-case text-sm font-medium text-zinc-800 bg-zinc-50/30 focus:bg-white focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 focus:outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 pl-1 font-mono text-[10px]">
                <FontAwesomeIcon icon={faLock} className="text-amber-600/70" /> Kata Sandi Sirkuit
              </label>
              <input 
                type="password" 
                required 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-3.5 border border-zinc-200 rounded-xl font-sans normal-case text-sm font-medium text-zinc-800 bg-zinc-50/30 focus:bg-white focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 focus:outline-none transition-all"
              />
            </div>

            {/* Button Submit dengan State Loading */}
            <button 
              type="submit" 
              disabled={loading}
              className={`w-full py-4 text-xs font-black text-white uppercase tracking-widest rounded-xl transition-all shadow-sm ${
                loading 
                  ? "bg-zinc-400 cursor-not-allowed" 
                  : "bg-zinc-950 hover:bg-amber-600 hover:shadow-amber-500/10 hover:-translate-y-0.5"
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-sm" />
                  Menyelaraskan Autentikasi...
                </span>
              ) : (
                "Otorisasi Masuk"
              )}
            </button>
          </form>

          <div className="h-px bg-zinc-100 w-full" />
        </div>
      </main>

      {/* Footer Hak Cipta */}
      <footer className="w-full py-6 text-center text-[10px] font-mono font-bold text-zinc-400 tracking-wider">
        © 2026 WEB SERVICES DEVELOPMENT CIRCUIT. ALL RIGHTS RESERVED.
      </footer>
    </div>
  );
}