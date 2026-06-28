"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, doc, addDoc, getDoc } from "firebase/firestore";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Integrasi FontAwesome Icons Profesional
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faLock, 
  faCircleNotch, 
  faEnvelope, 
  faUser, 
  faPhone, 
  faBuilding, 
  faMessage, 
  faStar, 
  faCircleCheck, 
  faCircleXmark,
  faPaperPlane
} from "@fortawesome/free-solid-svg-icons";

export default function ContactUsGuestPage() {
  // Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  
  // Checkbox States
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [subscriptionAccepted, setSubscriptionAccepted] = useState(false);

  // OTP Verification States
  const [otpInput, setOtpInput] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);

  // Flow & System States
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ text: "", isError: false });
  const [isPageLocked, setIsPageLocked] = useState(false);
  const [loadingPage, setLoadingPage] = useState(true);

  useEffect(() => {
    const checkLockStatus = async () => {
      try {
        const snap = await getDoc(doc(db, "settings", "navigation"));
        if (snap.exists() && snap.data().contactUs === true) {
          setIsPageLocked(true);
        }
      } catch (e) {
        console.error("Gagal memeriksa status gerbang keamanan:", e);
      } finally {
        setLoadingPage(false);
      }
    };
    checkLockStatus();
  }, []);

  const handleSendOtp = async () => {
    const cleanEmail = email.trim();
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

    if (!cleanEmail || !gmailRegex.test(cleanEmail)) {
      setStatus({
        text: "Akses Ditolak: Silakan masukkan alamat Gmail resmi (@gmail.com) yang valid.",
        isError: true,
      });
      return;
    }

    setSendingOtp(true);
    setStatus({ text: "", isError: false });

    try {
      const response = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          name: name.trim() || "Guest Visitor"
        })
      });

      const resData = await response.json();
      if (!response.ok) throw new Error(resData.error || "Gagal mengirim email.");

      setIsOtpSent(true);
      setStatus({
        text: "Kode OTP 6-digit sukses dikirim! Silakan cek Inbox atau folder Spam Gmail Anda.",
        isError: false,
      });
    } catch (err: any) {
      console.error(err);
      setStatus({
        text: `${err.message || "Gagal memproses pengiriman OTP. Periksa konfigurasi App Password SMTP Anda."}`,
        isError: true,
      });
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpInput.trim().length !== 6) return;

    setVerifyingOtp(true);
    setStatus({ text: "", isError: false });

    try {
      const response = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          otpInput: otpInput.trim()
        })
      });

      const resData = await response.json();

      if (response.ok && resData.verified) {
        setIsEmailVerified(true);
        setStatus({
          text: "Gmail Berhasil Diverifikasi! Seluruh kolom data telah dibuka, silakan lengkapi formulir di bawah.",
          isError: false,
        });
      } else {
        throw new Error(resData.error || "Kode verifikasi salah.");
      }
    } catch (err: any) {
      setIsEmailVerified(false);
      setStatus({
        text: `${err.message || "Kode verifikasi salah atau kedaluwarsa. Mohon periksa kembali Gmail Anda."}`,
        isError: true,
      });
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isEmailVerified) {
      setStatus({ text: "Proteksi Keamanan: Anda wajib memverifikasi akun Gmail terlebih dahulu.", isError: true });
      return;
    }

    if (!privacyAccepted) {
      setStatus({ text: "Kebijakan Privasi: Anda harus menyetujui Privacy Policy kami untuk mengirim pesan.", isError: true });
      return;
    }

    if (rating === 0) {
      setStatus({ text: "Rating: Silakan berikan rating bintang terlebih dahulu.", isError: true });
      return;
    }

    setSubmitting(true);
    setStatus({ text: "", isError: false });

    try {
      await addDoc(collection(db, "feedback"), {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        companyName: companyName.trim(), // Tetap dikirim meskipun kosong (opsional)
        message: message.trim(),
        rating,
        privacyAccepted,
        subscriptionAccepted,
        verifiedAt: new Date().toISOString(),
      });

      setStatus({ text: "Terima kasih! Formulir kontak dan rating penilaian Anda berhasil terkirim secara resmi.", isError: false });

      // Reset Form State
      setName("");
      setEmail("");
      setPhone("");
      setCompanyName("");
      setMessage("");
      setRating(0);
      setPrivacyAccepted(false);
      setSubscriptionAccepted(false);
      setOtpInput("");
      setIsOtpSent(false);
      setIsEmailVerified(false);
    } catch (error) {
      console.error("Gagal mengirim feedback:", error);
      setStatus({ text: "Gagal mengirim masukan ke database. Silakan coba beberapa saat lagi.", isError: true });
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPage) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white text-sm font-medium text-zinc-500">
        <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-2xl text-amber-500 mb-4" />
        <span className="tracking-wide">Menghubungkan gerbang autentikasi kontak...</span>
      </div>
    );
  }

  if (isPageLocked) {
    return (
      <div className="min-h-screen bg-white flex flex-col justify-between text-zinc-900">
        <Navbar />
        <main className="flex-1 flex flex-col items-center justify-center p-4 pt-32">
          <div className="max-w-md w-full text-center space-y-4 p-8 bg-white border border-amber-500/10 rounded-2xl shadow-[0_4px_25px_rgba(217,119,6,0.02)]">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto text-sm">
              <FontAwesomeIcon icon={faLock} />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-zinc-900">Anjungan Kontak Dinonaktifkan</h2>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Maaf, halaman ini sedang ditutup sementara oleh pihak administrator untuk pemeliharaan berkala.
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

        <main className="pt-36 px-4 sm:px-6 max-w-2xl mx-auto pb-24 w-full z-10 flex-1">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-amber-500/15 shadow-[0_8px_30px_rgba(217,119,6,0.03)] space-y-6">
            
            <header className="space-y-1.5 text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">Hubungi Kami</h1>
              <p className="text-zinc-500 text-xs font-bold leading-relaxed">
                Silakan masukkan akun Gmail Anda untuk menerima OTP. Setelah terverifikasi, seluruh kolom pengisian formulir kemitraan akan otomatis terbuka.
              </p>
            </header>

            {/* ALERT BOX NOTIFIKASI KUSTOM */}
            {status.text && (
              <div className={`p-4 rounded-xl border text-xs font-bold flex items-start gap-3 transition-all duration-300 animate-fade-in ${
                status.isError 
                  ? "bg-red-50/70 border-red-200/60 text-red-800 shadow-[0_4px_15px_rgba(220,38,38,0.03)]" 
                  : "bg-emerald-50/70 border-emerald-200/60 text-emerald-800 shadow-[0_4px_15px_rgba(16,185,129,0.03)]"
              }`}>
                <div className={`shrink-0 mt-0.5 ${status.isError ? "text-red-600" : "text-emerald-600"}`}>
                  <FontAwesomeIcon icon={status.isError ? faCircleXmark : faCircleCheck} className="text-sm" />
                </div>
                <p className="leading-relaxed">{status.text}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 text-xs font-bold">
              
              {/* INPUT EMAIL GMAIL + TOMBOL MINTA OTP (WAJIB) */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-wider">
                  Alamat Email (Gmail Resmi) <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-zinc-400 text-xs">
                      <FontAwesomeIcon icon={faEnvelope} />
                    </span>
                    <input
                      type="text" required
                      disabled={isEmailVerified || sendingOtp || submitting}
                      value={email} onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-amber-500/15 rounded-xl bg-white text-zinc-800 focus:outline-none focus:border-amber-500/40 disabled:opacity-60 font-mono text-xs transition-colors shadow-sm"
                      placeholder="username@gmail.com"
                    />
                  </div>
                  {!isEmailVerified && (
                    <button
                      type="button" disabled={sendingOtp || !email} onClick={handleSendOtp}
                      className="px-5 bg-zinc-950 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-600 disabled:bg-zinc-400 transition-all shadow-sm whitespace-nowrap"
                    >
                      {sendingOtp ? "Mengirim..." : isOtpSent ? "Kirim Ulang" : "Minta OTP"}
                    </button>
                  )}
                </div>
              </div>

              {/* SEKTOR INPUT VERIFIKASI KODE OTP */}
              {isOtpSent && !isEmailVerified && (
                <div className="bg-amber-50/40 p-4 rounded-xl border border-dashed border-amber-500/20 space-y-2.5 animate-fade-in">
                  <label className="block text-[10px] font-black text-amber-800 uppercase tracking-wider">Masukkan 6 Digit OTP dari Gmail</label>
                  <div className="flex gap-2">
                    <input
                      type="text" maxLength={6}
                      value={otpInput} onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                      className="flex-1 p-2.5 text-center text-lg tracking-widest font-mono border rounded-xl bg-white border-amber-500/20 focus:outline-none focus:border-amber-500/50 text-zinc-900 font-black transition-colors shadow-inner"
                      placeholder="000000"
                    />
                    <button
                      type="button" disabled={otpInput.length !== 6 || verifyingOtp} onClick={handleVerifyOtp}
                      className="px-6 bg-amber-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-700 transition shadow-sm"
                    >
                      {verifyingOtp ? "Memeriksa..." : "Verifikasi"}
                    </button>
                  </div>
                </div>
              )}

              {/* INPUT NAMA LENGKAP (WAJIB) */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-wider">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-zinc-400 text-xs">
                    <FontAwesomeIcon icon={faUser} />
                  </span>
                  <input
                    type="text" required disabled={!isEmailVerified || submitting}
                    value={name} onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-amber-500/15 rounded-xl bg-white text-zinc-800 focus:outline-none focus:border-amber-500/40 disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed transition-colors shadow-sm"
                    placeholder={isEmailVerified ? "Masukkan nama lengkap Anda" : "Terkunci sebelum Gmail terverifikasi"}
                  />
                </div>
              </div>

              {/* ROW GRID: TELEPOL (WAJIB) & COMPANY NAME (OPSIONAL) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-wider">
                    Nomor Telepon <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-zinc-400 text-xs">
                      <FontAwesomeIcon icon={faPhone} />
                    </span>
                    <input
                      type="tel" required disabled={!isEmailVerified || submitting}
                      value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^0-9+]/g, ""))}
                      className="w-full pl-10 pr-4 py-3 border border-amber-500/15 rounded-xl bg-white text-zinc-800 focus:outline-none focus:border-amber-500/40 disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed font-mono transition-colors shadow-sm"
                      placeholder={isEmailVerified ? "Contoh: +62812345" : "Terkunci"}
                    />
                  </div>
                </div>
                
                {/* KOLOM NON-REQUIRED (OPSIONAL): NAMA PERUSAHAAN */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-wider">
                    Nama Perusahaan <span className="text-zinc-400 font-medium lowercase italic">(optional)</span>
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-zinc-400 text-xs">
                      <FontAwesomeIcon icon={faBuilding} />
                    </span>
                    <input
                      type="text" disabled={!isEmailVerified || submitting}
                      value={companyName} onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-amber-500/15 rounded-xl bg-white text-zinc-800 focus:outline-none focus:border-amber-500/40 disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed transition-colors shadow-sm"
                      placeholder={isEmailVerified ? "Nama instansi/perusahaan (jika ada)" : "Terkunci"}
                    />
                  </div>
                </div>
              </div>

              {/* INPUT ISI PESAN (WAJIB) */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-wider">
                  Apa yang ingin disampaikan? <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute top-3.5 left-3.5 pointer-events-none text-zinc-400 text-xs">
                    <FontAwesomeIcon icon={faMessage} />
                  </span>
                  <textarea
                    rows={4} required disabled={!isEmailVerified || submitting}
                    value={message} onChange={(e) => setMessage(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-amber-500/15 rounded-xl bg-white text-zinc-800 focus:outline-none focus:border-amber-500/40 disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed leading-relaxed transition-colors shadow-sm"
                    placeholder={isEmailVerified ? "Tuliskan deskripsi pesan atau rincian pertanyaan Anda disini..." : "Terkunci sebelum Gmail terverifikasi"}
                  />
                </div>
              </div>

              {/* RATING BINTANG ELEGAN (WAJIB) */}
              <div className={`bg-white border border-amber-500/15 p-5 rounded-xl text-center space-y-2 shadow-sm transition-opacity duration-300 ${!isEmailVerified ? "opacity-40" : "opacity-100"}`}>
                <label className="block text-[10px] font-black text-zinc-400 uppercase tracking-wider">
                  Berikan Rating Penilaian Anda <span className="text-red-500">*</span>
                </label>
                <div className="flex justify-center space-x-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button" key={star} disabled={!isEmailVerified || submitting}
                      className={`text-3xl transition-colors duration-200 focus:outline-none ${star <= (hover || rating) ? "text-amber-400" : "text-zinc-200"}`}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => isEmailVerified && setHover(star)}
                      onMouseLeave={() => isEmailVerified && setHover(0)}
                    >
                      <FontAwesomeIcon icon={faStar} />
                    </button>
                  ))}
                </div>
              </div>

              {/* CHECKBOX REQUISITION (PRIVACY WAJIB) */}
              <div className={`space-y-3.5 pt-1 text-zinc-500 transition-opacity duration-300 ${!isEmailVerified ? "opacity-40 pointer-events-none" : ""}`}>
                <label className="flex items-start space-x-3 cursor-pointer select-none">
                  <input
                    type="checkbox" required disabled={!isEmailVerified}
                    checked={privacyAccepted} onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-amber-500/20 text-amber-600 focus:ring-amber-500 bg-white"
                  />
                  <span className="leading-normal text-[11px] font-bold text-zinc-500">
                    I acknowledge receipt of our <span className="text-amber-600 hover:underline">Privacy Policy</span>. Your data will be stored securely in our system and will not be shared. <span className="text-red-500">*</span>
                  </span>
                </label>

                {/* SUBSCRIPTION (OPSIONAL) */}
                <label className="flex items-start space-x-3 cursor-pointer select-none">
                  <input
                    type="checkbox" disabled={!isEmailVerified}
                    checked={subscriptionAccepted} onChange={(e) => setSubscriptionAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-amber-500/20 text-amber-600 focus:ring-amber-500 bg-white"
                  />
                  <div className="flex flex-col">
                    <span className="font-black text-zinc-800 text-[10px] uppercase tracking-wider">Subscription</span>
                    <span className="mt-0.5 leading-normal text-[11px] font-bold text-zinc-400">Keep me updated with the latest news, strategic solutions, and special offers.</span>
                  </div>
                </label>
              </div>

              {/* BUTTON SUBMIT FORM UTAMA */}
              <button
                type="submit" disabled={!isEmailVerified || submitting}
                className="w-full py-3.5 bg-zinc-950 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-600 transition-all duration-300 disabled:bg-zinc-400 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 shadow-sm"
              >
                {submitting ? (
                  <>
                    <FontAwesomeIcon icon={faCircleNotch} className="animate-spin text-xs" />
                    Mengirim Masukan...
                  </>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faPaperPlane} className="text-[9px]" />
                    Kirim Formulir & Rating
                  </>
                )}
              </button>
            </form>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}