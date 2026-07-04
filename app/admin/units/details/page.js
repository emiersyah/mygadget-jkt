"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import StatusBadge from "@/components/StatusBadge";
import { supabase } from "@/lib/supabaseClient";

const conditionFields = [
  {
    label: "Kondisi Fisik",
    name: "kondisi_fisik",
    options: ["Aman", "Ada Minus", "Perlu Dicek"],
  },
  {
    label: "Kondisi Layar",
    name: "kondisi_layar",
    options: ["Aman", "Ada Minus", "Perlu Dicek"],
  },
  {
    label: "Body / Housing",
    name: "body_housing",
    options: ["Mulus", "Dent Dikit", "Dent Parah"],
  },
  {
    label: "Ring Kamera",
    name: "ring_kamera",
    options: ["Mulus", "Dent Dikit", "Dent Parah"],
  },
  {
    label: "Layar",
    name: "layar",
    options: [
      "Mulus",
      "Scratch Tipis Dikit",
      "Scratch Tipis Banyak",
      "Scratch Dalem",
    ],
  },
  {
    label: "LCD Shadow / Tompel / Whitespot",
    name: "lcd_shadow",
    options: ["Ada", "Nggak Ada"],
  },
  {
    label: "Zoom Kamera",
    name: "zoom_kamera",
    options: ["Aman", "Geter"],
  },
  {
    label: "Face ID",
    name: "face_id",
    options: ["Bisa", "Nggak Bisa"],
  },
  {
    label: "Jamur Kamera",
    name: "jamur_kamera",
    options: [
      "Aman",
      "Ada Dikit Tipis",
      "Ada Dikit Tebel",
      "Ada Banyak Tipis",
      "Ada Banyak Tebel",
    ],
  },
  {
    label: "NFC",
    name: "nfc",
    options: ["Bisa", "Nggak Bisa"],
  },
  {
    label: "Speaker Atas",
    name: "speaker_atas",
    options: ["Aman", "Sember", "Mati"],
  },
  {
    label: "Speaker Bawah",
    name: "speaker_bawah",
    options: ["Aman", "Sember", "Mati"],
  },
  {
    label: "M360 Diagnostic",
    name: "m360_diagnostic",
    options: ["Aman", "Nggak Aman"],
  },
  {
    label: "Komponen Baterai",
    name: "komponen_baterai",
    options: ["Asli", "Gantian"],
  },
  {
    label: "Battery Health",
    name: "battery_health_type",
    options: ["Suntikan", "Bukan Suntikan"],
  },
  {
    label: "Battery Health (%)",
    name: "battery_health_percent",
    options: ["81 ke atas", "80-78", "77-70", "BH Low"],
  },
  {
    label: "3uTools",
    name: "tools_3u",
    options: ["Ijo Semua", "Ada yang Merah"],
  },
  {
    label: "i4Tools",
    name: "tools_i4",
    options: ["Ijo Semua", "Ada yang Merah"],
  },
];

const photoFields = [
  { label: "Foto Depan", name: "foto_depan_url" },
  { label: "Foto Belakang", name: "foto_belakang_url" },
  { label: "Foto Sisi Kanan", name: "foto_sisi_kanan_url" },
  { label: "Foto Sisi Kiri", name: "foto_sisi_kiri_url" },
  { label: "Foto Atas", name: "foto_atas_url" },
  { label: "Foto Bawah", name: "foto_bawah_url" },
  { label: "Foto Layar Menyala", name: "foto_layar_menyala_url" },
  { label: "Foto Battery Health", name: "foto_battery_health_url" },
  { label: "Foto Mengenai / About", name: "foto_about_url" },
  { label: "Foto 3uTools", name: "foto_3utools_url" },
  { label: "Foto i4Tools", name: "foto_i4tools_url" },
  { label: "Foto Minus / Kendala", name: "foto_minus_url" },
];

export default function Page() {
  const [units, setUnits] = useState([]);
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [selectedUnitId, setSelectedUnitId] = useState("");
  const [searchImei, setSearchImei] = useState("");
  const [foundUnit, setFoundUnit] = useState(null);
  const [searchStatus, setSearchStatus] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [extraPhotos, setExtraPhotos] = useState([0]);

  const selectedUnit = useMemo(() => {
    return units.find((unit) => unit.id === selectedUnitId);
  }, [units, selectedUnitId]);

  async function loadUnits() {
    const { data, error } = await supabase
      .from("units")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setUnits(data || []);
  }

  async function loadDetails() {
    const { data, error } = await supabase
      .from("unit_details")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setRows(data || []);
  }

  async function searchUnitByImei() {
    if (!searchImei.trim()) {
      alert("Masukkan IMEI dulu.");
      return;
    }

    setSearchStatus("Mencari unit...");
    setFoundUnit(null);
    setSelectedUnitId("");

    const { data, error } = await supabase
      .from("units")
      .select("*")
      .ilike("imei", `%${searchImei.trim()}%`)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error(error);
      setSearchStatus("Gagal mencari unit.");
      return;
    }

    if (!data) {
      setSearchStatus("Unit dengan IMEI itu belum ada di Unit Masuk.");
      return;
    }

    setFoundUnit(data);
    setSelectedUnitId(data.id);
    setSearchStatus("Unit ditemukan.");
  }

  useEffect(() => {
    loadUnits();
    loadDetails();
  }, []);

  const filteredRows = rows.filter((row) => {
    if (!searchImei) return true;

    return String(row.imei || "")
      .toLowerCase()
      .includes(searchImei.toLowerCase());
  });

  function openCreateForm() {
    if (!foundUnit) {
      alert("Cari unit berdasarkan IMEI dulu.");
      return;
    }

    setEditingRow(null);
    setSelectedUnitId(foundUnit.id);
    setExtraPhotos([0]);
    setOpen(true);
  }

  function openEditForm(row) {
    setEditingRow(row);
    setSelectedUnitId(row.unit_id || "");
    setExtraPhotos(
      Array.isArray(row.foto_tambahan_urls) &&
        row.foto_tambahan_urls.length > 0
        ? row.foto_tambahan_urls.map((_, index) => index)
        : [0]
    );
    setOpen(true);
  }

  function closeForm() {
    setOpen(false);
    setEditingRow(null);
    setSelectedUnitId("");
    setExtraPhotos([0]);
  }

  function showSuccess(message) {
    setSuccess(message);

    setTimeout(() => {
      setSuccess("");
    }, 2500);
  }

  async function uploadFile(file) {
    if (!file || file.size === 0) return null;

    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from("unit-photos")
      .upload(fileName, file);

    if (error) {
      alert(error.message);
      return null;
    }

    const { data } = supabase.storage
      .from("unit-photos")
      .getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function submit(e) {
    e.preventDefault();

    if (!editingRow && !foundUnit) {
      alert("Cari unit berdasarkan IMEI dulu.");
      return;
    }

    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const unitSource = selectedUnit || foundUnit || editingRow;

    const payload = {
      unit_id: unitSource?.id || editingRow?.unit_id || null,
      kode_unit: unitSource?.kode_unit || editingRow?.kode_unit || "",
      seri: unitSource?.seri || editingRow?.seri || "",
      varian: unitSource?.varian || editingRow?.varian || "",
      storage: unitSource?.storage || editingRow?.storage || "",
      imei: unitSource?.imei || editingRow?.imei || "",
      warna: unitSource?.warna || editingRow?.warna || "",
      status_detail: "Sudah Lengkap",
      minus_kendala: formData.get("minus_kendala"),
      kelengkapan: formData.get("kelengkapan"),
      catatan_detail: formData.get("catatan_detail"),
    };

    for (const field of conditionFields) {
      payload[field.name] = formData.get(field.name);
    }

    for (const field of photoFields) {
      const file = formData.get(field.name);
      const url = await uploadFile(file);

      if (url) {
        payload[field.name] = url;
      }
    }

    const uploadedExtraPhotos = [];

    for (const key of extraPhotos) {
      const file = formData.get(`foto_tambahan_${key}`);
      const url = await uploadFile(file);

      if (url) {
        uploadedExtraPhotos.push(url);
      }
    }

    if (editingRow) {
      const oldExtraPhotos = Array.isArray(editingRow.foto_tambahan_urls)
        ? editingRow.foto_tambahan_urls
        : [];

      payload.foto_tambahan_urls = [...oldExtraPhotos, ...uploadedExtraPhotos];
    } else {
      payload.foto_tambahan_urls = uploadedExtraPhotos;
    }

    let error;

    if (editingRow) {
      const result = await supabase
        .from("unit_details")
        .update(payload)
        .eq("id", editingRow.id);

      error = result.error;
    } else {
      const result = await supabase.from("unit_details").insert(payload);
      error = result.error;
    }

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    showSuccess(
      editingRow
        ? "Detail unit berhasil diedit."
        : "Detail unit berhasil disimpan."
    );

    closeForm();
    loadDetails();
  }

  function renderValue(value) {
    if (value === null || value === undefined || value === "") return "-";
    return String(value);
  }

  function renderPhoto(url) {
    if (!url) return null;

    return (
      <a href={url} target="_blank" rel="noreferrer">
        <img
          src={url}
          alt="Foto Unit"
          className="h-32 w-full rounded-2xl object-cover"
        />
      </a>
    );
  }

  return (
    <DrawerLayout active="Detail Unit" type="admin">
      <PageHeader
        title="Detail Unit"
        description="Cari unit berdasarkan IMEI dulu. Kalau unit ditemukan, baru bisa tambah detail unit."
      />

      {success && (
        <div className="mb-6 rounded-[18px] border border-green-200 bg-green-100 p-4 text-sm font-black text-green-800">
          {success}
        </div>
      )}

      <div className="card mb-6">
        <label className="label">Cari / Pilih Unit dari Unit Masuk</label>

        <div className="flex flex-col gap-3 md:flex-row">
          <input
            className="input"
            value={searchImei}
            onChange={(e) => {
              setSearchImei(e.target.value);
              setFoundUnit(null);
              setSelectedUnitId("");
              setSearchStatus("");
            }}
            placeholder="Masukkan IMEI unit..."
          />

          <button type="button" className="btn-primary" onClick={searchUnitByImei}>
            Cari
          </button>
        </div>

        {searchStatus && (
          <div className="mt-4 rounded-[18px] bg-gray-100 p-4 text-sm font-black text-gray-700">
            {searchStatus}
          </div>
        )}

        {foundUnit && (
          <div className="mt-5 rounded-[22px] border border-gray-200 bg-white p-5">
            <div className="grid gap-3 text-sm font-bold text-gray-700 md:grid-cols-4">
              <div>
                <span className="block text-xs font-black uppercase text-gray-400">
                  Kode Unit
                </span>
                {foundUnit.kode_unit || "-"}
              </div>

              <div>
                <span className="block text-xs font-black uppercase text-gray-400">
                  Unit
                </span>
                {foundUnit.seri} {foundUnit.varian} {foundUnit.storage}
              </div>

              <div>
                <span className="block text-xs font-black uppercase text-gray-400">
                  IMEI
                </span>
                {foundUnit.imei || "-"}
              </div>

              <div>
                <span className="block text-xs font-black uppercase text-gray-400">
                  Warna
                </span>
                {foundUnit.warna || "-"}
              </div>
            </div>

            <div className="mt-5">
              <button type="button" className="btn-primary" onClick={openCreateForm}>
                + Detail Unit
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Kode Unit</th>
                <th>Seri iPhone</th>
                <th>Varian</th>
                <th>Storage</th>
                <th>Battery Health</th>
                <th>Status Detail</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={7}>Belum ada data detail unit.</td>
                </tr>
              )}

              {filteredRows.map((row) => (
                <Fragment key={row.id}>
                  <tr
                    className="cursor-pointer hover:bg-gray-50"
                    onClick={() =>
                      setExpandedId(expandedId === row.id ? null : row.id)
                    }
                  >
                    <td>{renderValue(row.kode_unit)}</td>
                    <td>{renderValue(row.seri)}</td>
                    <td>{renderValue(row.varian)}</td>
                    <td>{renderValue(row.storage)}</td>
                    <td>{renderValue(row.battery_health_percent)}</td>
                    <td>
                      <StatusBadge status={row.status_detail || "Belum Lengkap"} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditForm(row);
                        }}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>

                  {expandedId === row.id && (
                    <tr>
                      <td colSpan={7} className="bg-gray-50">
                        <div className="grid gap-4 py-4 md:grid-cols-3">
                          <Detail label="IMEI" value={row.imei} />
                          <Detail label="Warna" value={row.warna} />
                          <Detail label="Kondisi Fisik" value={row.kondisi_fisik} />
                          <Detail label="Kondisi Layar" value={row.kondisi_layar} />
                          <Detail label="Body / Housing" value={row.body_housing} />
                          <Detail label="Ring Kamera" value={row.ring_kamera} />
                          <Detail label="Layar" value={row.layar} />
                          <Detail
                            label="LCD Shadow / Tompel / Whitespot"
                            value={row.lcd_shadow}
                          />
                          <Detail label="Zoom Kamera" value={row.zoom_kamera} />
                          <Detail label="Face ID" value={row.face_id} />
                          <Detail label="Jamur Kamera" value={row.jamur_kamera} />
                          <Detail label="NFC" value={row.nfc} />
                          <Detail label="Speaker Atas" value={row.speaker_atas} />
                          <Detail label="Speaker Bawah" value={row.speaker_bawah} />
                          <Detail
                            label="M360 Diagnostic"
                            value={row.m360_diagnostic}
                          />
                          <Detail
                            label="Komponen Baterai"
                            value={row.komponen_baterai}
                          />
                          <Detail
                            label="Battery Health"
                            value={row.battery_health_type}
                          />
                          <Detail
                            label="Battery Health (%)"
                            value={row.battery_health_percent}
                          />
                          <Detail label="3uTools" value={row.tools_3u} />
                          <Detail label="i4Tools" value={row.tools_i4} />
                          <Detail
                            label="Minus / Kendala"
                            value={row.minus_kendala}
                          />
                          <Detail label="Kelengkapan" value={row.kelengkapan} />
                          <Detail
                            label="Catatan Detail"
                            value={row.catatan_detail}
                          />

                          <div className="rounded-2xl border border-gray-200 bg-white p-4 md:col-span-3">
                            <strong className="block text-xs font-black uppercase text-gray-500">
                              Foto Unit Lengkap
                            </strong>

                            <div className="mt-4 grid gap-4 md:grid-cols-4">
                              {photoFields.map((field) => (
                                <div key={field.name}>
                                  <p className="mb-2 text-xs font-black text-gray-500">
                                    {field.label}
                                  </p>

                                  {renderPhoto(row[field.name]) || "-"}
                                </div>
                              ))}

                              {Array.isArray(row.foto_tambahan_urls) &&
                                row.foto_tambahan_urls.map((url, index) => (
                                  <div key={`${url}-${index}`}>
                                    <p className="mb-2 text-xs font-black text-gray-500">
                                      Foto Tambahan {index + 1}
                                    </p>

                                    {renderPhoto(url)}
                                  </div>
                                ))}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        onClose={closeForm}
        title={editingRow ? "Edit Detail Unit" : "Form Detail Unit"}
        description="Unit otomatis diambil dari hasil pencarian IMEI."
      >
        <form onSubmit={submit}>
          <div className="mb-6">
            <label className="label">Unit yang Dipilih</label>

            <select className="input" value={selectedUnitId} disabled>
              <option value="">Pilih berdasarkan IMEI dulu</option>

              {units.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.imei || "IMEI kosong"} - {unit.kode_unit} - {unit.seri}{" "}
                  {unit.varian} {unit.storage}
                </option>
              ))}
            </select>
          </div>

          {(selectedUnit || foundUnit || editingRow) && (
            <div className="mb-6 rounded-[20px] bg-gray-100 p-4 text-sm font-bold text-gray-700">
              <div>
                Kode Unit:{" "}
                {selectedUnit?.kode_unit ||
                  foundUnit?.kode_unit ||
                  editingRow?.kode_unit}
              </div>
              <div>
                Unit:{" "}
                {selectedUnit?.seri || foundUnit?.seri || editingRow?.seri}{" "}
                {selectedUnit?.varian ||
                  foundUnit?.varian ||
                  editingRow?.varian}{" "}
                {selectedUnit?.storage ||
                  foundUnit?.storage ||
                  editingRow?.storage}
              </div>
              <div>
                IMEI:{" "}
                {selectedUnit?.imei || foundUnit?.imei || editingRow?.imei}
              </div>
              <div>
                Warna:{" "}
                {selectedUnit?.warna || foundUnit?.warna || editingRow?.warna}
              </div>
            </div>
          )}

          <h3 className="mb-4 text-lg font-black">Pengecekan Kondisi</h3>

          <div className="grid gap-5 md:grid-cols-2">
            {conditionFields.map((field) => (
              <div key={field.name}>
                <label className="label">{field.label}</label>

                <select
                  className="input"
                  name={field.name}
                  defaultValue={editingRow?.[field.name] || ""}
                  required
                >
                  <option value="">Pilih</option>

                  {field.options.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
            ))}

            <div className="md:col-span-2">
              <label className="label">Minus / Kendala</label>
              <textarea
                className="input"
                name="minus_kendala"
                defaultValue={editingRow?.minus_kendala || ""}
              />
            </div>

            <div className="md:col-span-2">
              <label className="label">Kelengkapan</label>
              <textarea
                className="input"
                name="kelengkapan"
                defaultValue={editingRow?.kelengkapan || ""}
              />
            </div>

            <div className="md:col-span-2">
              <label className="label">Catatan Detail</label>
              <textarea
                className="input"
                name="catatan_detail"
                defaultValue={editingRow?.catatan_detail || ""}
              />
            </div>
          </div>

          <h3 className="mb-4 mt-8 text-lg font-black">Foto Unit Lengkap</h3>

          <div className="grid gap-5 md:grid-cols-2">
            {photoFields.map((field) => (
              <div key={field.name}>
                <label className="label">{field.label}</label>

                {editingRow?.[field.name] && (
                  <a
                    href={editingRow[field.name]}
                    target="_blank"
                    rel="noreferrer"
                    className="mb-2 block text-sm font-black text-blue-700 underline"
                  >
                    Lihat foto lama
                  </a>
                )}

                <input
                  className="input"
                  type="file"
                  name={field.name}
                  accept="image/*"
                />
              </div>
            ))}

            <div className="md:col-span-2">
              <div className="mb-3 flex items-center justify-between gap-3">
                <label className="label mb-0">Foto Tambahan</label>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setExtraPhotos((prev) => [...prev, Date.now()]);
                  }}
                >
                  + Foto Tambahan
                </button>
              </div>

              <div className="grid gap-4">
                {extraPhotos.map((key, index) => (
                  <div key={key} className="flex gap-3">
                    <input
                      className="input"
                      type="file"
                      name={`foto_tambahan_${key}`}
                      accept="image/*"
                    />

                    {index > 0 && (
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => {
                          setExtraPhotos((prev) =>
                            prev.filter((item) => item !== key)
                          );
                        }}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={closeForm}>
              Batal
            </button>

            <button className="btn-primary" disabled={loading}>
              {loading
                ? "Menyimpan..."
                : editingRow
                ? "Simpan Perubahan"
                : "Simpan"}
            </button>
          </div>
        </form>
      </Modal>
    </DrawerLayout>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4">
      <strong className="block text-xs font-black uppercase text-gray-500">
        {label}
      </strong>

      <div className="mt-2 break-words text-sm font-extrabold text-gray-800">
        {value || "-"}
      </div>
    </div>
  );
}