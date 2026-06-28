// src/app/api/meta/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

export async function GET() {
  try {
    const docSnap = await getDoc(doc(db, "settings", "navigation"));
    if (docSnap.exists()) {
      const data = docSnap.data();
      return NextResponse.json({
        companyLongName: data.companyLongName || "Web Services Digital",
        logoUrl: data.logoUrl || "/favicon.ico"
      });
    }
    return NextResponse.json({
      companyLongName: "Web Services Digital",
      logoUrl: "/favicon.ico"
    });
  } catch (error) {
    console.error("Error API Proxy Meta:", error);
    return NextResponse.json({
      companyLongName: "Web Services Digital",
      logoUrl: "/favicon.ico"
    }, { status: 500 });
  }
}