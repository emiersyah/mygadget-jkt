"use client";

import { useEffect, useState } from "react";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import StatusBadge from "@/components/StatusBadge";
import { supabase } from "@/lib/supabaseClient";

export default function Page() {
  const [units, setUnits] = useState([]);
  const [details, setDetails] = useState([]);
  const [searchImei, setSearchImei] = useState("");
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [open, setOpen] = useState(false);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  async function loadDetails() {
    const { data, error } = await supabase
      .from("unit_details")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setDetails(data || []);
  }

  useEffect(() => {
    loadDetails();
  }, []);

  async function searchUnitByImei(e) {
    e.preventDefault();

    if (!searchImei.trim()) {
      alert("Masukkan IMEI terlebih dahulu.");
      return;
    }

    setLoadingData(true);
    setHasSearched(true);

    const { data, error } = await supabase
      .from("units")
      .select("*")
      .eq("imei", searchImei.trim())
      .order("created_at", { ascending: false });

    setLoadingData(false);

    if (error) {
      alert(error.message);
      return;
    }

    setUnits(data || []);
  }

  function showSuccess(message) {
    setSuccess(message);

    setTimeout(() => {
      setSuccess("");
    }, 2500);
  }

  function openForm(unit) {
    setSelectedUnit(unit);
    setOpen(true);
  }

  function closeForm() {
    setSelectedUnit(null);
    setOpen(false);
  }

  async function uploadFile(file, bucket = "unit-photos") {
    if (!file || file.size === 0) return null;

    const ext = file.name.split(".").pop();
    const fileName = `detail-unit-${Date.now()}-${Math.random()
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

  async function submitDetail(e) {
    e.preventDefault();

    if (!selectedUnit) {
      alert("Pilih unit terlebih dahulu.");
      return;
    }

    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const foto = formData.get("foto_url");
    const fotoUrl = await uploadFile(foto, "unit-photos");

    const payload = {
      kode_unit: selectedUnit.kode_unit,
      imei: selectedUnit.imei,

      seri: selectedUnit.seri,
      varian: selectedUnit.varian,
      storage: selectedUnit.storage,
      warna: selectedUnit.warna,

      battery_health: formData.get("battery_health"),
      kondisi_layar: formData.get("kondisi_layar"),
      kondisi_body: formData.get("kondisi_body"),
      kondisi_kamera: formData.get("kondisi_kamera"),
      kondisi_speaker: formData.get("kondisi_speaker"),
      kondisi_mic: formData.get("kondisi_mic"),
      kondisi_sinyal: formData.get("kondisi_sinyal"),
      face_id: formData.get("face_id"),
      status_pengecekan: formData.get("status_pengecekan"),
      minus: formData.get("minus"),
      kelengkapan: formData.get("kelengkapan"),
      catatan: formData.get("catatan"),
    };

    if (fotoUrl) {
      payload.foto_url = fotoUrl;
    }

    const { error } = await supabase.from("unit_details").insert(payload);

    if (error) {
      setLoading(false);
      alert(error.message);
      return;
    }

    await supabase
      .from("units")
      .update({
        detail_status: formData.get("status_pengecekan"),
      })
      .eq("id", selectedUnit.id);

    setLoading(false);

    showSuccess("Detail unit berhasil disimpan.");
    closeForm();
    loadDetails();

    const { data } = await supabase
      .from("units")
      .select("*")
      .eq("imei", searchImei.trim())
      .order("created_at", { ascending: false });

    setUnits(data || []);
  }

  function formatDate(value) {
    if (!value) return "-";

    return new Date(value).toLocaleString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function hasDetail(unit) {
    return details.some((detail) => detail.kode_unit === unit.kode_unit);
  }

  function getDetailStatus(unit) {
    const detail = details.find((item) => item.kode_unit === unit.kode_unit);
    return detail?.status_pengecekan || unit.detail_status || "Belum Lengkap";
  }

  return (
    <DrawerLayout type="employee" active="Detail Unit">
      <PageHeader
        title="Detail Unit"
        description="Cari unit berdasarkan IMEI, lalu pilih unit sesuai tanggal masuk untuk mengisi hasil pengecekan detail."
      />

      {success && (
        <div className="mb-6 rounded-[18px] border border-green-200 bg-green-100 p-4 text-sm font-black text-green-800">
          {success}
        </div>
      )}

      <div className="card">
        <h2 className="text-2xl font-black">Cari Unit Berdasarkan IMEI</h2>

        <p className="mt-2 text-sm font-bold leading-7 text-gray-500">
          Masukkan IMEI unit. Kalau ada IMEI yang sama lebih dari satu, semua
          unit akan muncul dan kamu bisa bedakan dari tanggal unit masuknya.
        </p>

        <form onSubmit={searchUnitByImei} className="mt-6 flex flex-col gap-3 md:flex-row">
          <input
            className="input"
            value={searchImei}
            onChange={(e) => setSearchImei(e.target.value)}
            placeholder="Masukkan IMEI unit"
          />

          <button className="btn-primary whitespace-nowrap" disabled={loadingData}>
            {loadingData ? "Mencari..." : "Cari IMEI"}
          </button>
        </form>
      </div>

      {hasSearched && (
        <div className="card mt-6">
          <div className="mb-5">
            <h2 className="text-2xl font-black">Hasil Pencarian</h2>

            <p className="mt-1 text-sm font-bold text-gray-500">
              IMEI: <span className="font-black text-gray-900">{searchImei}</span>
            </p>
          </div>

          {loadingData && (
            <div className="rounded-[22px] border border-gray-200 bg-gray-50 p-5 text-sm font-bold text-gray-500">
              Mencari unit...
            </div>
          )}

          {!loadingData && units.length === 0 && (
            <div className="rounded-[22px] border border-red-200 bg-red-50 p-5 text-sm font-black text-red-700">
              Tidak ada unit dengan IMEI tersebut.
            </div>
          )}

          {!loadingData && units.length > 0 && (
            <div className="grid gap-5">
              {units.map((unit, index) => (
                <div
                  key={unit.id}
                  className="rounded-[28px] border border-gray-200 bg-gray-50 p-5"
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-gray-500">
                          Unit #{index + 1}
                        </span>

                        <StatusBadge status={getDetailStatus(unit)} />
                      </div>

                      <h3 className="mt-4 text-2xl font-black text-gray-900">
                        {unit.seri || "-"} {unit.varian || ""}{" "}
                        {unit.storage || ""} {unit.warna || ""}
                      </h3>

                      <div className="mt-4 grid gap-3 text-sm font-bold text-gray-600 md:grid-cols-2">
                        <Info label="Kode Unit" value={unit.kode_unit} />
                        <Info label="IMEI" value={unit.imei} />
                        <Info
                          label="Tanggal Unit Masuk"
                          value={formatDate(unit.created_at)}
                        />
                        <Info
                          label="Sumber Unit"
                          value={unit.sumber_unit || "-"}
                        />
                      </div>

                      {hasDetail(unit) && (
                        <div className="mt-4 rounded-[18px] border border-yellow-200 bg-yellow-50 p-4 text-sm font-black text-yellow-800">
                          Unit ini sudah pernah diisi detail. Kamu tetap bisa
                          tambah detail lagi kalau memang perlu update.
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-col gap-3">
                      <button
                        type="button"
                        onClick={() => openForm(unit)}
                        className={hasDetail(unit) ? "btn-secondary" : "btn-primary"}
                      >
                        {hasDetail(unit) ? "Tambah Detail Lagi" : "Isi Detail"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal
        open={open}
        onClose={closeForm}
        title="Form Detail Unit"
        description="Isi hasil pengecekan teknis unit. Data harga dan profit tetap dikelola admin."
      >
        {selectedUnit && (
          <form onSubmit={submitDetail}>
            <div className="mb-6 rounded-[20px] bg-gray-100 p-4 text-sm font-bold leading-7 text-gray-700">
              <div>Kode Unit: {selectedUnit.kode_unit || "-"}</div>
              <div>IMEI: {selectedUnit.imei || "-"}</div>
              <div>Tanggal Masuk: {formatDate(selectedUnit.created_at)}</div>
              <div>
                Unit: {selectedUnit.seri || "-"} {selectedUnit.varian || ""}{" "}
                {selectedUnit.storage || ""} {selectedUnit.warna || ""}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="label">Battery Health</label>
                <input
                  name="battery_health"
                  type="number"
                  min="0"
                  max="100"
                  className="input"
                  placeholder="Contoh: 86"
                  required
                />
              </div>

              <div>
                <label className="label">Status Pengecekan</label>
                <select name="status_pengecekan" className="input" required>
                  <option>Lengkap</option>
                  <option>Perlu Servis</option>
                  <option>Belum Lengkap</option>
                </select>
              </div>

              <SelectField
                label="Kondisi Layar"
                name="kondisi_layar"
                options={[
                  "Normal",
                  "Baret Tipis",
                  "Retak",
                  "Ganti LCD",
                  "Bermasalah",
                ]}
              />

              <SelectField
                label="Kondisi Body"
                name="kondisi_body"
                options={[
                  "Mulus",
                  "Baret Tipis",
                  "Dent",
                  "Backdoor Pecah",
                  "Bermasalah",
                ]}
              />

              <SelectField
                label="Kondisi Kamera"
                name="kondisi_kamera"
                options={["Normal", "Debu", "Flek", "Blur", "Bermasalah"]}
              />

              <SelectField
                label="Kondisi Speaker"
                name="kondisi_speaker"
                options={["Normal", "Kecil", "Sember", "Mati"]}
              />

              <SelectField
                label="Kondisi Mic"
                name="kondisi_mic"
                options={["Normal", "Kecil", "Noise", "Mati"]}
              />

              <SelectField
                label="Kondisi Sinyal"
                name="kondisi_sinyal"
                options={[
                  "Normal",
                  "No Service",
                  "Sinyal Lemah",
                  "Bermasalah",
                ]}
              />

              <SelectField
                label="Face ID"
                name="face_id"
                options={["Normal", "Mati", "Tidak Ada"]}
              />

              <div>
                <label className="label">Foto Detail Unit</label>
                <input
                  name="foto_url"
                  type="file"
                  accept="image/*"
                  className="input"
                />
              </div>

              <div className="md:col-span-2">
                <label className="label">Minus</label>
                <textarea
                  name="minus"
                  className="input"
                  placeholder="Contoh: Face ID mati, kamera flek, body dent."
                />
              </div>

              <div className="md:col-span-2">
                <label className="label">Kelengkapan</label>
                <textarea
                  name="kelengkapan"
                  className="input"
                  placeholder="Contoh: Unit only / Fullset box / Kabel."
                />
              </div>

              <div className="md:col-span-2">
                <label className="label">Catatan</label>
                <textarea
                  name="catatan"
                  className="input"
                  placeholder="Catatan tambahan hasil pengecekan."
                />
              </div>
            </div>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                className="btn-secondary"
                onClick={closeForm}
              >
                Batal
              </button>

              <button className="btn-primary" disabled={loading}>
                {loading ? "Menyimpan..." : "Simpan Detail Unit"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </DrawerLayout>
  );
}

function SelectField({ label, name, options }) {
  return (
    <div>
      <label className="label">{label}</label>

      <select name={name} className="input" required>
        <option value="">Pilih {label}</option>

        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-[18px] border border-gray-200 bg-white p-4">
      <p className="text-xs font-black uppercase text-gray-400">{label}</p>
      <p className="mt-1 break-words font-black text-gray-900">
        {value || "-"}
      </p>
    </div>
  );
}