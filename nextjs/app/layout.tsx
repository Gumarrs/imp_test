import "./globals.css";
import NavBar from "../components/NavBar";

export const metadata = {
  title: "IMP Blog",
  description: "Next.js + DaisyUI + Django API",
};

// ✅ Buat wrapper agar komponen client (NavBar) bisa digunakan dengan aman
function ClientLayoutWrapper({ children }: { children: React.ReactNode }) {
  return <main className="flex-1 container mx-auto px-4 py-6">{children}</main>;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light">
      <body className="bg-base-200 text-base-content min-h-screen flex flex-col">
        {/* 🔹 Navbar tampil di semua halaman */}
        <NavBar />

        {/* 🔹 Wrapper untuk konten halaman */}
        <ClientLayoutWrapper>{children}</ClientLayoutWrapper>

        {/* 🔹 Footer global */}
        <footer className="footer footer-center bg-base-100 text-base-content p-4 border-t mt-auto">
          <aside>
            <p>© 2025 Assessment Agus</p>
          </aside>
        </footer>
      </body>
    </html>
  );
}
