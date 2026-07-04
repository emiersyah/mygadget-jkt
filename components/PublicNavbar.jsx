"use client";

import Link from "next/link";
import { useState } from "react";

export default function PublicNavbar({ settings }) {
  const [open, setOpen] = useState(false);

  const storeName = settings?.store_name || "mygadget.jkt";

  const menus = [
    { label: "Home", href: "/" },
    { label: "Unit Tersedia", href: "/units" },
    { label: "Pre-Order", href: "/pre-order" },
    { label: "Tuker Tambah", href: "/trade-in" },
    { label: "Jual iPhoneMu", href: "/sell-iphone" },
    { label: "Tentang Kami", href: "/about" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
        <Link href="/" className="flex items-center gap-3">
          {settings?.logo_url ? (
            <img
              src={settings.logo_url}
              alt={storeName}
              className="h-11 w-11 rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black text-sm font-black text-white">
              MG
            </div>
          )}

          <div>
            <p className="text-lg font-black leading-none text-gray-900">
              {storeName}
            </p>

            <p className="mt-1 text-xs font-bold text-gray-400">
              iPhone Online Store
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 lg:flex">
          {menus.map((menu) => (
            <Link
              key={menu.href}
              href={menu.href}
              className="rounded-full px-4 py-2 text-sm font-black text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
            >
              {menu.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/login" className="btn-secondary">
            Login
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="rounded-2xl bg-gray-100 px-4 py-3 text-sm font-black text-gray-900 lg:hidden"
        >
          {open ? "Tutup" : "Menu"}
        </button>
      </div>

      {open && (
        <div className="border-t border-gray-200 bg-white px-4 py-4 lg:hidden">
          <div className="mx-auto grid w-full max-w-[1600px] gap-2 sm:px-2">
            {menus.map((menu) => (
              <Link
                key={menu.href}
                href={menu.href}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-sm font-black text-gray-700 hover:bg-gray-100"
              >
                {menu.label}
              </Link>
            ))}

            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="rounded-2xl bg-gray-100 px-4 py-3 text-center text-sm font-black text-blue-600"
            >
              Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}