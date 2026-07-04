"use client";

import { useEffect, useMemo, useState } from "react";
import PublicLayout from "@/components/PublicLayout";
import { getWebsiteSettings } from "@/lib/websiteSettings";
import { supabase } from "@/lib/supabaseClient";
import { formatRupiah } from "@/lib/helpers";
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

export default function TradeInPage() {
  const [settings, setSettings] = useState(null);
  const [availableUnits, setAvailableUnits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const [tujuanType, setTujuanType] = useState("Unit Tersedia");
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [searchUnit, setSearchUnit] = useState("");
  const [warnaTujuanType, setWarnaTujuanType] = useState("Random");
  const [extraPhotos, setExtraPhotos] = useState([]);

  async function loadData() {
    const websiteData = await getWebsiteSettings();
    setSettings(websiteData);

    const { data, error } = await supabase
      .from("available_units")
      .select("*")
      .eq("status", "Tersedia")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setAvailableUnits(data || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredUnits = useMemo(() => {
    return availableUnits.filter((unit) => {
      const keyword = searchUnit.toLowerCase();

      return (
        String(unit.seri || "").toLowerCase().includes(keyword) ||
        String(unit.varian || "").toLowerCase().includes(keyword) ||
        String(unit.storage || "").toLowerCase().includes(keyword) ||
        String(unit.warna || "").toLowerCase().includes(keyword)
      );
    });
  }, [availableUnits, searchUnit]);

  function makeTTCode() {
    const date = new Date();

    const dateCode = `${String(date.getDate()).padStart(2, "0")}${String(
      date.getMonth() + 1
    ).padStart(2, "0")}${String(date.getFullYear()).slice(2)}`;

    const random = Math.floor(1000 + Math.random() * 9000);

    return `TT-${dateCode}-${random}`;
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
      const fileName = `trade-in-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${ext}`;

      const { error } = await supabase.storage
        .from("trade-in-photos")
        .upload(fileName, file);

      if (error) {
        alert(error.message);
        continue;
      }

      const { data } = supabase.storage
        .from("trade-in-photos")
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
    const kodeTT = makeTTCode();

    const namaCustomer = formData.get("nama_customer");
    const nomorWhatsapp = cleanWhatsAppNumber(formData.get("nomor_whatsapp"));

    const seriLama = formData.get("seri_lama");
    const varianLama = formData.get("varian_lama");
    const storageLama = formData.get("storage_lama");
    const warnaLama = formData.get("warna_lama");
    const kondisiSingkat = formData.get("kondisi_singkat");
    const batteryHealth = formData.get("battery_health");
    const minusKendala = formData.get("minus_kendala");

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
      alert("Lengkapi semua foto wajib iPhone lama terlebih dahulu.");
      return;
    }

    if (tujuanType === "Unit Tersedia" && !selectedUnit) {
      setLoading(false);
      alert("Pilih unit tujuan terlebih dahulu.");
      return;
    }

    const fotoUrls = await uploadFiles([...requiredFiles, ...extraFiles]);

    let tujuanPayload = {};

    if (tujuanType === "Unit Tersedia") {
      tujuanPayload = {
        tipe_tujuan: "Unit Tersedia",
        kode_unit_tujuan: selectedUnit.kode_unit,
        seri_tujuan: selectedUnit.seri,
        varian_tujuan: selectedUnit.varian,
        storage_tujuan: selectedUnit.storage,
        warna_tujuan: selectedUnit.warna || "",
        harga_unit_tujuan: Number(selectedUnit.harga_jual || 0),
      };
    } else {
      const seriTujuan = formData.get("seri_tujuan");
      const varianTujuan = formData.get("varian_tujuan");
      const storageTujuan = formData.get("storage_tujuan");
      const pilihanWarnaTujuan = formData.get("warna_tujuan_type");
      const requestWarnaTujuan = formData.get("request_warna_tujuan");

      const warnaTujuan =
        pilihanWarnaTujuan === "Request Warna"
          ? requestWarnaTujuan || "Request Warna"
          : "Random";

      tujuanPayload = {
        tipe_tujuan: "Pre-Order",
        kode_unit_tujuan: null,
        seri_tujuan: seriTujuan,
        varian_tujuan: varianTujuan,
        storage_tujuan: storageTujuan,
        warna_tujuan: warnaTujuan,
        harga_unit_tujuan: null,
      };
    }

    const payload = {
      kode_tt: kodeTT,
      nama_customer: namaCustomer,
      nomor_whatsapp: nomorWhatsapp,
      status: "Pengajuan Masuk",

      seri_lama: seriLama,
      varian_lama: varianLama,
      storage_lama: storageLama,
      warna_lama: warnaLama,
      kondisi_singkat: kondisiSingkat,
      battery_health: batteryHealth,
      minus_kendala: minusKendala,
      foto_iphone_lama_urls: fotoUrls,

      ...tujuanPayload,
    };

    const { error } = await supabase.from("trade_ins").insert(payload);

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    setSuccess("Pengajuan Tuker Tambah berhasil dikirim.");

    const adminNumber = settings?.whatsapp_admin;

    if (adminNumber) {
      const tujuanText =
        tujuanType === "Unit Tersedia"
          ? `${selectedUnit.seri} ${selectedUnit.varian} ${selectedUnit.storage} ${
              selectedUnit.warna || ""
            } - ${formatRupiah(selectedUnit.harga_jual)}`
          : `${payload.seri_tujuan} ${payload.varian_tujuan} ${payload.storage_tujuan} ${payload.warna_tujuan}`;

      const message = encodeURIComponent(
        `Halo admin, saya mau mengajukan Tuker Tambah.

Kode TT: ${kodeTT}
Nama: ${namaCustomer}
WhatsApp: ${nomorWhatsapp}

Data iPhone Lama:
Seri: ${seriLama}
Varian: ${varianLama}
Storage: ${storageLama}
Warna: ${warnaLama}
Battery Health: ${batteryHealth}
Kondisi: ${kondisiSingkat}
Minus/Kendala: ${minusKendala || "-"}

iPhone Tujuan:
Tipe Tujuan: ${tujuanType}
Unit Tujuan: ${tujuanText}

Mohon dibantu ya.`
      );

      window.open(`https://wa.me/${adminNumber}?text=${message}`, "_blank");
    }

    e.currentTarget.reset();
    setSelectedUnit(null);
    setTujuanType("Unit Tersedia");
    setWarnaTujuanType("Random");
    setExtraPhotos([]);
  }

  return (
    <PublicLayout>
      <PublicContainer>
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-7 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="card">
            <span className="status status-green">Tuker Tambah</span>

            <h1 className="mt-5 text-4xl font-black leading-tight tracking-[-1.5px] md:text-5xl md:tracking-[-2px]">
              Ajukan Tuker Tambah iPhone
            </h1>

            <p className="mt-5 text-base font-bold leading-8 text-gray-500">
              Isi data iPhone lama kamu, lalu pilih tujuan tuker tambah ke unit
              ready atau request lewat Pre-Order.
            </p>

            <div className="mt-7 rounded-[28px] border border-gray-200 bg-gray-50 p-5">
              <h2 className="text-2xl font-black">Terms & Condition</h2>

              <p className="mt-3 text-sm font-bold leading-7 text-gray-500">
                Sebelum mengajukan tuker tambah, baca ketentuan agar proses
                pengecekan dan negosiasi jelas dari awal.
              </p>

              {settings?.terms_tradein_url ? (
  <a
    href={settings.terms_tradein_url}
    target="_blank"
    rel="noreferrer"
    className="btn-secondary mt-5 inline-block"
  >
    Lihat Terms & Condition
  </a>
) : (
  <div className="mt-5 rounded-[18px] border border-yellow-200 bg-yellow-50 p-4 text-sm font-black text-yellow-800">
    Link Terms & Condition Tukar Tambah belum diatur admin.
  </div>
)}
            </div>
          </div>

          <form onSubmit={submit} className="card">
            <h2 className="text-2xl font-black">Form Tuker Tambah</h2>

            <p className="mt-2 text-sm font-bold text-gray-500">
              Data ini akan otomatis masuk ke dashboard admin Tuker Tambah.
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
              <h3 className="text-xl font-black">Data iPhone Lama</h3>

              <div className="mt-4 grid gap-5 md:grid-cols-2">
                <div>
                  <label className="label">Seri iPhone</label>
                  <select className="input" name="seri_lama" required>
                    <option value="">Pilih seri</option>
                    {seriesOptions.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label">Varian</label>
                  <select className="input" name="varian_lama" required>
                    <option value="">Pilih varian</option>
                    {varianOptions.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label">Storage</label>
                  <select className="input" name="storage_lama" required>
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
                    name="warna_lama"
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
                  <h4 className="mb-4 text-lg font-black">Foto iPhone Lama</h4>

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
                    <FileInput name="foto_about" label="Foto About" />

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

            <div className="mt-8">
              <h3 className="text-xl font-black">iPhone Tujuan</h3>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setTujuanType("Unit Tersedia");
                    setSelectedUnit(null);
                  }}
                  className={
                    tujuanType === "Unit Tersedia"
                      ? "rounded-[22px] bg-black px-5 py-4 text-sm font-black text-white"
                      : "rounded-[22px] border border-gray-200 bg-white px-5 py-4 text-sm font-black text-gray-700"
                  }
                >
                  Unit Tersedia
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setTujuanType("Pre-Order");
                    setSelectedUnit(null);
                  }}
                  className={
                    tujuanType === "Pre-Order"
                      ? "rounded-[22px] bg-black px-5 py-4 text-sm font-black text-white"
                      : "rounded-[22px] border border-gray-200 bg-white px-5 py-4 text-sm font-black text-gray-700"
                  }
                >
                  Pre-Order
                </button>
              </div>

              {tujuanType === "Unit Tersedia" && (
                <div className="mt-5 rounded-[28px] border border-gray-200 bg-gray-50 p-5">
                  <label className="label">Cari Unit Tersedia</label>

                  <input
                    className="input"
                    value={searchUnit}
                    onChange={(e) => setSearchUnit(e.target.value)}
                    placeholder="Cari seri, varian, storage, atau warna..."
                  />

                  <div className="mt-5 grid gap-4 md:grid-cols-2">
                    {filteredUnits.length === 0 && (
                      <div className="rounded-[24px] border border-gray-200 bg-white p-5 md:col-span-2">
                        <p className="font-bold text-gray-500">
                          Belum ada unit tersedia.
                        </p>
                      </div>
                    )}

                    {filteredUnits.map((unit) => {
                      const active = selectedUnit?.id === unit.id;

                      return (
                        <button
                          key={unit.id}
                          type="button"
                          onClick={() => setSelectedUnit(unit)}
                          className={
                            active
                              ? "rounded-[24px] border-2 border-black bg-white p-4 text-left"
                              : "rounded-[24px] border border-gray-200 bg-white p-4 text-left"
                          }
                        >
                          {unit.foto_cover_url ? (
                            <img
                              src={unit.foto_cover_url}
                              alt={unit.kode_unit}
                              className="h-40 w-full rounded-[20px] object-cover"
                            />
                          ) : (
                            <div className="flex h-40 items-center justify-center rounded-[20px] bg-gray-200 font-black text-gray-500">
                              Foto Unit
                            </div>
                          )}

                          <span
                            className={
                              active
                                ? "status status-green mt-4"
                                : "status status-yellow mt-4"
                            }
                          >
                            {active ? "Dipilih" : "Pilih Unit"}
                          </span>

                          <h4 className="mt-3 font-black">
                            {unit.seri} {unit.varian} {unit.storage}{" "}
                            {unit.warna || ""}
                          </h4>

                          <strong className="mt-2 block text-lg font-black">
                            {formatRupiah(unit.harga_jual)}
                          </strong>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {tujuanType === "Pre-Order" && (
                <div className="mt-5 rounded-[28px] border border-gray-200 bg-gray-50 p-5">
                  <h4 className="text-lg font-black">Form Pre-Order Tujuan</h4>

                  <div className="mt-4 grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="label">Seri iPhone</label>
                      <select className="input" name="seri_tujuan" required>
                        <option value="">Pilih seri</option>
                        {seriesOptions.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="label">Varian</label>
                      <select className="input" name="varian_tujuan" required>
                        <option value="">Pilih varian</option>
                        {varianOptions.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="label">Storage</label>
                      <select className="input" name="storage_tujuan" required>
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
                        name="warna_tujuan_type"
                        value={warnaTujuanType}
                        onChange={(e) => setWarnaTujuanType(e.target.value)}
                        required
                      >
                        <option>Random</option>
                        <option>Request Warna</option>
                      </select>
                    </div>

                    {warnaTujuanType === "Request Warna" && (
                      <div className="md:col-span-2">
                        <label className="label">Request Warna</label>
                        <input
                          className="input"
                          name="request_warna_tujuan"
                          placeholder="Contoh: Natural Titanium / Pink"
                          required
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 rounded-[24px] border border-gray-200 bg-gray-50 p-5">
              <label className="flex items-start gap-3 text-sm font-bold leading-7 text-gray-500">
                <input type="checkbox" required className="mt-1" />

                <span>
                  Saya sudah membaca dan menyetujui Terms & Condition Tuker
                  Tambah. Saya paham bahwa harga iPhone lama dan selisih tuker
                  tambah akan dikonfirmasi kembali oleh admin.
                </span>
              </label>
            </div>

            <button className="btn-primary mt-6 w-full" disabled={loading}>
              {loading ? "Mengirim..." : "Ajukan Tuker Tambah"}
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