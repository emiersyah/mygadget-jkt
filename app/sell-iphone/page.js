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

export default function SellIphonePage() {
  const [settings, setSettings] = useState(null);
  const [extraPhotos, setExtraPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  async function loadSettings() {
    const data = await getWebsiteSettings();
    setSettings(data);
  }

  useEffect(() => {
    loadSettings();
  }, []);

  function makeSellCode() {
    const date = new Date();

    const dateCode = `${String(date.getDate()).padStart(2, "0")}${String(
      date.getMonth() + 1
    ).padStart(2, "0")}${String(date.getFullYear()).slice(2)}`;

    const random = Math.floor(1000 + Math.random() * 9000);

    return `JUAL-${dateCode}-${random}`;
  }

  function cleanWhatsAppNumber(value) {
    let number = String(value || "").replace(/\D/g, "");

    if (number.startsWith("0")) {
      number = `62${number.slice(1)}`;
    }

    return number;
  }

  function addExtraPhoto() {
    setExtraPhotos((current) => [
      ...current,
      {
        id: Date.now() + Math.random(),
      },
    ]);
  }

  function removeExtraPhoto(id) {
    setExtraPhotos((current) => current.filter((item) => item.id !== id));
  }

  async function uploadFiles(files) {
    const urls = [];

    for (const file of files) {
      if (!file || file.size === 0) continue;

      const ext = file.name.split(".").pop();
      const fileName = `sell-iphone-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${ext}`;

      const { error } = await supabase.storage
        .from("sell-iphone-photos")
        .upload(fileName, file);

      if (error) {
        alert(error.message);
        continue;
      }

      const { data } = supabase.storage
        .from("sell-iphone-photos")
        .getPublicUrl(fileName);

      urls.push(data.publicUrl);
    }

    return urls;
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setSuccess("");

    const formData = new FormData(e.currentTarget);
    const kodeJual = makeSellCode();

    const namaCustomer = formData.get("nama_customer");
    const nomorWhatsapp = cleanWhatsAppNumber(formData.get("nomor_whatsapp"));

    const seri = formData.get("seri");
    const varian = formData.get("varian");
    const storage = formData.get("storage");
    const warna = formData.get("warna");
    const kondisiSingkat = formData.get("kondisi_singkat");
    const batteryHealth = formData.get("battery_health");
    const minusKendala = formData.get("minus_kendala");
    const kelengkapan = formData.get("kelengkapan");
    const requiredPhotoFields = [
      "foto_depan",
      "foto_belakang",
      "foto_sisi_kanan",
      "foto_sisi_kiri",
      "foto_atas",
      "foto_bawah",
      "foto_battery_health",
      "foto_about",
      "foto_minus",
    ];

    const requiredFiles = requiredPhotoFields
      .map((field) => formData.get(field))
      .filter((file) => file && file.size > 0);

    const extraFiles = formData
      .getAll("foto_tambahan")
      .filter((file) => file && file.size > 0);

    if (requiredFiles.length < requiredPhotoFields.length) {
      setLoading(false);
      alert("Lengkapi semua foto wajib iPhone terlebih dahulu.");
      return;
    }

    const fotoUrls = await uploadFiles([...requiredFiles, ...extraFiles]);

    const payload = {
      kode_jual: kodeJual,
      nama_customer: namaCustomer,
      nomor_whatsapp: nomorWhatsapp,
      status: "Pengajuan Masuk",

      seri,
      varian,
      storage,
      warna,
      kondisi_singkat: kondisiSingkat,
      battery_health: batteryHealth,
      minus_kendala: minusKendala,
      kelengkapan,
      foto_iphone_urls: fotoUrls,
    };

    const { error } = await supabase
      .from("sell_iphone_requests")
      .insert(payload);

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    setSuccess("Pengajuan penjualan iPhone berhasil dikirim.");

    const adminNumber = settings?.whatsapp_admin;

    if (adminNumber) {
      const message = encodeURIComponent(
        `Halo admin, saya mau mengajukan penjualan iPhone.

Kode Jual: ${kodeJual}
Nama: ${namaCustomer}
WhatsApp: ${nomorWhatsapp}

Data iPhone:
Seri: ${seri}
Varian: ${varian}
Storage: ${storage}
Warna: ${warna}
Battery Health: ${batteryHealth}
Kondisi: ${kondisiSingkat}
Minus/Kendala: ${minusKendala || "-"}
Kelengkapan: ${kelengkapan || "-"}

Mohon dibantu cek estimasi harga jualnya ya.`
      );

      window.open(`https://wa.me/${adminNumber}?text=${message}`, "_blank");
    }

    e.currentTarget.reset();
    setExtraPhotos([]);
  }

  return (
    <PublicLayout>
      <PublicContainer>
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-7 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="card">
            <span className="status status-green">Jual iPhoneMu</span>

            <h1 className="mt-5 text-4xl font-black leading-tight tracking-[-1.5px] md:text-5xl md:tracking-[-2px]">
              Ajukan Penjualan iPhone
            </h1>

            <p className="mt-5 text-base font-bold leading-8 text-gray-500">
              Isi data iPhone yang mau kamu jual. Admin akan mengecek kondisi
              unit, foto, kelengkapan, dan estimasi harga sebelum lanjut
              transaksi.
            </p>

            <div className="mt-7 rounded-[28px] border border-gray-200 bg-gray-50 p-5">
              <h2 className="text-2xl font-black">Terms & Condition</h2>

              <p className="mt-3 text-sm font-bold leading-7 text-gray-500">
                Sebelum mengajukan penjualan iPhone, baca dulu ketentuan agar
                proses pengecekan dan penawaran harga jelas.
              </p>

              {settings?.terms_selliphone_url ? (
  <a
    href={settings.terms_selliphone_url}
    target="_blank"
    rel="noreferrer"
    className="btn-secondary mt-5 inline-block"
  >
    Lihat Terms & Condition
  </a>
) : (
  <div className="mt-5 rounded-[18px] border border-yellow-200 bg-yellow-50 p-4 text-sm font-black text-yellow-800">
    Link Terms & Condition Jual iPhoneMu belum diatur admin.
  </div>
)}
            </div>
          </div>

          <form onSubmit={submit} className="card">
            <h2 className="text-2xl font-black">Form Jual iPhoneMu</h2>

            <p className="mt-2 text-sm font-bold text-gray-500">
              Data ini akan otomatis masuk ke dashboard admin Jual iPhoneMu.
            </p>

            {success && (
              <div className="mt-5 rounded-[18px] border border-green-200 bg-green-100 p-4 text-sm font-black text-green-800">
                {success}
              </div>
            )}

            <div className="mt-6">
              <h3 className="text-xl font-black">Data Customer</h3>

              <div className="mt-4 grid gap-5 md:grid-cols-2">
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
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-xl font-black">Data iPhone yang Mau Dijual</h3>

              <div className="mt-4 grid gap-5 md:grid-cols-2">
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
                  <input
                    className="input"
                    name="warna"
                    placeholder="Contoh: Sierra Blue"
                    required
                  />
                </div>

                <div>
                  <label className="label">Kondisi Singkat</label>
                  <select className="input" name="kondisi_singkat" required>
                    <option value="">Pilih kondisi</option>
                    <option>Mulus</option>
                    <option>Normal Pemakaian</option>
                    <option>Ada Minus Ringan</option>
                    <option>Ada Minus Berat</option>
                  </select>
                </div>

                <div>
                  <label className="label">Battery Health</label>
                  <input
                    className="input"
                    name="battery_health"
                    placeholder="Contoh: 86%"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="label">Minus / Kendala</label>
                  <textarea
                    className="input"
                    name="minus_kendala"
                    placeholder="Contoh: Face ID aman, kamera aman, body ada dent kecil."
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="label">Kelengkapan</label>
                  <textarea
                    className="input"
                    name="kelengkapan"
                    placeholder="Contoh: Unit only / Fullset box / Kabel / Nota."
                  />
                </div>

                <div className="md:col-span-2">
                  <h4 className="mb-4 text-lg font-black">Upload Foto iPhone</h4>

                  <div className="grid gap-5 md:grid-cols-2">
                    <FileInput name="foto_depan" label="Foto Depan" />
                    <FileInput name="foto_belakang" label="Foto Belakang" />
                    <FileInput
                      name="foto_sisi_kanan"
                      label="Foto Sisi Kanan"
                    />
                    <FileInput name="foto_sisi_kiri" label="Foto Sisi Kiri" />
                    <FileInput name="foto_atas" label="Foto Atas" />
                    <FileInput name="foto_bawah" label="Foto Bawah" />
                    <FileInput
                      name="foto_battery_health"
                      label="Foto Battery Health"
                    />
                    <FileInput name="foto_about" label="Foto Mengenai/About" />

                    <div className="md:col-span-2">
                      <FileInput
                        name="foto_minus"
                        label="Foto Minus / Kendala"
                      />
                    </div>
                  </div>

                  <div className="mt-6 rounded-[24px] border border-gray-200 bg-gray-50 p-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div>
                        <h4 className="text-lg font-black">Foto Tambahan</h4>
                        <p className="mt-1 text-xs font-bold text-gray-500">
                          Tambahkan foto lain kalau diperlukan.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={addExtraPhoto}
                        className="btn-secondary"
                      >
                        + Foto Tambahan
                      </button>
                    </div>

                    {extraPhotos.length > 0 && (
                      <div className="mt-5 grid gap-5">
                        {extraPhotos.map((photo, index) => (
                          <div
                            key={photo.id}
                            className="rounded-[22px] border border-gray-200 bg-white p-4"
                          >
                            <div className="mb-3 flex items-center justify-between gap-3">
                              <label className="label mb-0">
                                Foto Tambahan {index + 1}
                              </label>

                              <button
                                type="button"
                                onClick={() => removeExtraPhoto(photo.id)}
                                className="rounded-full bg-red-100 px-4 py-2 text-xs font-black text-red-700"
                              >
                                Hapus
                              </button>
                            </div>

                            <input
                              className="input"
                              type="file"
                              name="foto_tambahan"
                              accept="image/*"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-[24px] border border-gray-200 bg-gray-50 p-5">
              <label className="flex items-start gap-3 text-sm font-bold leading-7 text-gray-500">
                <input type="checkbox" required className="mt-1" />

                <span>
                  Saya sudah membaca dan menyetujui Terms & Condition Jual
                  iPhoneMu. Saya paham bahwa harga penawaran akan dikonfirmasi
                  kembali oleh admin setelah pengecekan.
                </span>
              </label>
            </div>

            <button className="btn-primary mt-6 w-full" disabled={loading}>
              {loading ? "Mengirim..." : "Ajukan Penjualan"}
            </button>
          </form>
        </div>
      </section>
      </PublicContainer>
    </PublicLayout>
  );
}

function FileInput({ name, label }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        className="input"
        type="file"
        name={name}
        accept="image/*"
        required
      />
    </div>
  );
}