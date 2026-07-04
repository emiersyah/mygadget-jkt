"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PublicLayout from "@/components/PublicLayout";
import { getWebsiteSettings } from "@/lib/websiteSettings";
import { supabase } from "@/lib/supabaseClient";
import { formatRupiah } from "@/lib/helpers";
import PublicContainer from "@/components/PublicContainer";

export default function HomePage() {
  const [settings, setSettings] = useState(null);
  const [highlightUnit, setHighlightUnit] = useState(null);

  async function loadData() {
    const websiteData = await getWebsiteSettings();
    setSettings(websiteData);

    const { data, error } = await supabase
      .from("available_units")
      .select("*")
      .in("status", ["Tersedia", "Booked"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error(error);
      return;
    }

    setHighlightUnit(data);
  }

  useEffect(() => {
    loadData();
  }, []);

  return (
    <PublicLayout>
      <PublicContainer>
      <section className="mx-auto grid max-w-7xl gap-7 px-6 py-10 lg:grid-cols-2">
        <div className="card">
          <span className="status status-green">
            Beli iPhone impianmu di {settings?.store_name || "mygadget.jkt"}
          </span>

          <h1 className="mt-5 text-5xl font-black leading-tight tracking-[-2px]">
            Upgrade iPhone Tanpa Ribet
          </h1>

          <p className="mt-5 text-base font-bold leading-8 text-gray-500">
            {settings?.footer_text ||
              "Cari iPhone ready stock, request unit impian lewat Pre-Order, atau tuker tambah iPhone lama kamu dengan proses yang simpel dan jelas."}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link className="btn-primary" href="/units">
              Unit Tersedia
            </Link>

            <Link className="btn-secondary" href="/pre-order">
              Pre-Order
            </Link>

            <Link className="btn-secondary" href="/trade-in">
              Tuker Tambah
            </Link>
          </div>
        </div>

        {highlightUnit ? (
          <Link
            href={`/units/${highlightUnit.kode_unit}`}
            className="card block transition hover:-translate-y-1 hover:shadow-lg"
          >
            {highlightUnit.foto_cover_url ? (
              <img
                src={highlightUnit.foto_cover_url}
                alt={highlightUnit.kode_unit}
                className="h-72 w-full rounded-[28px] object-cover"
              />
            ) : (
              <div className="flex h-72 items-center justify-center rounded-[28px] bg-gray-200 font-black text-gray-500">
                Highlight Unit Otomatis
              </div>
            )}

            <div className="mt-5">
              <span
                className={
                  highlightUnit.status === "Tersedia"
                    ? "status status-green"
                    : "status status-yellow"
                }
              >
                {highlightUnit.status || "Tersedia"}
              </span>

              <h2 className="mt-4 text-2xl font-black">
                {highlightUnit.seri} {highlightUnit.varian}{" "}
                {highlightUnit.storage} {highlightUnit.warna || ""}
              </h2>

              <strong className="mt-2 block text-2xl font-black">
                {formatRupiah(highlightUnit.harga_jual)}
              </strong>
            </div>
          </Link>
        ) : (
          <div className="card">
            <div className="flex h-72 items-center justify-center rounded-[28px] bg-gray-200 font-black text-gray-500">
              Highlight Unit Otomatis
            </div>

            <div className="mt-5">
              <span className="status status-green">Kosong</span>

              <h2 className="mt-4 text-2xl font-black">
                Belum ada unit yang ditampilkan
              </h2>

              <strong className="mt-2 block text-2xl font-black">Rp 0</strong>
            </div>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-10">
        <div className="card">
          <h2 className="text-2xl font-black">
            Layanan {settings?.store_name || "mygadget"}
          </h2>

          <p className="mt-2 text-sm font-bold text-gray-500">
            Pilih layanan yang sesuai dengan kebutuhan iPhone kamu.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Link
              href="/units"
              className="rounded-[24px] border border-gray-200 p-6 transition hover:bg-gray-50"
            >
              <h3 className="font-black">Jual & Beli iPhone</h3>

              <p className="mt-2 text-sm font-bold leading-6 text-gray-500">
                Beli iPhone ready stock atau lihat unit yang tersedia.
              </p>
            </Link>

            <Link
              href="/pre-order"
              className="rounded-[24px] border border-gray-200 p-6 transition hover:bg-gray-50"
            >
              <h3 className="font-black">Pre-Order</h3>

              <p className="mt-2 text-sm font-bold leading-6 text-gray-500">
                Request seri, varian, storage, dan warna.
              </p>
            </Link>

            <Link
              href="/trade-in"
              className="rounded-[24px] border border-gray-200 p-6 transition hover:bg-gray-50"
            >
              <h3 className="font-black">Tuker Tambah</h3>

              <p className="mt-2 text-sm font-bold leading-6 text-gray-500">
                Tuker tambah iPhone lama ke unit pilihan.
              </p>
            </Link>
          </div>
        </div>
      </section>
      </PublicContainer>
    </PublicLayout>
  );
}