"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";

interface LoginFormProps {
  nextPath?: string;
}

export function AdminLoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!username.trim() || !password) {
      setError("Masukkan username dan password admin.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error || "Login gagal. Periksa kembali kredensial Anda.");
        setSubmitting(false);
        return;
      }

      const target =
        nextPath && nextPath.startsWith("/admin") && nextPath !== "/admin/login"
          ? nextPath
          : "/admin";
      router.push(target);
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Silakan coba lagi.");
      setSubmitting(false);
    }
  }

  return (
    <form className="adm-login-form" onSubmit={handleSubmit} noValidate>
      {error ? (
        <div className="adm-alert adm-alert-error" role="alert">
          {error}
        </div>
      ) : null}

      <div className="adm-field">
        <label htmlFor="admin-username">Username</label>
        <input
          id="admin-username"
          name="username"
          type="text"
          autoComplete="username"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={submitting}
          placeholder="admin"
        />
      </div>

      <div className="adm-field">
        <label htmlFor="admin-password">Password</label>
        <div className="adm-password-wrap">
          <input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            placeholder="Masukkan password admin"
          />
          <button
            type="button"
            className="adm-password-toggle"
            aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
            onClick={() => setShowPassword((prev) => !prev)}
            disabled={submitting}
          >
            {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <button type="submit" className="adm-btn adm-btn-primary adm-btn-full" disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 size={17} className="adm-spin" aria-hidden="true" />
            <span>Memeriksa sesi...</span>
          </>
        ) : (
          <>
            <LockKeyhole size={17} aria-hidden="true" />
            <span>Masuk ke Panel Admin</span>
          </>
        )}
      </button>
    </form>
  );
}
