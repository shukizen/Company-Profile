"use client";

import { useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  ExternalLink,
  FolderKanban,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { ConfirmDeleteModal } from "@/components/admin/confirm-delete-modal";
import type { CmsHomeProject } from "@/lib/cms";

interface ProjectsManagerProps {
  initialProjects: CmsHomeProject[];
}

interface ProjectFormState {
  id: number | null;
  title: string;
  category: string;
  badgeLabel: string;
  description: string;
  href: string;
  imageUrl: string;
  sortOrder: string;
}

const EMPTY_FORM: ProjectFormState = {
  id: null,
  title: "",
  category: "",
  badgeLabel: "",
  description: "",
  href: "https://",
  imageUrl: "",
  sortOrder: "",
};

export function ProjectsManager({ initialProjects }: ProjectsManagerProps) {
  const router = useRouter();
  const [projects, setProjects] = useState<CmsHomeProject[]>(initialProjects);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmDeleteProject, setConfirmDeleteProject] = useState<CmsHomeProject | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.badgeLabel.toLowerCase().includes(q),
    );
  }, [projects, search]);

  function openNewForm() {
    setForm(EMPTY_FORM);
    setFormOpen(true);
    setFeedback(null);
  }

  function openEditForm(project: CmsHomeProject) {
    setForm({
      id: project.id,
      title: project.title,
      category: project.category,
      badgeLabel: project.badgeLabel,
      description: project.description,
      href: project.href,
      imageUrl: project.imageUrl,
      sortOrder: String(project.sortOrder),
    });
    setFormOpen(true);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleImageUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setFeedback({ type: "error", text: data.error || "Gagal mengunggah gambar proyek." });
        return;
      }
      setForm((prev) => ({ ...prev, imageUrl: data.url! }));
      setFeedback({ type: "success", text: "Gambar preview proyek berhasil diunggah." });
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat mengunggah gambar." });
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    if (!form.title.trim() || !form.category.trim() || !form.description.trim() || !form.href.trim()) {
      setFeedback({ type: "error", text: "Judul, kategori, deskripsi, dan URL situs wajib diisi." });
      return;
    }

    const parsedOrder = Number.parseInt(form.sortOrder, 10);

    setSaving(true);
    try {
      const isEdit = form.id !== null;
      const endpoint = isEdit ? `/api/admin/projects/${form.id}` : "/api/admin/projects";
      const response = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          category: form.category.trim(),
          badgeLabel: form.badgeLabel.trim(),
          description: form.description.trim(),
          href: form.href.trim(),
          imageUrl: form.imageUrl.trim(),
          ...(isEdit && Number.isInteger(parsedOrder) ? { sortOrder: parsedOrder } : {}),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        project?: CmsHomeProject;
        error?: string;
      };
      if (!response.ok || !data.project) {
        setFeedback({ type: "error", text: data.error || "Gagal menyimpan proyek beranda." });
        return;
      }

      const saved = data.project;
      setProjects((prev) => {
        const next = isEdit
          ? prev.map((item) => (item.id === saved.id ? saved : item))
          : [...prev, saved];
        return next.sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
      });

      setForm(EMPTY_FORM);
      setFormOpen(false);
      setFeedback({
        type: "success",
        text: isEdit
          ? `Proyek "${saved.title}" diperbarui dan langsung aktif di carousel beranda.`
          : `Proyek "${saved.title}" ditambahkan ke carousel beranda.`,
      });
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menyimpan proyek." });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!confirmDeleteProject) return;
    const project = confirmDeleteProject;
    setFeedback(null);
    setDeletingId(project.id);
    try {
      const response = await fetch(`/api/admin/projects/${project.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setFeedback({ type: "error", text: data.error || "Gagal menghapus proyek." });
        return;
      }
      setProjects((prev) => prev.filter((item) => item.id !== project.id));
      if (form.id === project.id) {
        setForm(EMPTY_FORM);
        setFormOpen(false);
      }
      setFeedback({ type: "success", text: `Proyek "${project.title}" dihapus dari beranda.` });
      setConfirmDeleteProject(null);
      router.refresh();
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat menghapus proyek." });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <p className="adm-kicker">CAROUSEL BERANDA</p>
          <h1>Proyek &amp; Referensi Beranda</h1>
          <p className="adm-subtitle">
            Kelola kartu contoh website pada carousel section #projects di halaman utama. Urutan kartu mengikuti angka urutan dari kecil ke besar.
          </p>
        </div>
        <div className="adm-page-actions">
          <a href="/#projects" target="_blank" rel="noreferrer" className="adm-btn adm-btn-secondary">
            <span>Lihat di Beranda</span>
            <ExternalLink size={15} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="adm-btn adm-btn-primary"
            onClick={formOpen && form.id === null ? () => setFormOpen(false) : openNewForm}
          >
            {formOpen && form.id === null ? (
              <X size={16} aria-hidden="true" />
            ) : (
              <Plus size={16} aria-hidden="true" />
            )}
            <span>{formOpen && form.id === null ? "Tutup Form" : "Tambah Proyek"}</span>
          </button>
        </div>
      </div>

      {feedback ? (
        <div
          className={`adm-alert ${feedback.type === "error" ? "adm-alert-error" : "adm-alert-success"}`}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            className="adm-alert-close"
            aria-label="Tutup notifikasi"
            onClick={() => setFeedback(null)}
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {formOpen ? (
        <section className="adm-panel" aria-label="Form proyek beranda">
          <div className="adm-panel-head">
            <div>
              <h2>{form.id ? `Edit Proyek: ${form.title}` : "Tambah Proyek ke Carousel Beranda"}</h2>
              <p>Upload screenshot tampilan website atau masukkan URL gambar yang sudah ada.</p>
            </div>
          </div>

          <form className="adm-form-grid" onSubmit={handleSubmit}>
            <div className="adm-field">
              <label htmlFor="proj-title">Judul Kartu</label>
              <input
                id="proj-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Contoh: Inn Oasis: Website akomodasi"
              />
            </div>

            <div className="adm-field">
              <label htmlFor="proj-category">Kategori</label>
              <input
                id="proj-category"
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                placeholder="Contoh: AKOMODASI · RESERVASI"
              />
            </div>

            <div className="adm-field">
              <label htmlFor="proj-badge">Label di Gambar (Opsional)</label>
              <input
                id="proj-badge"
                type="text"
                value={form.badgeLabel}
                onChange={(e) => setForm((p) => ({ ...p, badgeLabel: e.target.value }))}
                placeholder="Contoh: WEBSITE REFERENSI · INN OASIS"
              />
            </div>

            <div className="adm-field">
              <label htmlFor="proj-href">URL Website</label>
              <input
                id="proj-href"
                type="url"
                required
                value={form.href}
                onChange={(e) => setForm((p) => ({ ...p, href: e.target.value }))}
                placeholder="https://contohwebsite.com"
              />
            </div>

            <div className="adm-field">
              <label htmlFor="proj-image">Gambar Preview (URL atau Upload)</label>
              <div className="adm-upload-row">
                <input
                  id="proj-image"
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  placeholder="/project-reference-...png atau upload"
                />
                <label className="adm-btn adm-btn-secondary adm-btn-sm adm-upload-label">
                  {uploading ? (
                    <Loader2 size={15} className="adm-spin" aria-hidden="true" />
                  ) : (
                    <ImagePlus size={15} aria-hidden="true" />
                  )}
                  <span>{uploading ? "Upload..." : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    hidden
                  />
                </label>
              </div>
            </div>

            {form.id !== null ? (
              <div className="adm-field">
                <label htmlFor="proj-order">Nomor Urut Tampil</label>
                <input
                  id="proj-order"
                  type="text"
                  inputMode="numeric"
                  value={form.sortOrder}
                  onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                />
              </div>
            ) : null}

            <div className="adm-field adm-field-full">
              <label htmlFor="proj-desc">Deskripsi Singkat</label>
              <textarea
                id="proj-desc"
                rows={2}
                required
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Penjelasan ringkas mengenai fitur atau pendekatan desain website..."
              />
            </div>

            <div className="adm-form-actions adm-field-full">
              <button type="submit" className="adm-btn adm-btn-primary" disabled={saving || uploading}>
                {saving ? (
                  <Loader2 size={16} className="adm-spin" aria-hidden="true" />
                ) : (
                  <Check size={16} aria-hidden="true" />
                )}
                <span>{saving ? "Menyimpan..." : form.id ? "Simpan Perubahan" : "Tambahkan ke Beranda"}</span>
              </button>
              <button
                type="button"
                className="adm-btn adm-btn-secondary"
                onClick={() => {
                  setFormOpen(false);
                  setForm(EMPTY_FORM);
                }}
              >
                Batal
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="adm-panel">
        <div className="adm-toolbar">
          <div>
            <h2>Daftar Proyek Beranda ({projects.length})</h2>
          </div>

          <div className="adm-search-box">
            <Search size={16} aria-hidden="true" />
            <label htmlFor="proj-search" className="sr-only">
              Cari proyek beranda
            </label>
            <input
              id="proj-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau kategori proyek..."
            />
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="adm-empty">
            <FolderKanban size={28} aria-hidden="true" />
            <h3>{projects.length === 0 ? "Belum ada proyek di beranda" : "Tidak ada proyek yang cocok"}</h3>
            <p>
              {projects.length === 0
                ? "Tambahkan proyek atau contoh website pertama untuk ditampilkan pada carousel beranda."
                : "Coba ubah kata kunci pencarian Anda."}
            </p>
          </div>
        ) : (
          <div className="adm-ref-grid">
            {filteredProjects.map((project) => (
              <article key={project.id} className="adm-ref-card">
                <div className="adm-ref-thumb">
                  {project.imageUrl ? (
                    <img src={project.imageUrl} alt={project.title} width={640} height={320} />
                  ) : (
                    <span className="adm-ref-thumb-empty">Tanpa gambar preview</span>
                  )}
                </div>
                <div className="adm-ref-body">
                  <span className="adm-ref-cat">
                    #{project.sortOrder} · {project.category}
                  </span>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <div className="adm-ref-foot">
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      className="adm-inline-link"
                    >
                      <span>Buka situs</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                    <div className="adm-ref-btns">
                      <button
                        type="button"
                        className="adm-btn adm-btn-secondary adm-btn-sm"
                        onClick={() => openEditForm(project)}
                      >
                        <Pencil size={14} aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="adm-btn adm-btn-danger-ghost adm-btn-sm"
                        disabled={deletingId === project.id}
                        onClick={() => setConfirmDeleteProject(project)}
                        aria-label={`Hapus ${project.title}`}
                      >
                        {deletingId === project.id ? (
                          <Loader2 size={14} className="adm-spin" aria-hidden="true" />
                        ) : (
                          <Trash2 size={14} aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <ConfirmDeleteModal
        open={confirmDeleteProject !== null}
        title="Hapus Proyek Beranda?"
        itemName={confirmDeleteProject?.title ?? ""}
        description="Proyek ini akan langsung dihapus dari carousel beranda (#projects) dan tidak dapat dikembalikan."
        confirmLabel="Hapus Proyek"
        busy={confirmDeleteProject !== null && deletingId === confirmDeleteProject.id}
        onCancel={() => setConfirmDeleteProject(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
