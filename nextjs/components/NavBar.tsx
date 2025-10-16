"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import LogoutModal from "./LogoutModal";
import { getValidToken } from "@/lib/api"; // pakai helper dari api.ts

interface User {
  id: number;
  name: string;
  email: string;
}

export default function NavBar() {
  const [user, setUser] = useState<User | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  // 🔹 Load user + validasi token saat mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }

    // 🔹 Cek token masih valid atau tidak
    (async () => {
      const token = await getValidToken();
      if (!token) {
        console.warn("Token invalid atau expired — logout otomatis");
        handleLogout();
      }
    })();
  }, []);

  // 🔹 Fungsi logout
  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("refresh");
    }
    setUser(null);
    setIsModalOpen(false);
    router.push("/"); // redirect halus ke login page
  };

  return (
    <div className="navbar bg-base-100 border-b shadow-sm px-4">
      {/* Left: Logo */}
      <div className="flex-1">
        <Link href="/posts" className="btn btn-ghost normal-case text-xl">
          📰 IMP Blog
        </Link>
      </div>

      {/* Right: User section */}
      <div className="flex-none">
        {user ? (
          <div className="dropdown dropdown-end">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost btn-sm rounded-btn"
            >
              👤 {user.name}
            </div>
            <ul
              tabIndex={0}
              className="menu dropdown-content z-[1] p-2 shadow bg-base-100 rounded-box w-40 mt-2"
            >
              <li>
                <Link href="/posts/new">✍️ Buat Post</Link>
              </li>
              <li>
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="text-error"
                >
                  Logout
                </button>
              </li>
            </ul>

            {/* Modal Logout */}
            {isModalOpen && (
              <LogoutModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onConfirm={handleLogout}
              />
            )}
          </div>
        ) : (
          <Link href="/" className="btn btn-outline btn-sm">
            Login
          </Link>
        )}
      </div>
    </div>
  );
}
