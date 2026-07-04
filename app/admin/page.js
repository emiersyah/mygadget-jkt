"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import { supabase } from "@/lib/supabaseClient";
import { formatRupiah } from "@/lib/helpers";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    units: 0,
    available: 0,
    sold: 0,
    preOrders: 0,
    tradeIns: 0,
    sellRequests: 0,
    services: 0,
    operationalCosts: 0,
    grossSales: 0,
    grossProfit: 0,
  });

  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadDashboard() {
    setLoading(true);

    const [
      unitsResult,
      availableResult,
      soldResult,
      preOrderResult,
      tradeInResult,
      sellRequestResult,
      serviceResult,
      costResult,
    ] = await Promise.all([
      supabase
        .from("units")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(5),

      supabase
        .from("available_units")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(5),

      supabase
        .from("sold_units")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(5),

      supabase
        .from("pre_orders")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(5),

      supabase
        .from("trade_ins")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(5),

      supabase
        .from("sell_iphone_requests")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(5),

      supabase
        .from("service_history")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(5),

      supabase
        .from("operational_costs")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    if (unitsResult.error) console.error(unitsResult.error);
    if (availableResult.error) console.error(availableResult.error);
    if (soldResult.error) console.error(soldResult.error);
    if (preOrderResult.error) console.error(preOrderResult.error);
    if (tradeInResult.error) console.error(tradeInResult.error);
    if (sellRequestResult.error) console.error(sellRequestResult.error);
    if (serviceResult.error) console.error(serviceResult.error);
    if (costResult.error) console.error(costResult.error);

    const soldRows = soldResult.data || [];
    const costRows = costResult.data || [];

    const grossSales = soldRows.reduce((total, item) => {
      return total + Number(item.harga_jual || 0);
    }, 0);

    const grossProfit = soldRows.reduce((total, item) => {
      return total + Number(item.profit || item.profit_bersih || 0);
    }, 0);

    const operationalCosts = costRows.reduce((total, item) => {
      return total + Number(item.jumlah || item.nominal || item.biaya || 0);
    }, 0);

    setStats({
      units: unitsResult.count || 0,
      available: availableResult.count || 0,
      sold: soldResult.count || 0,
      preOrders: preOrderResult.count || 0,
      tradeIns: tradeInResult.count || 0,
      sellRequests: sellRequestResult.count || 0,
      services: serviceResult.count || 0,
      operationalCosts,
      grossSales,
      grossProfit,
    });

    const activities = [
      ...(unitsResult.data || []).map((item) => ({
        id: `unit-${item.id}`,
        type: "Unit Masuk",
        title: item.kode_unit || item.imei || "-",
        description: `${item.seri || ""} ${item.varian || ""} ${item.storage || ""}`.trim(),
        created_at: item.created_at,
        href: "/admin/units/incoming",
      })),

      ...(preOrderResult.data || []).map((item) => ({
        id: `po-${item.id}`,
        type: "Pre-Order",
        title: item.kode_po || item.nama_customer || "-",
        description: `${item.seri || ""} ${item.varian || ""} ${item.storage || ""}`.trim(),
        created_at: item.created_at,
        href: "/admin/pre-orders",
      })),

      ...(tradeInResult.data || []).map((item) => ({
        id: `tt-${item.id}`,
        type: "Tuker Tambah",
        title: item.kode_tt || item.nama_customer || "-",
        description: `${item.seri_lama || ""} → ${item.seri_tujuan || ""}`.trim(),
        created_at: item.created_at,
        href: "/admin/trade-ins",
      })),

      ...(sellRequestResult.data || []).map((item) => ({
        id: `sell-${item.id}`,
        type: "Jual iPhoneMu",
        title: item.kode_jual || item.nama_customer || "-",
        description: `${item.seri || ""} ${item.varian || ""} ${item.storage || ""}`.trim(),
        created_at: item.created_at,
        href: "/admin/sell-iphone",
      })),

      ...(serviceResult.data || []).map((item) => ({
        id: `service-${item.id}`,
        type: "Riwayat Servis",
        title: item.kode_unit || item.imei || "-",
        description: item.jenis_servis || item.catatan || "-",
        created_at: item.created_at,
        href: "/admin/service-history",
      })),
    ]
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      .slice(0, 10);

    setRecentActivities(activities);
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
    <DrawerLayout active="Dashboard" type="admin">
      <PageHeader
        title="Dashboard Admin"
        description="Ringkasan data toko dari unit, transaksi, pengajuan customer, servis, dan operasional."
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Unit Masuk" value={loading ? "..." : stats.units} href="/admin/units/incoming" />
        <StatCard title="Unit Tersedia" value={loading ? "..." : stats.available} href="/admin/units/available" />
        <StatCard title="Unit Terjual" value={loading ? "..." : stats.sold} href="/admin/units/sold" />
        <StatCard title="Riwayat Servis" value={loading ? "..." : stats.services} href="/admin/service-history" />
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-3">
        <StatCard title="Pre-Order" value={loading ? "..." : stats.preOrders} href="/admin/pre-orders" />
        <StatCard title="Tuker Tambah" value={loading ? "..." : stats.tradeIns} href="/admin/trade-ins" />
        <StatCard title="Jual iPhoneMu" value={loading ? "..." : stats.sellRequests} href="/admin/sell-iphone" />
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-3">
        <MoneyCard title="Omzet Terbaca" value={loading ? "..." : formatRupiah(stats.grossSales)} />
        <MoneyCard title="Profit Terbaca" value={loading ? "..." : formatRupiah(stats.grossProfit)} />
        <MoneyCard title="Biaya Operasional" value={loading ? "..." : formatRupiah(stats.operationalCosts)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.7fr]">
        <div className="card">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-black">Aktivitas Terbaru</h2>
              <p className="mt-1 text-sm font-bold text-gray-500">
                Gabungan data terbaru dari unit, pengajuan customer, dan servis.
              </p>
            </div>

            <button type="button" onClick={loadDashboard} className="btn-secondary">
              Refresh
            </button>
          </div>

          <div className="mt-6 grid gap-3">
            {loading && (
              <div className="rounded-[22px] border border-gray-200 bg-gray-50 p-5 text-sm font-bold text-gray-500">
                Memuat aktivitas...
              </div>
            )}

            {!loading && recentActivities.length === 0 && (
              <div className="rounded-[22px] border border-gray-200 bg-gray-50 p-5 text-sm font-bold text-gray-500">
                Belum ada aktivitas.
              </div>
            )}

            {!loading &&
              recentActivities.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="rounded-[22px] border border-gray-200 bg-gray-50 p-5 transition hover:bg-gray-100"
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
                </Link>
              ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-2xl font-black">Akses Cepat</h2>

          <div className="mt-5 grid gap-3">
            <QuickLink href="/admin/units/incoming" title="Unit Masuk" desc="Kelola data unit yang masuk." />
            <QuickLink href="/admin/units/details" title="Detail Unit" desc="Lihat dan kelola hasil pengecekan." />
            <QuickLink href="/admin/units/available" title="Unit Tersedia" desc="Publish unit ke customer." />
            <QuickLink href="/admin/pre-orders" title="Pre-Order" desc="Cek pengajuan PO customer." />
            <QuickLink href="/admin/website" title="Pengaturan Website" desc="Ubah logo, nama toko, footer, T&C, dan kontak." />
          </div>
        </div>
      </div>
    </DrawerLayout>
  );
}

function StatCard({ title, value, href }) {
  return (
    <Link href={href} className="card block transition hover:-translate-y-1 hover:shadow-lg">
      <span className="text-xs font-black uppercase text-gray-500">{title}</span>
      <strong className="mt-3 block text-4xl font-black text-gray-900">{value}</strong>
      <p className="mt-3 text-sm font-bold text-gray-400">Klik untuk buka</p>
    </Link>
  );
}

function MoneyCard({ title, value }) {
  return (
    <div className="card">
      <span className="text-xs font-black uppercase text-gray-500">{title}</span>
      <strong className="mt-3 block text-2xl font-black text-gray-900">{value}</strong>
    </div>
  );
}

function QuickLink({ href, title, desc }) {
  return (
    <Link
      href={href}
      className="rounded-[24px] border border-gray-200 bg-gray-50 p-5 transition hover:bg-gray-100"
    >
      <h3 className="font-black text-gray-900">{title}</h3>
      <p className="mt-1 text-sm font-bold text-gray-500">{desc}</p>
    </Link>
  );
}
