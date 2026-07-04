"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { getWebsiteSettings } from "@/lib/websiteSettings";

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
  ["Logout", "/login"],
];

const employeeMenu = [
  ["Dashboard", "/employee"],
  ["Unit Masuk", "/employee/units/incoming"],
  ["Detail Unit", "/employee/units/details"],
  ["Riwayat Servis", "/employee/service-history"],
  ["Logout", "/login"],
];

export default function DrawerLayout({ type = "admin", active, children }) {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(null);

  const menu = type === "employee" ? employeeMenu : adminMenu;
  const storeName = settings?.store_name || "mygadget.jkt";
  const panelName = type === "employee" ? "Employee Panel" : "Admin Panel";

  async function loadSettings() {
    const data = await getWebsiteSettings();
    setSettings(data);
  }

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 flex h-[72px] items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="btn-primary no-print"
            onClick={() => setOpen(true)}
          >
            <span className="inline-flex items-center gap-2">
              <Menu size={18} /> Menu
            </span>
          </button>

          <Link href={type === "employee" ? "/employee" : "/admin"} className="flex min-w-0 items-center gap-3">
            {settings?.logo_url ? (
              <img
                src={settings.logo_url}
                alt={storeName}
                className="h-11 w-11 shrink-0 rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black font-black text-white">
                MG
              </div>
            )}

            <div className="min-w-0">
              <strong className="block truncate font-black text-gray-900">
                {storeName}
              </strong>

              <p className="mt-1 hidden text-xs font-extrabold text-gray-400 sm:block">
                {panelName}
              </p>
            </div>
          </Link>
        </div>

        <strong className="shrink-0 text-sm font-black text-gray-500">
          {panelName}
        </strong>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/45 no-print"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-[60] h-screen w-[320px] max-w-[86vw] overflow-y-auto border-r border-gray-200 bg-white p-6 transition-transform no-print ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-7 flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            {settings?.logo_url ? (
              <img
                src={settings.logo_url}
                alt={storeName}
                className="h-12 w-12 shrink-0 rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-black text-sm font-black text-white">
                MG
              </div>
            )}

            <div className="min-w-0">
              <h2 className="truncate text-xl font-black">{storeName}</h2>

              <p className="mt-1 text-xs font-extrabold text-gray-500">
                {panelName}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn-secondary !px-3 !py-2"
            onClick={() => setOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="grid gap-2">
          {menu.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`rounded-2xl px-4 py-3 text-sm font-black ${
                active === label
                  ? "bg-black text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="mx-auto w-full max-w-[1800px] p-4 sm:p-6 lg:p-9">
        {children}
      </main>
    </>
  );
}