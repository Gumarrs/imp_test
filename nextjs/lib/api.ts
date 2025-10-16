// lib/api.ts
export const API_BASE_URL = "http://127.0.0.1:8000/api";

/* ======================================================
   🔐 AUTH UTIL — Helper untuk ambil & refresh token
====================================================== */

interface DecodedJWT {
  exp: number;
  [key: string]: any;
}

function decodeToken(token: string): DecodedJWT | null {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return true;
  return decoded.exp * 1000 < Date.now();
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = localStorage.getItem("refresh");
  if (!refresh) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });

    if (!res.ok) throw new Error("Failed to refresh token");
    const data = await res.json();

    localStorage.setItem("token", data.access);
    return data.access;
  } catch (error) {
    console.warn("Refresh token expired:", error);
    localStorage.removeItem("token");
    localStorage.removeItem("refresh");
    localStorage.removeItem("user");
    return null;
  }
}

/**
 * ✅ Ambil token yang valid (auto refresh kalau expired)
 */
export async function getValidToken(): Promise<string | null> {
  let token = localStorage.getItem("token");
  if (!token) return null;

  if (isTokenExpired(token)) {
    token = await refreshAccessToken();
  }

  return token;
}

/* ======================================================
   🔐 AUTHENTICATION
====================================================== */

export async function login(email: string, password: string) {
  const res = await fetch(`${API_BASE_URL}/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || data.message || "Login gagal");
  }

  if (!data.token || !data.user) {
    console.error("Response login tidak sesuai:", data);
    throw new Error("Token tidak ditemukan di response login");
  }

  // ✅ Simpan ke localStorage
  localStorage.setItem("token", data.token);
  if (data.refresh) localStorage.setItem("refresh", data.refresh);
  localStorage.setItem("user", JSON.stringify(data.user));

  return {
    token: data.token,
    refresh: data.refresh,
    user: data.user,
  };
}

export async function registerUser(name: string, email: string, password: string) {
  const res = await fetch(`${API_BASE_URL}/register/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  if (!res.ok) throw new Error("Gagal register");
  return res.json();
}

/* ======================================================
   📝 POSTS
====================================================== */

export async function getPosts(page: number = 1) {
  const res = await fetch(`${API_BASE_URL}/posts/?page=${page}`);
  if (!res.ok) throw new Error("Gagal memuat data post");

  const data = await res.json();

  const formatPost = (p: any) => ({
    ...p,
    image: p.image ? `${API_BASE_URL.replace("/api", "")}${p.image}` : null,
  });

  if (data.results) {
    return {
      count: data.count,
      next: data.next,
      previous: data.previous,
      results: data.results.map(formatPost),
    };
  }

  return data.map(formatPost);
}

export async function getPostDetail(id: number) {
  const res = await fetch(`${API_BASE_URL}/posts/${id}/`);
  if (!res.ok) throw new Error("Post tidak ditemukan");
  const data = await res.json();
  return {
    ...data,
    image: data.image ? `${API_BASE_URL.replace("/api", "")}${data.image}` : null,
  };
}

/**
 * ✅ Create post (FormData untuk upload gambar)
 */
export async function createPost(formData: FormData) {
  let token = await getValidToken();
  if (!token) throw new Error("Belum login atau token invalid");

  const res = await fetch(`${API_BASE_URL}/posts/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Gagal membuat post: ${errorText}`);
  }

  return res.json();
}

/**
 * ✅ Update post (PATCH supaya partial update)
 */
export async function updatePost(id: number, formData: FormData) {
  let token = await getValidToken();
  if (!token) throw new Error("Belum login atau token invalid");

  const res = await fetch(`${API_BASE_URL}/posts/${id}/`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  if (!res.ok) {
    const errorText = await res.text();
    console.error("Update gagal:", res.status, errorText);
    throw new Error(`Gagal mengupdate post (${res.status}): ${errorText}`);
  }

  return res.json();
}

/**
 * ✅ Delete post
 */
export async function deletePost(id: number) {
  let token = await getValidToken();
  if (!token) throw new Error("Belum login atau token invalid");

  const res = await fetch(`${API_BASE_URL}/posts/${id}/`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) throw new Error("Gagal menghapus post");
  return true;
}

