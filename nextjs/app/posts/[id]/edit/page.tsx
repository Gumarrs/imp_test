"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getPostDetail, updatePost } from "@/lib/api";

export default function EditPostPage() {
  const { id } = useParams();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [oldImage, setOldImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [user, setUser] = useState<{ id?: number } | null>(null);
  const [token, setToken] = useState<string>("");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // ✅ Cek auth di localStorage
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      const storedToken = localStorage.getItem("token");

      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser));
        setToken(storedToken);
      }
    } catch (err) {
      console.error("Gagal ambil user/token:", err);
    } finally {
      setIsCheckingAuth(false);
    }
  }, []);

  // 🚫 Redirect kalau belum login
  useEffect(() => {
    if (!isCheckingAuth && !token) {
      alert("Silakan login terlebih dahulu 😅");
      router.push("/");
    }
  }, [isCheckingAuth, token, router]);

  // ✅ Ambil data post detail
  useEffect(() => {
    async function loadData() {
      try {
        const data = await getPostDetail(Number(id));
        setTitle(data.title);
        setContent(data.content);
        setOldImage(
          data.image?.startsWith("http")
            ? data.image
            : data.image
            ? `http://127.0.0.1:8000${data.image}`
            : null
        );
      } catch (err) {
        console.error(err);
        alert("Post tidak ditemukan 😢");
        router.push("/posts");
      }
    }
    if (id) loadData();
  }, [id, router]);

  // 🧠 Jangan render form dulu sebelum auth dicek
  if (isCheckingAuth) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!token) {
      alert("Token tidak ditemukan. Silakan login ulang.");
      router.push("/");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("title", title);
      formData.append("content", content);
      if (image) formData.append("image", image);

      await updatePost(Number(id), formData, token);
      alert("Post berhasil diperbarui 🎉");
      router.push(`/posts/${id}`);
    } catch (err) {
      console.error(err);
      alert("Gagal memperbarui post 😢");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto py-10">
      <h1 className="text-2xl font-bold mb-4">Edit Post</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Judul"
          className="input input-bordered w-full"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Konten"
          className="textarea textarea-bordered w-full"
          rows={6}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        ></textarea>

        {oldImage && (
          <div className="mb-3">
            <p className="text-sm text-gray-500 mb-1">Gambar saat ini:</p>
            <img
              src={oldImage}
              alt="Gambar lama"
              className="w-full h-56 object-cover rounded-lg"
            />
          </div>
        )}

        <input
          type="file"
          accept="image/*"
          className="file-input file-input-bordered w-full"
          onChange={(e) => setImage(e.target.files?.[0] || null)}
        />

        <button
          type="submit"
          className="btn btn-success w-full"
          disabled={loading}
        >
          {loading ? "Menyimpan..." : "Update"}
        </button>
      </form>
    </div>
  );
}
