"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import PublicLayout from "@/components/PublicLayout";
import { getWebsiteSettings } from "@/lib/websiteSettings";
import { supabase } from "@/lib/supabaseClient";
import { formatRupiah } from "@/lib/helpers";

export default function UnitDetailPage() {
  const params = useParams();
  const kode = params?.kode;

  const [settings, setSettings] = useState(null);
  const [unit, setUnit] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);

    const websiteData = await getWebsiteSettings();
    setSettings(websiteData);

    const { data, error } = await supabase
      .from("available_units")
      .select("*")
      .eq("kode_unit", kode)
      .in("status", ["Tersedia", "Booked"])
      .maybeSingle();

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    setUnit(data);
    setLoading(false);
  }

  useEffect(() => {
    if (kode) {
      loadData();
    }
  }, [kode]);

  function parsePhotos(value) {
    if (!value) return [];

    if (Array.isArray(value)) {
      return value;
    }

    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  const descriptionPhotos = parsePhotos(unit?.foto_deskripsi_urls);

  const whatsappText = encodeURIComponent(
    `Halo admin, saya mau tanya unit ${unit?.seri || ""} ${unit?.varian || ""} ${
      unit?.storage || ""
    } dengan kode ${unit?.kode_unit || ""}.`
  );

  const whatsappUrl = settings?.whatsapp_admin
    ? `https://wa.me/${settings.whatsapp_admin}?text=${whatsappText}`
    : "#";

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-6">
          <Link href="/units" className="text-sm font-black text-gray-500 underline">
            ← Kembali ke Unit Ready
          </Link>
        </div>

        {loading ? (
          <div className="card">
            <p className="font-bold text-gray-500">Memuat detail unit...</p>
          </div>
        ) : !unit ? (
          <div className="card">
            <div className="flex h-64 items-center justify-center rounded-[28px] bg-gray-200 font-black text-gray-500">
              Unit Tidak Ditemukan
            </div>

            <h1 className="mt-6 text-3xl font-black">
              Unit tidak tersedia
            </h1>

            <p className="mt-3 text-sm font-bold leading-7 text-gray-500">
              Unit ini mungkin sudah disembunyikan, terjual, atau tidak lagi
              tersedia untuk customer.
            </p>

            <Link href="/units" className="btn-primary mt-6 inline-block">
              Lihat Unit Lain
            </Link>
          </div>
        ) : (
          <>
            <div className="grid gap-7 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="card">
                {unit.foto_cover_url ? (
                  <img
                    src={unit.foto_cover_url}
                    alt={unit.kode_unit}
                    className="h-[420px] w-full rounded-[28px] object-cover"
                  />
                ) : (
                  <div className="flex h-[420px] items-center justify-center rounded-[28px] bg-gray-200 font-black text-gray-500">
                    Foto Unit
                  </div>
                )}

                {descriptionPhotos.length > 0 && (
                  <div className="mt-5 grid gap-4 md:grid-cols-3">
                    {descriptionPhotos.map((photo, index) => (
                      <a
                        key={`${photo}-${index}`}
                        href={photo}
                        target="_blank"
                        rel="noreferrer"
                        className="block"
                      >
                        <img
                          src={photo}
                          alt={`Foto unit ${index + 1}`}
                          className="h-36 w-full rounded-[22px] object-cover"
                        />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div className="card">
                <span
                  className={
                    unit.status === "Tersedia"
                      ? "status status-green"
                      : "status status-yellow"
                  }
                >
                  {unit.status || "Tersedia"}
                </span>

                <h1 className="mt-5 text-4xl font-black leading-tight tracking-[-1px]">
                  {unit.seri} {unit.varian} {unit.storage} {unit.warna || ""}
                </h1>

                <strong className="mt-4 block text-3xl font-black">
                  {formatRupiah(unit.harga_jual)}
                </strong>

                <div className="mt-6 rounded-[24px] border border-gray-200 bg-gray-50 p-5">
                  <p className="text-xs font-black uppercase text-gray-400">
                    Deskripsi Unit
                  </p>

                  <p className="mt-3 text-sm font-bold leading-7 text-gray-500">
                    {unit.deskripsi_unit ||
                      "Unit ini tersedia. Silakan hubungi admin untuk detail kondisi, kelengkapan, dan proses transaksi."}
                  </p>
                </div>

                <div className="mt-6 grid gap-3">
                  {settings?.whatsapp_admin ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-primary text-center"
                    >
                      Chat Admin
                    </a>
                  ) : (
                    <button className="btn-primary" disabled>
                      WhatsApp Belum Diatur
                    </button>
                  )}
                </div>

                <div className="mt-6 rounded-[24px] border border-gray-200 p-5">
                  <h2 className="font-black">Catatan</h2>

                  <p className="mt-2 text-sm font-bold leading-7 text-gray-500">
                    Harga dan ketersediaan unit dapat berubah sewaktu-waktu.
                    Pastikan konfirmasi ke admin sebelum transaksi.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 grid gap-6 lg:grid-cols-3">
              <InfoCard title="Status Unit" value={unit.status || "Tersedia"} />
              <InfoCard title="Storage" value={unit.storage || "-"} />
              <InfoCard title="Varian" value={unit.varian || "-"} />
            </div>
          </>
        )}
      </section>
    </PublicLayout>
  );
}

function InfoCard({ title, value }) {
  return (
    <div className="card">
      <p className="text-xs font-black uppercase text-gray-400">{title}</p>
      <h2 className="mt-3 text-2xl font-black">{value}</h2>
    </div>
  );
}