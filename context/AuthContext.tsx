// src/context/AuthContext.tsx
"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { onAuthStateChanged, User, signOut } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

interface AuthContextType {
  user: User | null;
  role: string | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // State pembantu untuk melempar error asinkronus jaringan ke error.tsx secara global
  const [, setErrorBoundary] = useState();

  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fungsi pemicu saat browser guest mendeteksi sinyal internet putus secara mendadak
    const handleOfflineGlobal = () => {
      setErrorBoundary(() => {
        throw new Error("failed to fetch (device offline global)");
      });
    };

    // Validasi awal saat guest pertama kali membuka web dalam kondisi offline
    if (typeof window !== "undefined" && !navigator.onLine) {
      handleOfflineGlobal();
    }

    // Pasang listener global pada browser guest
    window.addEventListener("offline", handleOfflineGlobal);

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Amankan state loading tetap TRUE sewaktu mengambil data role dari Firestore
        setLoading(true);
        setUser(currentUser);
        
        // DEBUG LOG: Membantu Anda memeriksa kecocokan UID di F12 Console
        console.log("🔥 [Auth] Akun terdeteksi aktif:", currentUser.email);
        console.log("🔥 [Auth] UID Asli dari Firebase Authentication:", currentUser.uid);

        try {
          // Mengambil rute dokumen berdasarkan UID asli user
          const userDocRef = doc(db, "users", currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          
          if (userDocSnap.exists()) {
            const userData = userDocSnap.data();
            const assignedRole = userData.role || "guest";
            
            console.log("✅ [Firestore] Dokumen Ditemukan! Data:", userData);
            console.log(`✅ [Firestore] Hak akses untuk ${currentUser.email} adalah: "${assignedRole}"`);
            
            setRole(assignedRole);
          } else {
            // Jika dokumen tidak ditemukan, cetak warning struktural agar Anda bisa mencocokkan UID-nya
            console.warn(
              `⚠️ [Firestore] Dokumen user TIDAK ditemukan!\n` +
              `Pastikan Anda membuat dokumen baru di koleksi 'users' dengan menggunakan ID Dokumen berikut:\n` +
              `👉 "${currentUser.uid}" (BUKAN ID Acak/Auto-generated)`
            );
            setRole("guest");
          }
        } catch (error: any) {
          console.error("💥 [Firestore] Gagal mengambil data dokumen role:", error);
          setRole("guest");

          // Jika Firestore gagal diakses karena masalah koneksi di tengah jalan, lempar ke error boundary
          if (
            (typeof window !== "undefined" && !navigator.onLine) || 
            error?.message?.toLowerCase().includes("failed to fetch") ||
            error?.code === "unavailable"
          ) {
            setErrorBoundary(() => {
              throw new Error("failed to fetch (firestore unreachable)");
            });
          }
        } finally {
          // Selesaikan loading setelah data Firestore didapat atau gagal didapat
          setLoading(false);
        }
      } else {
        // Jika tidak ada user login, reset seluruh state global
        console.log("💤 [Auth] Tidak ada user yang login.");
        setUser(null);
        setRole(null);
        setLoading(false);
      }
    });
    
    // Bersihkan listener saat komponen di-unmount agar tidak memicu memory leak
    return () => {
      window.removeEventListener("offline", handleOfflineGlobal);
      unsubscribe();
    };
  }, []);

  const logout = async () => {
    try {
      setLoading(true);
      await signOut(auth);
      setUser(null);
      setRole(null);
    } catch (error) {
      console.error("Gagal melakukan proses sign out:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, logout }}>
      {!loading ? (
        children
      ) : (
        /* REFACTOR: LOADING INTERFACES PREMIUM EMAS DAN BROKEN WHITE */
        <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 select-none">
          <div className="relative flex items-center justify-center w-16 h-16 mb-4">
            {/* Animasi Ring Efek Gelombang Emas (Double Pulse) */}
            <span className="absolute animate-ping inline-flex h-12 w-12 rounded-full bg-amber-500/20 opacity-75" />
            <span className="absolute animate-pulse inline-flex h-8 w-8 rounded-full bg-amber-500/10" />
            
            {/* Spinner Inti Elemen Tengah */}
            <div className="w-7 h-7 border-2 border-stone-200 border-t-amber-600 rounded-full animate-spin" />
          </div>
          
          {/* Tipografi Sub-teks Minimalis */}
          <p className="text-[11px] font-bold text-stone-400 uppercase tracking-widest animate-pulse">
            Loading System
          </p>
        </div>
      )}
    </AuthContext.Provider>
  );
};

  export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};