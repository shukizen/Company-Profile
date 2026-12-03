"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Briefcase,
  ExternalLink,
  FolderKanban,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";

interface AdminShellProps {
  username: string;
  newLeadCount: number;
  children: ReactNode;
}

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/leads", label: "Lead Konsultasi", icon: Inbox, exact: false, showBadge: true },
  { href: "/admin/projects", label: "Proyek Beranda", icon: FolderKanban, exact: false },
  { href: "/admin/services", label: "Layanan & Referensi", icon: Briefcase, exact: false },
  { href: "/admin/packages", label: "Skema & FAQ", icon: HelpCircle, exact: false },
  { href: "/admin/settings", label: "Pengaturan Bisnis", icon: Settings, exact: false },
] as const;

export function AdminShell({ username, newLeadCount, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  return (
    <div className="adm-layout">
      {sidebarOpen ? (
        <button
          type="button"
          className="adm-backdrop"
          aria-label="Tutup menu samping"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <aside className={`adm-sidebar${sidebarOpen ? " is-open" : ""}`} aria-label="Navigasi admin">
        <div className="adm-sidebar-head">
          <Link href="/admin" className="adm-brand">
            <Image src="/logo.png" alt="JCPWebSolutions" width={46} height={29} />
            <span className="adm-brand-text">
              <strong>JCP</strong>Admin
            </span>
          </Link>
          <button
            type="button"
            className="adm-sidebar-close"
            aria-label="Tutup navigasi"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="adm-nav" aria-label="Menu utama admin">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`adm-nav-link${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
                {"showBadge" in item && item.showBadge && newLeadCount > 0 ? (
                  <span className="adm-nav-badge" aria-label={`${newLeadCount} lead baru`}>
                    {newLeadCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="adm-sidebar-foot">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="adm-nav-link adm-nav-subtle"
          >
            <ExternalLink size={17} aria-hidden="true" />
            <span>Buka Website Publik</span>
          </a>

          <div className="adm-user-box">
            <div className="adm-user-meta">
              <span className="adm-user-avatar" aria-hidden="true">
                {username.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <p className="adm-user-name">{username}</p>
                <p className="adm-user-role">Administrator</p>
              </div>
            </div>
            <button
              type="button"
              className="adm-logout-btn"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Keluar dari admin"
              title="Keluar"
            >
              <LogOut size={16} aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="adm-content-col">
        <header className="adm-topbar">
          <button
            type="button"
            className="adm-menu-btn"
            aria-label="Buka menu navigasi"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} aria-hidden="true" />
            <span>Menu</span>
          </button>
          <span className="adm-topbar-title">Panel Admin JCPWebSolutions</span>
          <a href="/" target="_blank" rel="noreferrer" className="adm-topbar-link">
            <span>Lihat Web</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </header>

        <main className="adm-main" id="admin-main">
          {children}
        </main>
      </div>
    </div>
  );
}
