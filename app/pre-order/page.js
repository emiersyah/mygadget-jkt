"use client";

import { useEffect, useState } from "react";
import PublicLayout from "@/components/PublicLayout";
import { getWebsiteSettings } from "@/lib/websiteSettings";
import { supabase } from "@/lib/supabaseClient";
import PublicContainer from "@/components/PublicContainer";

const seriesOptions = [
  "iPhone XR",
  "iPhone 11",
  "iPhone 12",
  "iPhone 13",
  "iPhone 14",
  "iPhone 15",
  "iPhone 16",
];

const varianOptions = ["Mini", "Basic", "Plus", "Pro", "Pro Max"];
const storageOptions = ["64GB", "128GB", "256GB", "512GB", "1TB"];

export default function PreOrderPage() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [warnaType, setWarnaType] = useState("Random");

  async function loadSettings() {
    const data = await getWebsiteSettings();
    setSettings(data);
  }

  useEffect(() => {
    loadSettings();
  }, []);

  function makePOCode() {
    const date = new Date();

    const dateCode = `${String(date.getDate()).padStart(2, "0")}${String(
      date.getMonth() + 1
    ).padStart(2, "0")}${String(date.getFullYear()).slice(2)}`;

    const random = Math.floor(1000 + Math.random() * 9000);

    return `PO-${dateCode}-${random}`;
  }

  function cleanWhatsAppNumber(value) {
    let number = String(value || "").replace(/\D/g, "");

    if (number.startsWith("0")) {
      number = `62${number.slice(1)}`;
    }

    return number;
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setSuccess("");

    const formData = new FormData(e.currentTarget);

    const kodePO = makePOCode();

    const namaCustomer = formData.get("nama_customer");
    const nomorWhatsapp = cleanWhatsAppNumber(formData.get("nomor_whatsapp"));
    const seri = formData.get("seri");
    const varian = formData.get("varian");
    const storage = formData.get("storage");
    const pilihanWarna = formData.get("warna_type");
    const requestWarna = formData.get("request_warna");

    const warna =
      pilihanWarna === "Request Warna"
        ? requestWarna || "Request Warna"
        : "Random";

    const payload = {
      kode_po: kodePO,
      nama_customer: namaCustomer,
      nomor_whatsapp: nomorWhatsapp,
      seri,
      varian,
      storage,
      warna,
      status: "Pengajuan Masuk",
    };

    const { error } = await supabase.from("pre_orders").insert(payload);

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    setSuccess("Pengajuan Pre-Order berhasil dikirim.");

    const adminNumber = settings?.whatsapp_admin;

    if (adminNumber) {
      const message = encodeURIComponent(
        `Halo admin, saya mau mengajukan Pre-Order iPhone.

Kode PO: ${kodePO}
Nama: ${namaCustomer}
WhatsApp: ${nomorWhatsapp}
Seri: ${seri}
Varian: ${varian}
Storage: ${storage}
Warna: ${warna}

Mohon dibantu ya.`
      );

      window.open(`https://wa.me/${adminNumber}?text=${message}`, "_blank");
    }

    e.currentTarget.reset();
    setWarnaType("Random");
  }

  return (
    <PublicLayout>
      <PublicContainer>
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-7 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="card">
            <span className="status status-green">Pre-Order</span>

            <h1 className="mt-5 text-4xl font-black leading-tight tracking-[-1.5px] md:text-5xl md:tracking-[-2px]">
              Ajukan Pre-Order iPhone
            </h1>

            <p className="mt-5 text-base font-bold leading-8 text-gray-500">
              Isi data iPhone yang kamu cari. Setelah form dikirim, pengajuan
              akan masuk ke admin dan bisa langsung lanjut konfirmasi lewat
              WhatsApp.
            </p>

            <div className="mt-7 rounded-[28px] border border-gray-200 bg-gray-50 p-5">
              <h2 className="text-2xl font-black">Terms & Condition</h2>

              <p className="mt-3 text-sm font-bold leading-7 text-gray-500">
                Sebelum mengajukan Pre-Order, baca dulu ketentuan agar proses
                transaksi jelas dari awal.
              </p>

              {settings?.terms_preorder_url ? (
  <a
    href={settings.terms_preorder_url}
    target="_blank"
    rel="noreferrer"
    className="btn-secondary mt-5 inline-block"
  >
    Lihat Terms & Condition
  </a>
) : (
  <div className="mt-5 rounded-[18px] border border-yellow-200 bg-yellow-50 p-4 text-sm font-black text-yellow-800">
    Link Terms & Condition Pre-Order belum diatur admin.
  </div>
)}
            </div>
          </div>

          <form onSubmit={submit} className="card">
            <h2 className="text-2xl font-black">Form Pre-Order</h2>

            <p className="mt-2 text-sm font-bold text-gray-500">
              Data ini akan otomatis masuk ke dashboard admin.
            </p>

            {success && (
              <div className="mt-5 rounded-[18px] border border-green-200 bg-green-100 p-4 text-sm font-black text-green-800">
                {success}
              </div>
            )}

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div>
                <label className="label">Nama</label>
                <input
                  className="input"
                  name="nama_customer"
                  placeholder="Nama kamu"
                  required
                />
              </div>

              <div>
                <label className="label">Nomor WhatsApp</label>
                <input
                  className="input"
                  name="nomor_whatsapp"
                  placeholder="Contoh: 08123456789"
                  required
                />
              </div>

              <div>
                <label className="label">Seri iPhone</label>
                <select className="input" name="seri" required>
                  <option value="">Pilih seri</option>
                  {seriesOptions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Varian</label>
                <select className="input" name="varian" required>
                  <option value="">Pilih varian</option>
                  {varianOptions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Storage</label>
                <select className="input" name="storage" required>
                  <option value="">Pilih storage</option>
                  {storageOptions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Warna</label>
                <select
                  className="input"
                  name="warna_type"
                  value={warnaType}
                  onChange={(e) => setWarnaType(e.target.value)}
                  required
                >
                  <option>Random</option>
                  <option>Request Warna</option>
                </select>
              </div>

              {warnaType === "Request Warna" && (
                <div className="md:col-span-2">
                  <label className="label">Request Warna</label>
                  <input
                    className="input"
                    name="request_warna"
                    placeholder="Contoh: Sierra Blue / Pink / Natural Titanium"
                    required
                  />
                </div>
              )}
            </div>

            <div className="mt-6 rounded-[24px] border border-gray-200 bg-gray-50 p-5">
              <label className="flex items-start gap-3 text-sm font-bold leading-7 text-gray-500">
                <input type="checkbox" required className="mt-1" />

                <span>
                  Saya sudah membaca dan menyetujui Terms & Condition
                  Pre-Order. Saya paham bahwa pengajuan ini belum otomatis deal
                  sampai dikonfirmasi oleh admin.
                </span>
              </label>
            </div>

            <button className="btn-primary mt-6 w-full" disabled={loading}>
              {loading ? "Mengirim..." : "Ajukan Pre-Order"}
            </button>
          </form>
        </div>
      </section>
      </PublicContainer>
    </PublicLayout>
  );
}