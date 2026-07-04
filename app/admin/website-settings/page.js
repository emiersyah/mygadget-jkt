"use client";

import { useEffect, useState } from "react";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import { supabase } from "@/lib/supabaseClient";

export default function Page() {
  const [setting, setSetting] = useState(null);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  async function loadSettings() {
    setLoadingData(true);

    const { data, error } = await supabase
      .from("website_settings")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error(error);
      setLoadingData(false);
      return;
    }

    setSetting(data);
    setLoadingData(false);
  }

  useEffect(() => {
    loadSettings();
  }, []);

  function showSuccess(message) {
    setSuccess(message);
    setTimeout(() => setSuccess(""), 2500);
  }

  async function uploadFile(file) {
    if (!file || file.size === 0) return null;

    const ext = file.name.split(".").pop();
    const fileName = `branding-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from("branding")
      .upload(fileName, file);

    if (error) {
      alert(error.message);
      return null;
    }

    const { data } = supabase.storage.from("branding").getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const payload = {
      store_name: formData.get("store_name"),

     instagram_username: formData.get("instagram_username"),
instagram_url: formData.get("instagram_url"),
whatsapp_admin: formData.get("whatsapp_admin"),

      about_title: formData.get("about_title"),
      about_description: formData.get("about_description"),
      about_vision: formData.get("about_vision"),
      about_highlights: formData.get("about_highlights"),

      terms_preorder_url: formData.get("terms_preorder_url"),
      terms_tradein_url: formData.get("terms_tradein_url"),
      terms_selliphone_url: formData.get("terms_selliphone_url"),

      footer_text: formData.get("footer_text"),
      copyright_text: formData.get("copyright_text"),

      updated_at: new Date().toISOString(),
    };

    const logoFile = formData.get("logo_url");
    const bannerFile = formData.get("banner_url");

    const logoUrl = await uploadFile(logoFile);
    const bannerUrl = await uploadFile(bannerFile);

    if (logoUrl) {
      payload.logo_url = logoUrl;
    }

    if (bannerUrl) {
      payload.banner_url = bannerUrl;
    }

    let error;

    if (setting?.id) {
      const result = await supabase
        .from("website_settings")
        .update(payload)
        .eq("id", setting.id);

      error = result.error;
    } else {
      const result = await supabase.from("website_settings").insert(payload);
      error = result.error;
    }

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    showSuccess("Pengaturan website berhasil disimpan.");
    loadSettings();
  }

  if (loadingData) {
    return (
      <DrawerLayout active="Pengaturan Website" type="admin">
        <PageHeader
          title="Pengaturan Website"
          description="Kelola pengaturan global website."
        />

        <div className="card">
          <p className="font-bold text-gray-500">Memuat pengaturan...</p>
        </div>
      </DrawerLayout>
    );
  }

  return (
    <DrawerLayout active="Pengaturan Website" type="admin">
      <PageHeader
        title="Pengaturan Website"
        description="Kelola branding, kontak, tentang kami, terms & condition, dan footer."
      />

      {success && (
        <div className="mb-6 rounded-[18px] border border-green-200 bg-green-100 p-4 text-sm font-black text-green-800">
          {success}
        </div>
      )}

      <form onSubmit={submit}>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="card">
              <h2 className="text-2xl font-black">Branding</h2>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div>
                  <label className="label">Nama Toko</label>
                  <input
                    className="input"
                    name="store_name"
                    defaultValue={setting?.store_name || "mygadget.jkt"}
                    placeholder="Contoh: mygadget.jkt"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="label">Logo Toko</label>

                  {setting?.logo_url && (
                    <div className="mb-4 rounded-[24px] border border-gray-200 bg-gray-50 p-4">
                      <p className="mb-3 text-sm font-black text-gray-500">
                        Logo sekarang:
                      </p>

                      <img
                        src={setting.logo_url}
                        alt="Logo toko"
                        className="h-24 w-24 rounded-2xl object-cover"
                      />
                    </div>
                  )}

                  <input
                    className="input"
                    type="file"
                    name="logo_url"
                    accept="image/*"
                  />

                  <p className="mt-2 text-xs font-bold text-gray-500">
                    Kalau tidak upload logo baru, logo lama tetap dipakai.
                  </p>
                </div>

                <div className="md:col-span-2">
                  <label className="label">Banner Toko</label>

                  {setting?.banner_url && (
                    <div className="mb-4 rounded-[24px] border border-gray-200 bg-gray-50 p-4">
                      <p className="mb-3 text-sm font-black text-gray-500">
                        Banner sekarang:
                      </p>

                      <img
                        src={setting.banner_url}
                        alt="Banner toko"
                        className="h-40 w-full rounded-2xl object-cover"
                      />
                    </div>
                  )}

                  <input
                    className="input"
                    type="file"
                    name="banner_url"
                    accept="image/*"
                  />

                  <p className="mt-2 text-xs font-bold text-gray-500">
                    Banner ini akan tampil di halaman Tentang Kami. Kalau tidak
                    upload banner baru, banner lama tetap dipakai.
                  </p>
                </div>
              </div>
            </div>

            <div className="card">
              <h2 className="text-2xl font-black">Kontak</h2>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                <div>
                  <label className="label">WhatsApp Admin</label>
                  <input
                    className="input"
                    name="whatsapp_admin"
                    defaultValue={setting?.whatsapp_admin || ""}
                    placeholder="Contoh: 6281298496783"
                    required
                  />
                </div>

               <div>
  <label className="label">Instagram Username</label>
  <input
    className="input"
    name="instagram_username"
    defaultValue={setting?.instagram_username || ""}
    placeholder="Contoh: @mygadget.jkt"
  />
</div>

<div>
  <label className="label">Instagram URL</label>
  <input
    className="input"
    name="instagram_url"
    defaultValue={setting?.instagram_url || ""}
    placeholder="https://instagram.com/..."
  />
</div>
              </div>
            </div>

            <div className="card">
              <h2 className="text-2xl font-black">Tentang Kami</h2>

              <div className="mt-6 grid gap-5">
                <div>
                  <label className="label">Judul Tentang Kami</label>
                  <input
                    className="input"
                    name="about_title"
                    defaultValue={setting?.about_title || "Tentang Kami"}
                    placeholder="Contoh: Tentang mygadget.jkt"
                  />
                </div>

                <div>
                  <label className="label">Deskripsi Tentang Kami</label>
                  <textarea
                    className="input"
                    name="about_description"
                    defaultValue={setting?.about_description || ""}
                    placeholder="Deskripsi singkat tentang toko."
                  />
                </div>

                <div>
                  <label className="label">Visi Singkat</label>
                  <textarea
                    className="input"
                    name="about_vision"
                    defaultValue={setting?.about_vision || ""}
                    placeholder="Visi atau tujuan toko."
                  />
                </div>

                <div>
                  <label className="label">Keunggulan Toko</label>
                  <textarea
                    className="input"
                    name="about_highlights"
                    defaultValue={setting?.about_highlights || ""}
                    placeholder="Contoh: Unit dicek detail, foto jelas, admin responsif."
                  />
                </div>
              </div>
            </div>

            <div className="card">
              <h2 className="text-2xl font-black">Terms & Condition</h2>

              <p className="mt-2 text-sm font-bold leading-7 text-gray-500">
                Masukkan link Google Drive berisi file Terms & Condition. Nanti
                tombol T&C di halaman customer akan membuka link ini.
              </p>

              <div className="mt-6 grid gap-5">
                <div>
                  <label className="label">File T&C Pre-Order</label>
                  <input
                    className="input"
                    name="terms_preorder_url"
                    defaultValue={setting?.terms_preorder_url || ""}
                    placeholder="https://drive.google.com/..."
                  />
                </div>

                <div>
                  <label className="label">File T&C Tuker Tambah</label>
                  <input
                    className="input"
                    name="terms_tradein_url"
                    defaultValue={setting?.terms_tradein_url || ""}
                    placeholder="https://drive.google.com/..."
                  />
                </div>

                <div>
                  <label className="label">File T&C Jual iPhoneMu</label>
                  <input
                    className="input"
                    name="terms_selliphone_url"
                    defaultValue={setting?.terms_selliphone_url || ""}
                    placeholder="https://drive.google.com/..."
                  />
                </div>
              </div>
            </div>

            <div className="card">
              <h2 className="text-2xl font-black">Footer</h2>

              <div className="mt-6 grid gap-5">
                <div>
                  <label className="label">Deskripsi Singkat Footer</label>
                  <textarea
                    className="input"
                    name="footer_text"
                    defaultValue={setting?.footer_text || ""}
                    placeholder="Contoh: iPhone second trusted, ready stock, PO, tuker tambah, dan jual iPhone."
                  />
                </div>

                <div>
                  <label className="label">Copyright</label>
                  <input
                    className="input"
                    name="copyright_text"
                    defaultValue={
                      setting?.copyright_text ||
                      "© 2026 mygadget.jkt. All rights reserved."
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card">
              <h2 className="text-2xl font-black">Preview</h2>

              <div className="mt-6 rounded-[28px] border border-gray-200 bg-gray-50 p-5">
                {setting?.banner_url ? (
                  <img
                    src={setting.banner_url}
                    alt="Banner toko"
                    className="h-36 w-full rounded-2xl object-cover"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center rounded-2xl bg-gray-200 text-sm font-black text-gray-500">
                    Banner Toko
                  </div>
                )}

                <div className="mt-5 flex items-center gap-4">
                  {setting?.logo_url ? (
                    <img
                      src={setting.logo_url}
                      alt="Logo toko"
                      className="h-16 w-16 rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-black text-xl font-black text-white">
                      MG
                    </div>
                  )}

                  <div>
                    <h3 className="text-2xl font-black">
                      {setting?.store_name || "mygadget.jkt"}
                    </h3>

                    <p className="mt-1 text-xs font-bold text-gray-400">
                      iPhone Online Store
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm font-bold leading-6 text-gray-500">
                  {setting?.footer_text ||
                    "Deskripsi singkat footer akan tampil di sini."}
                </p>

                {setting?.whatsapp_admin && (
                  <p className="mt-4 text-sm font-black text-gray-900">
                    WA: {setting.whatsapp_admin}
                  </p>
                )}

                {setting?.instagram_url && (
                  <p className="mt-2 text-sm font-black text-gray-900">
                    IG: {setting.instagram_url}
                  </p>
                )}
              </div>
            </div>

            <div className="sticky bottom-6">
              <button className="btn-primary w-full" disabled={loading}>
                {loading ? "Menyimpan..." : "Simpan Pengaturan"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </DrawerLayout>
  );
}
