"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

const adminMenu = [
  ["Dashboard", "/admin"],
  ["Users", "/admin/users"],
  ["Customer", "/admin/customers"],
  ["Unit Masuk", "/admin/units/incoming"],
  ["Detail Unit", "/admin/units/details"],
  ["Unit Tersedia", "/admin/units/available"],
  ["Unit Terjual", "/admin/units/sold"],
  ["Pre-Order", "/admin/pre-orders"],
  ["Tuker Tambah", "/admin/trade-ins"],
  ["Jual iPhoneMu", "/admin/sell-iphone"],
  ["Riwayat Servis", "/admin/service-history"],
  ["Biaya Operasional", "/admin/operational-costs"],
  ["Profit", "/admin/profit"],
  ["Laporan", "/admin/reports"],
  ["Pengaturan Website", "/admin/website"],
  ["Log Aktivitas", "/admin/activity-logs"],
];

const employeeMenu = [
  ["Dashboard", "/employee"],
  ["Unit Masuk", "/employee/units/incoming"],
  ["Detail Unit", "/employee/units/details"],
  ["Riwayat Servis", "/employee/service-history"],
];

export default function DrawerLayout({ children, active = "", type = "admin" }) {
  const pathname = usePathname();
  const menu = type === "employee" ? employeeMenu : adminMenu;

  const [settings, setSettings] = useState({
    store_name: "mygadget.jkt",
    logo_url: "",
    banner_url: "",
  });

  async function loadSettings() {
    const { data, error } = await supabase
      .from("website_settings")
      .select("*")
      .order("updated_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("Gagal load website settings:", error);
      return;
    }

    if (data) {
      setSettings({
        store_name: data.store_name || "mygadget.jkt",
        logo_url: data.logo_url || "",
        banner_url: data.banner_url || "",
      });
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[280px] border-r border-gray-200 bg-white lg:block">
        <div className="flex h-full flex-col">
          <div className="border-b border-gray-200 p-6">
            <Link href={type === "employee" ? "/employee" : "/admin"} className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-black text-white">
                {settings.logo_url ? (
                  <img
                    src={settings.logo_url}
                    alt={settings.store_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-lg font-black">MG</span>
                )}
              </div>

              <div className="min-w-0">
                <h1 className="truncate text-lg font-black text-gray-900">
                  {settings.store_name}
                </h1>
                <p className="text-xs font-bold uppercase tracking-wide text-gray-400">
                  {type === "employee" ? "Employee Panel" : "Admin Panel"}
                </p>
              </div>
            </Link>
          </div>

          {settings.banner_url && (
            <div className="px-5 pt-5">
              <div className="h-24 overflow-hidden rounded-[24px] bg-gray-100">
                <img
                  src={settings.banner_url}
                  alt="Banner toko"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          <nav className="flex-1 overflow-y-auto p-4">
            <div className="grid gap-2">
              {menu.map(([label, href]) => {
                const isActive = active === label || pathname === href;

                return (
                  <Link
                    key={href}
                    href={href}
                    className={`rounded-2xl px-4 py-3 text-sm font-black transition ${
                      isActive
                        ? "bg-black text-white"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="border-t border-gray-200 p-4">
            <Link
              href="/login"
              className="block rounded-2xl bg-gray-100 px-4 py-3 text-center text-sm font-black text-gray-700 hover:bg-gray-200"
            >
              Logout
            </Link>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[280px]">
        <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-[1800px] items-center justify-between px-4 py-4 sm:px-6 lg:px-8 xl:px-10">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl bg-black text-white lg:hidden">
                {settings.logo_url ? (
                  <img
                    src={settings.logo_url}
                    alt={settings.store_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-black">MG</span>
                )}
              </div>

              <div>
                <p className="text-xs font-black uppercase tracking-wide text-gray-400">
                  {type === "employee" ? "Employee" : "Admin"}
                </p>
                <h2 className="text-lg font-black text-gray-900">
                  {settings.store_name}
                </h2>
              </div>
            </div>

            <Link
              href="/"
              target="_blank"
              className="rounded-2xl bg-black px-4 py-2 text-sm font-black text-white"
            >
              Lihat Website
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1800px] px-4 py-6 sm:px-6 lg:px-8 xl:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}