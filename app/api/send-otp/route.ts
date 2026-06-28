// src/app/api/send-otp/route.ts
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { otpStorage } from "@/lib/otpStore"; 

// ✅ BENAR: Next.js API Route wajib menggunakan Named Export sesuai metode HTTP (POST), bukan default export!
export async function POST(request: Request) {
  try {
    const { email, name } = await request.json();

    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!email || !gmailRegex.test(email.trim())) {
      return NextResponse.json({ error: "Hanya alamat Gmail resmi (@gmail.com) yang diizinkan." }, { status: 400 });
    }

    const recipientEmail = email.trim().toLowerCase();
    const serverSideOtp = Math.floor(100000 + Math.random() * 900000).toString();

    // Simpan ke store terpusat
    otpStorage.set(recipientEmail, serverSideOtp);
    
    // Hapus otomatis setelah 5 menit
    setTimeout(() => {
      otpStorage.delete(recipientEmail);
    }, 5 * 60 * 1000);

    // Ambil identitas perusahaan dinamis dari Firestore settings
    let companyLongName = "Web Services Digital";
    let companyShortName = "WS DIGITAL";
    
    try {
      const settingsSnap = await getDoc(doc(db, "settings", "navigation"));
      if (settingsSnap.exists()) {
        const data = settingsSnap.data();
        if (data.companyLongName) companyLongName = data.companyLongName;
        if (data.companyShortName) companyShortName = data.companyShortName.toUpperCase();
      }
    } catch (dbError) {
      console.error("Gagal mendapatkan identitas dari Firestore, memakai fallback default:", dbError);
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.GMAIL_SMTP_USER,
        pass: process.env.GMAIL_SMTP_PASS,
      },
    });

    const clientName = name.trim() || "Pelanggan Terhormat";
    const currentYear = new Date().getFullYear();

    // Memisahkan kata untuk efek estetika warna emas pada kata terakhir nama singkat di email HTML
    const shortWords = companyShortName.split(" ");
    const lastShortWord = shortWords.pop() || "";
    const initialShortWords = shortWords.join(" ");

    const mailOptions = {
      from: `"${companyLongName} Authentication" <${process.env.GMAIL_SMTP_USER}>`,
      to: recipientEmail,
      subject: `[SECURITY-AUTH] Kode Akses Eksklusif Anda: ${serverSideOtp}`,
      text: `Halo ${clientName}, kode verifikasi premium Anda untuk ${companyLongName} adalah ${serverSideOtp}. Berlaku 5 menit.`,
      html: `
        <div style="background-color: #0f172a; padding: 50px 15px; font-family: 'Montserrat', 'Helvetica Neue', Helvetica, Arial, sans-serif; min-height: 100vh; margin: 0;">
          <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 550px; background-color: #1e293b; border-radius: 24px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); border: 1px solid rgba(212, 175, 55, 0.15);">
            
            <!-- Garis Aksen Gradasi Emas Medali -->
            <tr>
              <td style="background: linear-gradient(90deg, #B38728 0%, #FBF5B7 25%, #DAA520 50%, #FBF5B7 75%, #AA771C 100%); height: 4px;"></td>
            </tr>

            <!-- Header Email -->
            <tr>
              <td style="padding: 50px 40px 30px 40px; text-align: center;">
                <div style="display: inline-block; border: 1px solid rgba(241, 210, 121, 0.3); padding: 6px 16px; border-radius: 50px; margin-bottom: 25px; background: rgba(212, 175, 55, 0.04);">
                  <span style="font-size: 10px; text-transform: uppercase; letter-spacing: 4px; color: #F1D279; font-weight: 600; display: block; margin-right: -4px;">SECURE ACCESS</span>
                </div>
                <h1 style="color: #ffffff; font-size: 24px; font-weight: 300; margin: 0; letter-spacing: 2px; text-transform: uppercase;">
                  ${initialShortWords} <span style="color: #F1D279; font-weight: 700; background: linear-gradient(135deg, #F1D279 0%, #D4AF37 100%);">${lastShortWord}</span>
                </h1>
                <div style="color: #94a3b8; font-size: 11px; margin-top: 6px; letter-spacing: 0.5px;">${companyLongName}</div>
              </td>
            </tr>

            <!-- Konten Utama -->
            <tr>
              <td style="padding: 0 45px 35px 45px;">
                <p style="font-size: 15px; color: #e2e8f0; line-height: 1.8; margin-top: 0; font-weight: 400;">
                  Salam hormat, <strong style="color: #ffffff; font-weight: 600;">${clientName}</strong>.
                </p>
                <p style="font-size: 14px; color: #94a3b8; line-height: 1.8; margin-bottom: 35px;">
                  Sistem mendeteksi permintaan otorisasi akun Anda pada platform <strong>${companyLongName}</strong>. Silakan gunakan Kode Keamanan Premium sekali pakai di bawah ini untuk memverifikasi identitas Anda:
                </p>
                
                <!-- Box OTP Cyber-Luxury -->
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 35px;">
                  <tr>
                    <td style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); border: 1px solid rgba(212, 175, 55, 0.35); border-radius: 16px; padding: 30px; text-align: center; box-shadow: inset 0 4px 20px rgba(0,0,0,0.4);">
                      <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 3px; color: #94a3b8; margin-bottom: 12px; font-weight: 500;">ONE-TIME PASSWORD</div>
                      <span style="font-family: 'Courier New', Courier, monospace; font-size: 40px; font-weight: 700; letter-spacing: 12px; color: #F1D279; display: inline-block; margin-left: 12px; text-shadow: 0 0 25px rgba(241, 210, 121, 0.25);">${serverSideOtp}</span>
                    </td>
                  </tr>
                </table>

                <!-- Catatan Keamanan -->
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 10px;">
                  <tr>
                    <td style="background-color: rgba(212, 175, 55, 0.02); border-left: 3px solid #D4AF37; padding: 16px 20px; border-radius: 0 12px 12px 0;">
                      <p style="font-size: 13px; color: #cbd5e1; line-height: 1.6; margin: 0;">
                        <strong style="color: #F1D279;">Pemberitahuan Keamanan:</strong> Kode eksklusif ini kedaluwarsa dalam <span style="color: #ffffff; font-weight: 600;">5 menit</span>. Jangan pernah membagikan kode rahasia ini kepada siapa pun.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <tr>
              <td style="padding: 0 45px;">
                <div style="border-top: 1px solid rgba(255, 255, 255, 0.06);"></div>
              </td>
            </tr>

            <!-- Footer Email -->
            <tr>
              <td style="padding: 35px 45px 45px 45px; text-align: center;">
                <p style="font-size: 12px; color: #64748b; margin: 0 0 12px 0; line-height: 1.6;">
                  Email ini diproduksi secara otomatis melalui jaringan enkripsi berlapis ${companyLongName}. Mohon tidak membalas pesan ini secara langsung.
                </p>
                <p style="font-size: 11px; color: #475569; margin: 0; text-transform: uppercase; letter-spacing: 2px; font-weight: 500;">
                  © ${currentYear} ${companyLongName}. Ultra-Secure Layer.
                </p>
              </td>
            </tr>

          </table>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return NextResponse.json({ success: true, message: "OTP sukses diarahkan ke Inbox!" });

  } catch (error) {
    console.error("Error Send OTP:", error);
    return NextResponse.json({ error: "Gagal memproses pengiriman email." }, { status: 500 });
  }
}