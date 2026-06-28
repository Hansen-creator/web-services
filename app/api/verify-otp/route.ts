// src/app/api/verify-otp/route.ts
import { NextResponse } from "next/server";
import { otpStorage } from "@/lib/otpStore"; // Import store terpusat

export async function POST(request: Request) {
  try {
    const { email, otpInput } = await request.json();
    
    const key = email?.trim().toLowerCase();
    const correctOtp = otpStorage.get(key);

    // Cek log ini di terminal VS Code Anda untuk memantau kecocokan data data secara real-time
    console.log(`[VERIFIKASI] Email: ${key} | Input User: ${otpInput} | Code di Server: ${correctOtp}`);

    if (correctOtp && correctOtp === otpInput?.trim()) {
      otpStorage.delete(key); // Hapus OTP setelah sukses digunakan
      return NextResponse.json({ verified: true });
    }

    return NextResponse.json({ verified: false, error: "Kode verifikasi salah atau sudah kedaluwarsa." }, { status: 400 });
  } catch (error) {
    console.error("Error Verify OTP:", error);
    return NextResponse.json({ verified: false, error: "Gagal memproses validasi data." }, { status: 500 });
  }
}