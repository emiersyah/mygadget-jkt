"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import { supabase } from "@/lib/supabaseClient";

export default function EmployeeDashboard() {
  const [stats, setStats] = useState({
    units: 0,
    details: 0,
    services: 0,
  });

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadDashboard() {
    setLoading(true);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayIso = today.toISOString();

    const [unitsResult, detailsResult, servicesResult] = await Promise.all([
      supabase
        .from("units")
        .select("*", { count: "exact" })
        .gte("created_at", todayIso)
        .order("created_at", { ascending: false }),

      supabase
        .from("unit_details")
        .select("*", { count: "exact" })
        .gte("created_at", todayIso)
        .order("created_at", { ascending: false }),

      supabase
        .from("service_history")
        .select("*", { count: "exact" })
        .gte("created_at", todayIso)
        .order("created_at", { ascending: false }),
    ]);

    if (unitsResult.error) console.error(unitsResult.error);
    if (detailsResult.error) console.error(detailsResult.error);
    if (servicesResult.error) console.error(servicesResult.error);

    setStats({
      units: unitsResult.count || 0,
      details: detailsResult.count || 0,
      services: servicesResult.count || 0,
    });

    const unitActivities = (unitsResult.data || []).slice(0, 3).map((item) => ({
      id: `unit-${item.id}`,
      type: "Unit Masuk",
      title: item.kode_unit || item.imei || "-",
      description: `${item.seri || ""} ${item.varian || ""} ${
        item.storage || ""
      }`.trim(),
      created_at: item.created_at,
    }));

    const detailActivities = (detailsResult.data || [])
      .slice(0, 3)
      .map((item) => ({
        id: `detail-${item.id}`,
        type: "Detail Unit",
        title: item.kode_unit || item.imei || "-",
        description: `BH ${item.battery_health || "-"} • ${
          item.kondisi_singkat || "Kondisi belum diisi"
        }`,
        created_at: item.created_at,
      }));

    const serviceActivities = (servicesResult.data || [])
      .slice(0, 3)
      .map((item) => ({
        id: `service-${item.id}`,
        type: "Riwayat Servis",
        title: item.kode_unit || item.imei || "-",
        description: item.jenis_servis || item.catatan || "-",
        created_at: item.created_at,
      }));

    const mergedActivities = [
      ...unitActivities,
      ...detailActivities,
      ...serviceActivities,
    ]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 8);

    setActivities(mergedActivities);
    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function formatDate(value) {
    if (!value) return "-";

    return new Date(value).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <DrawerLayout active="Dashboard" type="employee">
      <PageHeader
        title="Dashboard Karyawan"
        description="Ringkasan kerja karyawan hari ini."
      />

      <div className="grid gap-5 md:grid-cols-3">
        <StatCard
          title="Unit Masuk Hari Ini"
          value={loading ? "..." : stats.units}
          href="/employee/units/incoming"
        />

        <StatCard
          title="Detail Unit Hari Ini"
          value={loading ? "..." : stats.details}
          href="/employee/units/details"
        />

        <StatCard
          title="Riwayat Servis Hari Ini"
          value={loading ? "..." : stats.services}
          href="/employee/service-history"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.7fr]">
        <div className="card">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-black">Aktivitas Hari Ini</h2>
              <p className="mt-1 text-sm font-bold text-gray-500">
                Data terbaru dari unit masuk, detail unit, dan riwayat servis.
              </p>
            </div>

            <button
              type="button"
              onClick={loadDashboard}
              className="btn-secondary"
            >
              Refresh
            </button>
          </div>

          <div className="mt-6 grid gap-3">
            {loading && (
              <div className="rounded-[22px] border border-gray-200 bg-gray-50 p-5 text-sm font-bold text-gray-500">
                Memuat aktivitas...
              </div>
            )}

            {!loading && activities.length === 0 && (
              <div className="rounded-[22px] border border-gray-200 bg-gray-50 p-5 text-sm font-bold text-gray-500">
                Belum ada aktivitas hari ini.
              </div>
            )}

            {!loading &&
              activities.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[22px] border border-gray-200 bg-gray-50 p-5"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-gray-500">
                        {item.type}
                      </span>

                      <h3 className="mt-3 text-lg font-black text-gray-900">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-sm font-bold text-gray-500">
                        {item.description || "-"}
                      </p>
                    </div>

                    <p className="text-xs font-black text-gray-400">
                      {formatDate(item.created_at)}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-2xl font-black">Akses Cepat</h2>

          <div className="mt-5 grid gap-3">
            <Link
              href="/employee/units/incoming"
              className="rounded-[24px] border border-gray-200 bg-gray-50 p-5 transition hover:bg-gray-100"
            >
              <h3 className="font-black text-gray-900">Input Unit Masuk</h3>
              <p className="mt-1 text-sm font-bold text-gray-500">
                Tambahkan unit baru yang masuk ke toko.
              </p>
            </Link>

            <Link
              href="/employee/units/details"
              className="rounded-[24px] border border-gray-200 bg-gray-50 p-5 transition hover:bg-gray-100"
            >
              <h3 className="font-black text-gray-900">Lengkapi Detail Unit</h3>
              <p className="mt-1 text-sm font-bold text-gray-500">
                Cari unit berdasarkan IMEI lalu isi kondisi dan foto.
              </p>
            </Link>

            <Link
              href="/employee/service-history"
              className="rounded-[24px] border border-gray-200 bg-gray-50 p-5 transition hover:bg-gray-100"
            >
              <h3 className="font-black text-gray-900">Input Riwayat Servis</h3>
              <p className="mt-1 text-sm font-bold text-gray-500">
                Catat servis yang dilakukan pada unit.
              </p>
            </Link>
          </div>
        </div>
      </div>
    </DrawerLayout>
  );
}

function StatCard({ title, value, href }) {
  return (
    <Link href={href} className="card block transition hover:-translate-y-1">
      <span className="text-xs font-black uppercase text-gray-500">
        {title}
      </span>

      <strong className="mt-3 block text-4xl font-black text-gray-900">
        {value}
      </strong>

      <p className="mt-3 text-sm font-bold text-gray-400">Klik untuk buka</p>
    </Link>
  );
}