"use client";

import { useEffect, useState } from "react";
import { getPostDetail, deletePost } from "@/lib/api";
import { useParams, useRouter } from "next/navigation";

export default function PostDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ id?: number } | null>(null);
  const [token, setToken] = useState<string>("");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // ✅ Cek token & user login di localStorage
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");
      const storedToken = localStorage.getItem("token");

      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser));
        setToken(storedToken);
      }
    } catch (err) {
      console.error("Gagal baca user/token:", err);
    } finally {
      setIsCheckingAuth(false);
    }
  }, []);

  // ✅ Ambil detail post
  useEffect(() => {
    async function loadDetail() {
      try {
        const data = await getPostDetail(Number(id));
        setPost(data);
      } catch (err) {
        console.error(err);
        alert("Post tidak ditemukan 😢");
        router.push("/posts");
      } finally {
        setLoading(false);
      }
    }

    if (id) loadDetail();
  }, [id, router]);

  // 🚫 Cegah akses tanpa login (setelah auth dicek)
  useEffect(() => {
    if (!isCheckingAuth && !token) {
      alert("Silakan login terlebih dahulu 😅");
      router.push("/");
    }
  }, [isCheckingAuth, token, router]);

  // 🧹 Hapus post
  async function handleDelete() {
    if (!token) {
      alert("Kamu harus login untuk menghapus postingan!");
      router.push("/");
      return;
    }

    if (!confirm("Yakin ingin menghapus postingan ini?")) return;

    try {
      await deletePost(Number(id), token);
      alert("Post berhasil dihapus! ✅");
      router.push("/posts");
    } catch (err) {
      console.error(err);
      alert("Gagal menghapus post 😢");
    }
  }

  // ⏳ Loading state
  if (loading || isCheckingAuth) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (!post) {
    return <p className="text-center text-gray-500 mt-10">Post tidak ditemukan.</p>;
  }

  // 🧱 UI utama
  return (
    <div className="max-w-3xl mx-auto py-10">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-3xl font-bold">{post.title}</h1>

        {/* Tombol Edit & Hapus hanya tampil kalau user yang login adalah pemilik post */}
        {user?.id === post.user?.id && (
          <div className="flex gap-2">
            <button
              onClick={() => router.push(`/posts/${id}/edit`)}
              className="btn btn-outline btn-info btn-sm"
            >
              Edit
            </button>
            <button
              onClick={handleDelete}
              className="btn btn-error text-white btn-sm"
            >
              Hapus
            </button>
          </div>
        )}
      </div>

      <p className="text-gray-500 mb-4">
        {new Date(post.created_at).toLocaleString("id-ID")}
      </p>

      {post.image && (
        <img
          src={
            post.image.startsWith("http")
              ? post.image
              : `http://127.0.0.1:8000${post.image}`
          }
          alt={post.title}
          className="w-full h-96 object-cover rounded-xl mb-6"
        />
      )}

      <p className="text-lg leading-relaxed whitespace-pre-line">
        {post.content}
      </p>
    </div>
  );
}
