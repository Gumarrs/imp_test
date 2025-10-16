"use client";

import { useEffect, useState } from "react";
import { getPosts, deletePost } from "../../lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation"; // 

interface Post {
  id: number;
  title: string;
  content: string;
  author: { name: string };
  created_at: string;
  image?: string;
}

export default function PostsPage() {
   const router = useRouter(); // 🔹 Tambahan router
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

    // ✅ Proteksi login: cek token sebelum loadPosts
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/"); // kalau belum login → balik ke halaman login
      return;
    }
  }, [router]);

  // ✅ Ambil data dari backend berdasarkan page
  useEffect(() => {
    const loadPosts = async () => {
      try {
        setLoading(true);
        const data = await getPosts(page);

        if (data.results) {
          setPosts(data.results);
          setTotalPages(Math.ceil(data.count / 6)); // 6 per halaman
        } else {
          setPosts(data);
          setTotalPages(1);
        }
      } catch (err) {
        setError("Gagal memuat postingan 😢");
      } finally {
        setLoading(false);
      }
    };
    loadPosts();
  }, [page]);

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );

  if (error)
    return (
      <div className="text-center text-error font-medium mt-10">{error}</div>
    );

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">All Posts</h1>
        <Link href="/posts/new" className="btn btn-primary">
          + New Post
        </Link>
      </div>

      {/* Grid Posts */}
      {posts.length > 0 ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <div
                key={post.id}
                className="card bg-base-100 shadow-xl hover:shadow-2xl transition duration-300 border border-base-200"
              >
                {post.image && (
                  <figure className="relative">
                    <img
                      src={post.image.startsWith("http") ? post.image : `http://127.0.0.1:8000${post.image}`}
                      alt={post.title}
                      className="w-full h-56 object-cover rounded-t-xl"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent rounded-t-xl"></div>
                    <h3 className="absolute bottom-2 left-4 text-white text-lg font-semibold line-clamp-1">
                      {post.title}
                    </h3>
                  </figure>
                )}

                <div className="card-body">
                  {!post.image && (
                    <h2 className="card-title text-primary line-clamp-1">
                      <Link
                        href={`/posts/${post.id}`}
                        className="link link-hover"
                      >
                        {post.title}
                      </Link>
                    </h2>
                  )}

                  <p className="text-sm text-gray-500">
                    By {post.author?.name || "Anon"} •{" "}
                    {new Date(post.created_at).toLocaleString("id-ID")}
                  </p>
                  <p className="text-sm mt-2 line-clamp-3">
                    {post.content.slice(0, 200)}...
                  </p>

                  <div className="card-actions justify-between items-center mt-4">
                    <Link
                      href={`/posts/${post.id}`}
                      className="link link-primary text-sm"
                    >
                      Read More →
                    </Link>
                    <div className="flex gap-2">
                <Link href={`/posts/${post.id}/edit`} className="btn btn-sm btn-outline btn-info">
                  Edit
                </Link>
<button
  className="btn btn-sm btn-error text-white"
  onClick={async () => {
    if (confirm("Yakin ingin menghapus postingan ini?")) {
      const token = localStorage.getItem("token"); // ambil token dari localStorage
      if (!token) {
        alert("Kamu harus login untuk menghapus postingan.");
        return;
      }

      try {
        await deletePost(post.id); // panggil API
        setPosts(posts.filter((p) => p.id !== post.id)); // hapus dari state
        alert("Postingan berhasil dihapus ✅");
      } catch (err) {
        console.error(err);
        alert("Gagal menghapus postingan 😢");
      }
    }
  }}
>
  Delete
</button>

                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 🔹 Pagination Section */}
          <div className="join mt-10 flex justify-center flex-wrap gap-2">
            {/* Tombol Prev */}
            <button
              className={`join-item btn ${page === 1 ? "btn-disabled" : ""}`}
              onClick={() => page > 1 && setPage(page - 1)}
            >
              « Prev
            </button>

            {/* Nomor Halaman */}
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                className={`join-item btn ${
                  num === page ? "btn-primary" : "btn-ghost"
                }`}
                onClick={() => setPage(num)}
              >
                {num}
              </button>
            ))}

            {/* Tombol Next */}
            <button
              className={`join-item btn ${
                page === totalPages ? "btn-disabled" : ""
              }`}
              onClick={() => page < totalPages && setPage(page + 1)}
            >
              Next »
            </button>
          </div>
        </>
      ) : (
        <div className="text-center py-20">
          <p className="text-lg text-gray-500">Belum ada postingan.</p>
        </div>
      )}
    </div>
  );
}
