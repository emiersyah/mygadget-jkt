"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import PublicLayout from "@/components/PublicLayout";
import { supabase } from "@/lib/supabaseClient";
import { formatRupiah } from "@/lib/helpers";

export default function UnitsPage() {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("Semua");

  async function loadUnits() {
    setLoading(true);

    const { data, error } = await supabase
      .from("available_units")
      .select("*")
      .in("status", ["Tersedia", "Booked"])
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    setUnits(data || []);
    setLoading(false);
  }

  useEffect(() => {
    loadUnits();
  }, []);

  const filteredUnits = useMemo(() => {
    return units.filter((unit) => {
      const keyword = searchKeyword.toLowerCase();

      const matchKeyword =
        String(unit.seri || "").toLowerCase().includes(keyword) ||
        String(unit.varian || "").toLowerCase().includes(keyword) ||
        String(unit.storage || "").toLowerCase().includes(keyword) ||
        String(unit.warna || "").toLowerCase().includes(keyword);

      const matchStatus =
        selectedStatus === "Semua" || unit.status === selectedStatus;

      return matchKeyword && matchStatus;
    });
  }, [units, searchKeyword, selectedStatus]);

  return (
    <PublicLayout>
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="card">
          <span className="status status-green">Unit Ready</span>

          <h1 className="mt-5 text-5xl font-black leading-tight tracking-[-2px]">
            Unit iPhone Tersedia
          </h1>

          <p className="mt-4 max-w-3xl text-sm font-bold leading-7 text-gray-500">
            Pilih unit iPhone ready stock yang sudah dipublish oleh admin.
            Detail foto, harga, dan status unit akan mengikuti data terbaru dari
            admin.
          </p>

          <div className="mt-7 grid gap-4 md:grid-cols-[1fr_220px]">
            <input
              className="input"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Cari seri, varian, storage, atau warna"
            />

            <select
              className="input"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option>Semua</option>
              <option>Tersedia</option>
              <option>Booked</option>
            </select>
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="card">
              <p className="font-bold text-gray-500">Memuat unit...</p>
            </div>
          ) : filteredUnits.length === 0 ? (
            <div className="card">
              <div className="flex h-64 items-center justify-center rounded-[28px] bg-gray-200 font-black text-gray-500">
                Belum Ada Unit
              </div>

              <h2 className="mt-5 text-2xl font-black">
                Unit belum tersedia
              </h2>

              <p className="mt-2 text-sm font-bold leading-7 text-gray-500">
                Belum ada unit yang sesuai dengan filter atau pencarian kamu.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredUnits.map((unit) => (
                <Link
                  key={unit.id}
                  href={`/units/${unit.kode_unit}`}
                  className="card block transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {unit.foto_cover_url ? (
                    <img
                      src={unit.foto_cover_url}
                      alt={unit.kode_unit}
                      className="h-64 w-full rounded-[28px] object-cover"
                    />
                  ) : (
                    <div className="flex h-64 items-center justify-center rounded-[28px] bg-gray-200 font-black text-gray-500">
                      Foto Unit
                    </div>
                  )}

                  <div className="mt-5">
                    <span
                      className={
                        unit.status === "Tersedia"
                          ? "status status-green"
                          : "status status-yellow"
                      }
                    >
                      {unit.status || "Tersedia"}
                    </span>

                    <h2 className="mt-4 text-2xl font-black">
                      {unit.seri} {unit.varian} {unit.storage}{" "}
                      {unit.warna || ""}
                    </h2>

                    <p className="mt-2 text-sm font-bold text-gray-500">
                      Kode Unit: {unit.kode_unit || "-"}
                    </p>

                    <strong className="mt-3 block text-2xl font-black">
                      {formatRupiah(unit.harga_jual)}
                    </strong>

                    <p className="mt-4 text-sm font-black underline">
                      Lihat Detail
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}