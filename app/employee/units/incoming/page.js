"use client";

import { useState } from "react";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import { supabase } from "@/lib/supabaseClient";
import { makeCode } from "@/lib/helpers";

export default function Page() {
  const [open, setOpen] = useState(false);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState("");

  function openForm() {
    setOpen(true);
    getLocation();
  }

  function closeForm() {
    setOpen(false);
    setLocation(null);
    setLocationStatus("");
  }

  function showSuccess(message) {
    setSuccess(message);

    setTimeout(() => {
      setSuccess("");
    }, 2500);
  }

  function getLocation() {
    setLocationStatus("Mengambil lokasi...");

    if (!navigator.geolocation) {
      setLocationStatus("Browser tidak mendukung lokasi.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });

        setLocationStatus("Lokasi berhasil diambil.");
      },
      () => {
        setLocation(null);
        setLocationStatus(
          "Lokasi gagal diambil. Pastikan izin lokasi diaktifkan."
        );
      }
    );
  }

  async function uploadFile(file, bucket = "unit-photos") {
    if (!file || file.size === 0) return null;

    const ext = file.name.split(".").pop();
    const fileName = `unit-masuk-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file);

    if (error) {
      alert(error.message);
      return null;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function submitUnitMasuk(e) {
    e.preventDefault();
    setLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const foto = formData.get("foto_url");
    const fotoUrl = await uploadFile(foto, "unit-photos");

    const payload = {
      kode_unit: makeCode("MG"),

      seri: formData.get("seri"),
      varian: formData.get("varian"),
      storage: formData.get("storage"),
      warna: formData.get("warna"),
      imei: formData.get("imei"),
      sumber_unit: formData.get("sumber_unit"),
      catatan: formData.get("catatan"),

      status_internal: "Menunggu Pengecekan",
      detail_status: "Belum Lengkap",
    };

    if (fotoUrl) {
      payload.foto_url = fotoUrl;
    }

    if (location) {
      payload.lokasi_lat = location.lat;
      payload.lokasi_lng = location.lng;
    }

    const { error } = await supabase.from("units").insert(payload);

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    showSuccess("Unit masuk berhasil disimpan.");
    form.reset();
    closeForm();
  }

  return (
    <DrawerLayout type="employee" active="Unit Masuk">
      <PageHeader
        title="Unit Masuk"
        description="Input unit masuk. Kode unit, tanggal masuk, status, dan lokasi dibuat otomatis oleh sistem."
      />

      {success && (
        <div className="mb-6 rounded-[18px] border border-green-200 bg-green-100 p-4 text-sm font-black text-green-800">
          {success}
        </div>
      )}

      <button
        type="button"
        onClick={openForm}
        className="w-full rounded-[28px] bg-black px-8 py-6 text-center text-lg font-black text-white transition hover:-translate-y-1 hover:shadow-xl"
      >
        Input Unit Masuk
      </button>

      <Modal
        open={open}
        onClose={closeForm}
        title="Form Unit Masuk"
        description="Isi data dasar unit yang masuk. Kode unit dan tanggal masuk otomatis dari sistem."
      >
        <form onSubmit={submitUnitMasuk}>
          <div className="mb-5 rounded-[20px] bg-gray-100 p-4 text-sm font-black text-gray-700">
            {locationStatus || "Lokasi akan diambil otomatis saat form dibuka."}

            {location && (
              <div className="mt-2 text-xs font-bold text-gray-500">
                Lat: {location.lat}, Lng: {location.lng}
              </div>
            )}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="label">Seri iPhone</label>

              <select name="seri" className="input" required>
                <option value="">Pilih seri</option>
                <option>iPhone XR</option>
                <option>iPhone 11</option>
                <option>iPhone 12</option>
                <option>iPhone 13</option>
                <option>iPhone 14</option>
                <option>iPhone 15</option>
                <option>iPhone 16</option>
              </select>
            </div>

            <div>
              <label className="label">Varian</label>

              <select name="varian" className="input" required>
                <option value="">Pilih varian</option>
                <option>Mini</option>
                <option>Basic</option>
                <option>Plus</option>
                <option>Pro</option>
                <option>Pro Max</option>
              </select>
            </div>

            <div>
              <label className="label">Storage</label>

              <select name="storage" className="input" required>
                <option value="">Pilih storage</option>
                <option>64GB</option>
                <option>128GB</option>
                <option>256GB</option>
                <option>512GB</option>
                <option>1TB</option>
              </select>
            </div>

            <div>
              <label className="label">Warna</label>

              <input
                name="warna"
                className="input"
                placeholder="Contoh: Black / Blue / Natural Titanium"
                required
              />
            </div>

            <div>
              <label className="label">IMEI</label>

              <input
                name="imei"
                className="input"
                placeholder="Masukkan IMEI unit"
                required
              />
            </div>

            <div>
              <label className="label">Sumber Unit</label>

              <select name="sumber_unit" className="input" required>
                <option value="">Pilih sumber</option>
                <option>Supplier</option>
                <option>Seller</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="label">Catatan</label>

              <textarea
                name="catatan"
                className="input"
                placeholder="Catatan awal unit, contoh: unit masuk dari seller, belum dicek detail."
              />
            </div>

            <div className="md:col-span-2">
              <label className="label">Foto Awal Unit</label>

              <input
                name="foto_url"
                type="file"
                accept="image/*"
                className="input"
              />
            </div>
          </div>

          <div className="mt-7 flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={closeForm}>
              Batal
            </button>

            <button className="btn-primary" disabled={loading}>
              {loading ? "Menyimpan..." : "Simpan Unit Masuk"}
            </button>
          </div>
        </form>
      </Modal>
    </DrawerLayout>
  );
}