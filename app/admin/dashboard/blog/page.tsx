// src/app/admin/dashboard/blog/page.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, getDocs, doc, setDoc, deleteDoc, updateDoc } from "firebase/firestore";
import Sidebar from "@/components/Sidebar";
import Swal from "sweetalert2";

interface BlogItem {
  id: string;
  title: string;
  imageUrl: string;
  content: string;
  isActive: boolean;
  createdAt?: any;
}

export default function AdminBlogCRUDPage() {
  const { user, role, loading: authLoading } = useAuth();
  const router = useRouter();

  const [blogs, setBlogs] = useState<BlogItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Form States
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [saving, setSaving] = useState(false);

  // Ref untuk Elemen Rich Text Editor
  const editorRef = useRef<HTMLDivElement>(null);

  // -------------------------------------------------------------
  // 🛡️ PROTEKSI FORM: Peringatan jika admin keluar saat form terisi
  // -------------------------------------------------------------
  const [editorHasContent, setEditorHasContent] = useState(false);
  const isFormDirty = title.trim() !== "" || imageUrl.trim() !== "" || editorHasContent;

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isFormDirty) {
        e.preventDefault();
        e.returnValue = "Pekerjaan Anda belum disimpan. Apakah Anda yakin ingin keluar?";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isFormDirty]);

  // Memantau perubahan konten di dalam editor editable div
  const handleEditorInput = () => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      setEditorHasContent(html.trim() !== "" && html !== "<br>");
    }
  };

  // Validasi Hak Akses Admin
  useEffect(() => {
    if (!authLoading && role !== null) {
      if (!user || role !== "admin") {
        router.push("/admin/login");
      }
    }
  }, [user, role, authLoading, router]);

  const fetchBlogs = async () => {
    setLoadingData(true);
    try {
      const q = query(collection(db, "blogs"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const items: BlogItem[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        items.push({
          id: doc.id,
          title: data.title || "",
          imageUrl: data.imageUrl || "",
          content: data.content || "",
          isActive: data.isActive !== undefined ? data.isActive : true,
        });
      });
      setBlogs(items);
    } catch (error) {
      console.error("Gagal mengambil data blog:", error);
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (user && role === "admin") {
      fetchBlogs();
    }
  }, [user, role]);

  // Fungsi Gaya Teks Dasar (Bold, Italic, Alignment, List)
  const execStyleCommand = (command: string, value: string = "") => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      editorRef.current.focus();
      handleEditorInput();
    }
  };

  // Manipulasi Elemen Blok Khusus (H1, H2, P) Secara Langsung di Node Pilihan
  const applyBlockFormat = (tag: string) => {
    if (!editorRef.current) return;
    
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    let targetNode = range.commonAncestorContainer;

    if (targetNode.nodeType === Node.TEXT_NODE) {
      targetNode = targetNode.parentNode!;
    }

    if (editorRef.current.contains(targetNode)) {
      const newElement = document.createElement(tag);
      newElement.className = tag === "h1" ? "text-2xl font-extrabold my-3 block text-stone-950" : tag === "h2" ? "text-xl font-bold my-2 block text-stone-900" : "text-sm my-1 block text-stone-700 leading-relaxed";
      
      if (range.toString().length > 0) {
        newElement.textContent = range.toString();
        range.deleteContents();
        range.insertNode(newElement);
      } else {
        if (targetNode === editorRef.current) {
          newElement.innerHTML = "<br>";
          editorRef.current.appendChild(newElement);
        } else {
          newElement.innerHTML = (targetNode as HTMLElement).innerHTML || "<br>";
          targetNode.parentNode?.replaceChild(newElement, targetNode);
        }
      }
    }
    
    editorRef.current.focus();
    handleEditorInput();
  };

  // -------------------------------------------------------------
  // 💾 PROSES SIMPAN: SweetAlert2 Konfirmasi & Toast Berhasil
  // -------------------------------------------------------------
  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();

    const htmlContent = editorRef.current?.innerHTML || "";

    if (!htmlContent.trim() || htmlContent === "<br>") {
      Swal.fire({
        icon: "warning",
        title: "Konten Kosong",
        text: "Isi artikel utama blog tidak boleh kosong.",
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });
      return;
    }

    const result = await Swal.fire({
      title: "Terbitkan Artikel?",
      text: "Pastikan seluruh susunan tata bahasa dan tautan gambar sudah sesuai.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#d97706",
      cancelButtonColor: "#78716c",
      confirmButtonText: "Ya, Terbitkan",
      cancelButtonText: "Batal",
      background: "#fafaf9",
      color: "#1c1917"
    });

    if (!result.isConfirmed) return;

    setSaving(true);
    try {
      const docRef = currentId ? doc(db, "blogs", currentId) : doc(collection(db, "blogs"));
      
      const payload = {
        title: title.trim(),
        imageUrl: imageUrl.trim(),
        content: htmlContent, 
        isActive,
        updatedAt: new Date(),
        ...(currentId ? {} : { createdAt: new Date() })
      };

      await setDoc(docRef, payload, { merge: true });

      Swal.fire({
        icon: "success",
        title: currentId ? "Artikel Diperbarui" : "Artikel Diterbitkan",
        text: currentId ? "Perubahan naskah artikel berhasil disimpan." : "Artikel baru siap diakses publik.",
        timer: 3000,
        confirmButtonColor: "#d97706",
        background: "#fafaf9"
      });

      resetForm();
      fetchBlogs();
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Gagal Menayangkan",
        text: "Terjadi gangguan transmisi data menuju database.",
        confirmButtonColor: "#78716c",
        background: "#fafaf9"
      });
    } finally {
      setSaving(false);
    }
  };

  // -------------------------------------------------------------
  // 🗑️ PROSES HAPUS: SweetAlert2 Destruktif Konfirmasi
  // -------------------------------------------------------------
  const handleDeleteBlog = async (id: string) => {
    const result = await Swal.fire({
      title: "Hapus Artikel?",
      text: "Artikel yang dihapus tidak dapat dipulihkan kembali ke umpan baca utama.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#78716c",
      confirmButtonText: "Ya, Hapus",
      cancelButtonText: "Batal",
      background: "#fafaf9"
    });

    if (!result.isConfirmed) return;

    try {
      await deleteDoc(doc(db, "blogs", id));
      
      Swal.fire({
        icon: "success",
        title: "Terhapus",
        text: "Artikel berhasil disingkirkan dari database.",
        timer: 2000,
        showConfirmButton: false,
        background: "#fafaf9"
      });

      fetchBlogs();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Aksi Gagal",
        text: "Gagal menghapus arsip data artikel.",
        confirmButtonColor: "#78716c",
        background: "#fafaf9"
      });
    }
  };

  // Switch Toggle Status Langsung Beri Feedback Toast Pojok Layar
  const handleToggleStatus = async (id: string, currentStatus: boolean) => {
    try {
      const docRef = doc(db, "blogs", id);
      await updateDoc(docRef, { isActive: !currentStatus });
      setBlogs(prev => prev.map(item => item.id === id ? { ...item, isActive: !currentStatus } : item));
      
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: `Artikel dialihkan ke ${!currentStatus ? "Aktif" : "Draft"}`,
        showConfirmButton: false,
        timer: 2000,
        background: "#fafaf9"
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditClick = (item: BlogItem) => {
    setCurrentId(item.id);
    setTitle(item.title);
    setImageUrl(item.imageUrl);
    setIsActive(item.isActive);
    setEditorHasContent(true);
    
    if (editorRef.current) {
      editorRef.current.innerHTML = item.content;
    }
    
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setCurrentId(null);
    setTitle("");
    setImageUrl("");
    setIsActive(true);
    setEditorHasContent(false);
    if (editorRef.current) {
      editorRef.current.innerHTML = "";
    }
  };

  const stripHtml = (html: string) => {
    return html.replace(/<[^>]*>?/gm, '');
  };

  if (authLoading || role === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-sm font-medium text-amber-700 tracking-wider animate-pulse">
          Loading Control Panel...
        </div>
      </div>
    );
  }

  if (!user || role !== "admin") return null;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800 flex flex-col lg:flex-row">
      <Sidebar />
      
      <main className="flex-1 w-full lg:ml-64 pt-20 pb-12 px-4 sm:px-6 lg:pt-8 lg:px-10 transition-all duration-300">
        <div className="max-w-6xl mx-auto space-y-6">
          
          {/* HEADER DASHBOARD */}
          <div className="border-b border-amber-200/30 pb-4">
            <h1 className="text-xl sm:text-2xl font-black text-stone-950 tracking-tight flex items-center">
              <svg className="w-5 h-5 mr-3 text-amber-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
              Articles & Blog Content Hub
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              Penyusunan artikel edukatif, wawasan industri, dan strategi optimasi publikasi konten guna mendongkrak visibilitas SEO korporat.
            </p>
          </div>

          {/* GRID UTAMA RESPONSIVE */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            
            {/* PANEL FORM INPUT ARTIKEL (Rich Editor) */}
            <form onSubmit={handleSaveBlog} className="xl:col-span-7 bg-white p-5 rounded-xl border border-amber-200/30 shadow-xs h-fit space-y-4">
              <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                <h3 className="font-bold text-xs uppercase tracking-wider text-stone-400">
                  {currentId ? "Mode Modifikasi Artikel" : "Gubah Lembar Berita"}
                </h3>
                {currentId && (
                  <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-medium">Active Edit</span>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">Judul Artikel</label>
                  <input 
                    type="text" 
                    required 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    placeholder="Masukkan judul menarik..."
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">URL Gambar Cover</label>
                  <input 
                    type="url" 
                    required 
                    value={imageUrl} 
                    onChange={(e) => setImageUrl(e.target.value)} 
                    placeholder="https://domain.com/banner-blog.jpg"
                    className="w-full px-3 py-2 border border-stone-200 rounded-lg bg-stone-50/50 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-amber-500 transition-colors" 
                  />
                </div>
              </div>

              {/* RICH TEXT WORD EDITOR */}
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-stone-600">Isi Naskah Artikel Konten</label>
                
                <div className="w-full border border-stone-200 rounded-lg overflow-hidden bg-stone-50/20 focus-within:border-amber-500/70 transition-all">
                  {/* Toolbar Kontrol Minimalis Modern */}
                  <div className="bg-stone-50 p-2 border-b border-stone-200/80 flex flex-wrap gap-1 items-center select-none">
                    <button type="button" onClick={() => execStyleCommand("bold")} className="p-1.5 px-3 text-xs font-black text-stone-800 hover:bg-amber-100/50 rounded transition-colors" title="Tebal">B</button>
                    <button type="button" onClick={() => execStyleCommand("italic")} className="p-1.5 px-3 text-xs italic text-stone-800 hover:bg-amber-100/50 rounded transition-colors" title="Miring">I</button>
                    
                    <div className="h-4 w-[1px] bg-stone-200 mx-1.5" />
                    
                    <button type="button" onClick={() => applyBlockFormat("h1")} className="p-1.5 px-2 text-[11px] font-extrabold text-stone-800 hover:bg-amber-100/50 rounded transition-colors" title="Heading 1">H1</button>
                    <button type="button" onClick={() => applyBlockFormat("h2")} className="p-1.5 px-2 text-[11px] font-bold text-stone-800 hover:bg-amber-100/50 rounded transition-colors" title="Heading 2">H2</button>
                    <button type="button" onClick={() => applyBlockFormat("p")} className="p-1.5 px-2 text-[11px] text-stone-800 hover:bg-amber-100/50 rounded transition-colors" title="Teks Normal">Paragraph</button>
                    
                    <div className="h-4 w-[1px] bg-stone-200 mx-1.5" />

                    {/* Perbaikan Utama Perilaku List Native (Dukungan penuh Enter tanpa merusak pohon DOM) */}
                    <button type="button" onClick={() => execStyleCommand("insertUnorderedList")} className="p-1.5 px-2.5 text-xs text-stone-700 hover:bg-amber-100/50 rounded transition-colors flex items-center" title="Bullet List">
                      <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg> List
                    </button>
                    <button type="button" onClick={() => execStyleCommand("insertOrderedList")} className="p-1.5 px-2.5 text-xs text-stone-700 hover:bg-amber-100/50 rounded transition-colors flex items-center" title="Numbered List">
                      <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 5.25h16.5m-16.5 4.5h16.5m-16.5 4.5h16.5m-16.5 4.5h16.5" /></svg> 1. List
                    </button>
                    
                    <div className="h-4 w-[1px] bg-stone-200 mx-1.5" />

                    <button type="button" onClick={() => execStyleCommand("justifyLeft")} className="p-1.5 text-xs text-stone-600 hover:bg-amber-100/50 rounded" title="Rata Kiri">Kiri</button>
                    <button type="button" onClick={() => execStyleCommand("justifyCenter")} className="p-1.5 text-xs text-stone-600 hover:bg-amber-100/50 rounded" title="Rata Tengah">Tengah</button>
                    <button type="button" onClick={() => execStyleCommand("justifyRight")} className="p-1.5 text-xs text-stone-600 hover:bg-amber-100/50 rounded" title="Rata Kanan">Kanan</button>
                  </div>

                  {/* Area Ketik Lembar Kerja Canvas */}
                  <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={handleEditorInput}
                    className="w-full min-h-[280px] max-h-[450px] p-4 focus:outline-none text-sm text-stone-900 bg-white overflow-y-auto leading-relaxed list-inside admin-editor-canvas"
                    style={{ minHeight: "280px" }}
                  />
                </div>
              </div>

              {/* TOGGLE SWITCH STATUS PUBLIKASI */}
              <div className="flex items-center justify-between bg-stone-50 border border-stone-100 p-3 rounded-lg w-full">
                <span className="text-xs font-medium text-stone-700">Publikasikan Konten ke Pembaca</span>
                <button
                  type="button"
                  onClick={() => setIsActive(!isActive)}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isActive ? "bg-amber-500" : "bg-stone-200"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      isActive ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-stone-100">
                {currentId && (
                  <button 
                    type="button" 
                    onClick={resetForm} 
                    className="px-4 py-2 border border-stone-200 text-stone-600 hover:bg-stone-50 rounded-lg text-xs font-bold transition-colors"
                  >
                    Batal
                  </button>
                )}
                <button 
                  type="submit" 
                  disabled={saving} 
                  className="px-5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all disabled:opacity-50"
                >
                  {saving ? "Memproses..." : currentId ? "Perbarui Artikel" : "Terbitkan Artikel"}
                </button>
              </div>
            </form>

            {/* TABEL LIST ARTIKEL DARI DATABASE */}
            <div className="xl:col-span-5 bg-white rounded-xl border border-amber-200/30 overflow-hidden shadow-xs h-fit">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[450px] xl:min-w-0">
                  <thead>
                    <tr className="bg-stone-50 text-stone-500 border-b border-stone-100 font-bold uppercase tracking-wider text-[10px]">
                      <th className="p-4">Sampul</th>
                      <th className="p-4">Informasi Artikel</th>
                      <th className="p-4 text-center">Status</th>
                      <th className="p-4 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {loadingData ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-stone-400 font-medium animate-pulse">
                          Sinkronisasi data master artikel...
                        </td>
                      </tr>
                    ) : blogs.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-stone-400 italic">
                          Belum ada jurnal berita yang tersimpan.
                        </td>
                      </tr>
                    ) : (
                      blogs.map((item) => (
                        <tr key={item.id} className="hover:bg-amber-50/20 transition-colors">
                          <td className="p-4 vertical-align-middle">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img 
                              src={item.imageUrl && item.imageUrl.trim() !== "" ? item.imageUrl : "https://placehold.co/150?text=No+Cover"} 
                              alt="cover" 
                              className="h-9 w-14 object-cover bg-stone-100 rounded border border-stone-200" 
                              onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/150?text=No+Cover'; }}
                            />
                          </td>
                          <td className="p-4 max-w-[180px]">
                            <div className="font-bold text-stone-900 truncate">{item.title}</div>
                            <div className="text-stone-400 text-[11px] truncate mt-0.5">{stripHtml(item.content)}</div>
                          </td>
                          <td className="p-4 text-center">
                            <button 
                              type="button" 
                              onClick={() => handleToggleStatus(item.id, item.isActive)} 
                              className={`px-3 py-0.5 text-[10px] font-bold rounded-full border transition-all ${
                                item.isActive 
                                  ? "bg-green-50 text-green-700 border-green-200/60" 
                                  : "bg-stone-100 text-stone-500 border-stone-200"
                              }`}
                            >
                              {item.isActive ? "Aktif" : "Draft"}
                            </button>
                          </td>
                          <td className="p-4 text-right space-x-3 font-semibold">
                            <button 
                              type="button" 
                              onClick={() => handleEditClick(item)} 
                              className="text-amber-600 hover:text-amber-800 transition-colors"
                            >
                              Edit
                            </button>
                            <button 
                              type="button" 
                              onClick={() => handleDeleteBlog(item.id)} 
                              className="text-stone-400 hover:text-red-600 transition-colors"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      </main>
      
      {/* GLOBAL CSS INJECTION - Menjamin gaya bawaan browser untuk List tetap konsisten dan rapi */}
      <style jsx global>{`
        .admin-editor-canvas ul {
          list-style-type: disc !important;
          margin-left: 1.25rem !important;
          margin-top: 0.5rem !important;
          margin-bottom: 0.5rem !important;
        }
        .admin-editor-canvas ol {
          list-style-type: decimal !important;
          margin-left: 1.25rem !important;
          margin-top: 0.5rem !important;
          margin-bottom: 0.5rem !important;
        }
        .admin-editor-canvas li {
          display: list-item !important;
          margin-bottom: 0.25rem !important;
        }
      `}</style>
    </div>
  );
}