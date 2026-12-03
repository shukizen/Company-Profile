import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/login-form";
import { getAdminSession } from "@/lib/admin-session";

export const metadata: Metadata = {
  title: "Login Admin | JCPWebSolutions",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const params = await searchParams;
  const nextPath = typeof params.next === "string" ? params.next : undefined;

  return (
    <div className="adm-login-shell">
      <div className="adm-login-card">
        <div className="adm-login-brand">
          <Image src="/logo.png" alt="JCPWebSolutions" width={56} height={35} priority />
          <div>
            <p className="adm-login-kicker">PANEL ADMIN</p>
            <h1>
              <strong>JCP</strong>WebSolutions
            </h1>
          </div>
        </div>

        <p className="adm-login-desc">
          Masuk untuk mengelola lead konsultasi, daftar layanan dan referensi proyek, skema website, FAQ, serta pengaturan kontak.
        </p>

        <AdminLoginForm nextPath={nextPath} />

        <div className="adm-login-foot">
          <Link href="/" className="adm-back-link">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Kembali ke situs publik</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
