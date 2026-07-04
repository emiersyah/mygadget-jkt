"use client";

import { useEffect, useState } from "react";
import PublicLayout from "@/components/PublicLayout";
import { getWebsiteSettings } from "@/lib/websiteSettings";
import PublicContainer from "@/components/PublicContainer";

export default function AboutPage() {
  const [settings, setSettings] = useState(null);

  async function loadSettings() {
    const data = await getWebsiteSettings();
    setSettings(data);
  }

  useEffect(() => {
    loadSettings();
  }, []);

  const storeName = settings?.store_name || "mygadget.jkt";

  return (
    <PublicLayout>
      <PublicContainer>
      <section className="mx-auto w-full max-w-[1600px] px-4 py-10 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1180px]">
          <div className="card">
            {settings?.banner_url ? (
              <img
                src={settings.banner_url}
                alt={`${storeName} banner`}
                className="h-64 w-full rounded-[28px] object-cover md:h-72"
              />
            ) : (
              <div className="flex h-64 w-full items-center justify-center rounded-[28px] bg-gray-200 text-sm font-black text-gray-500 md:h-72">
                Foto / Banner Toko
              </div>
            )}

            <h1 className="mt-7 text-4xl font-black tracking-[-1.5px] text-gray-900">
              {storeName}
            </h1>

            <p className="mt-4 max-w-4xl text-sm font-bold leading-7 text-gray-500">
              {settings?.about_description ||
                "Jual iPhone second trusted, ready stock, pre-order, dan tuker tambah dengan proses yang simpel dan jelas."}
            </p>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="card">
              <h2 className="text-2xl font-black text-gray-900">
                {settings?.about_title || `Tentang ${storeName}`}
              </h2>

              <p className="mt-4 text-sm font-bold leading-7 text-gray-500">
                {settings?.about_vision ||
                  `${storeName} adalah toko iPhone second yang membantu customer mencari iPhone sesuai kebutuhan, mulai dari unit ready stock, pre-order, sampai tuker tambah.`}
              </p>
            </div>

            <div className="card">
              <h2 className="text-2xl font-black text-gray-900">
                Layanan Kami
              </h2>

              <div className="mt-5 grid gap-3 text-sm font-black text-gray-900">
                <p>Jual & Beli iPhone</p>
                <p>Pre-Order</p>
                <p>Tuker Tambah</p>
                <p>Jual iPhoneMu</p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="card">
              <h2 className="text-2xl font-black text-gray-900">
                Keunggulan
              </h2>

              <p className="mt-4 text-sm font-bold leading-7 text-gray-500">
                {settings?.about_highlights ||
                  "Unit dicek detail, foto jelas, transaksi aman, dan admin responsif."}
              </p>
            </div>

            <div className="card">
              <h2 className="text-2xl font-black text-gray-900">Kontak</h2>

              <div className="mt-4 grid gap-4 text-sm font-bold leading-7 text-gray-500">
                {settings?.whatsapp_admin ? (
                  <div>
                    <p className="text-xs font-black uppercase text-gray-400">
                      WhatsApp
                    </p>

                    <a
                      href={`https://wa.me/${settings.whatsapp_admin}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 block font-black text-gray-900 underline"
                    >
                      {settings.whatsapp_admin}
                    </a>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-black uppercase text-gray-400">
                      WhatsApp
                    </p>

                    <p className="mt-1">Belum diatur admin.</p>
                  </div>
                )}

                {settings?.instagram_url ? (
                  <div>
                    <p className="text-xs font-black uppercase text-gray-400">
                      Instagram
                    </p>

                    <a
                      href={settings.instagram_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 block font-black text-gray-900 underline"
                    >
                      {settings?.instagram_username || "Buka Instagram"}
                    </a>
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-black uppercase text-gray-400">
                      Instagram
                    </p>

                    <p className="mt-1">Belum diatur admin.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
      </PublicContainer>
    </PublicLayout>
  );
}