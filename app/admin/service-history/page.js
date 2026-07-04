"use client";

import { Fragment, useEffect, useState } from "react";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import StatusBadge from "@/components/StatusBadge";
import { supabase } from "@/lib/supabaseClient";
import { formatRupiah } from "@/lib/helpers";

export default function Page() {
  const [rows, setRows] = useState([]);
  const [searchImei, setSearchImei] = useState("");
  const [foundUnit, setFoundUnit] = useState(null);
  const [searchStatus, setSearchStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadServiceHistory() {
    const { data, error } = await supabase
      .from("service_history")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setRows(data || []);
  }

  useEffect(() => {
    loadServiceHistory();
  }, []);

  const filteredRows = rows.filter((row) => {
    if (!searchImei.trim()) return true;

    return String(row.imei || "")
      .toLowerCase()
      .includes(searchImei.toLowerCase());
  });

  async function searchUnitByImei() {
    if (!searchImei.trim()) {
      alert("Masukkan IMEI dulu.");
      return;
    }

    setSearchStatus("Mencari unit...");
    setFoundUnit(null);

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
    setSearchStatus("Unit ditemukan. Sekarang bisa input riwayat servis.");
  }

  function openCreateForm() {
    if (!foundUnit) {
      alert("Cari unit berdasarkan IMEI dulu.");
      return;
    }

    setEditingRow(null);
    setOpen(true);
  }

  function openEditForm(row) {
    setEditingRow(row);
    setOpen(true);
  }

  function closeForm() {
    setOpen(false);
    setEditingRow(null);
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
      .from("service-photos")
      .upload(fileName, file);

    if (error) {
      alert(error.message);
      return null;
    }

    const { data } = supabase.storage
      .from("service-photos")
      .getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const payload = {
      jenis_servis: formData.get("jenis_servis"),
      biaya_servis: Number(formData.get("biaya_servis") || 0),
      teknisi: formData.get("teknisi"),
      status_servis: formData.get("status_servis"),
      catatan: formData.get("catatan"),
    };

    const fotoFile = formData.get("foto_servis_url");
    const fotoUrl = await uploadFile(fotoFile);

    if (fotoUrl) {
      payload.foto_servis_url = fotoUrl;
    }

    if (!editingRow) {
      payload.unit_id = foundUnit.id;
      payload.kode_unit = foundUnit.kode_unit;
      payload.seri = foundUnit.seri;
      payload.varian = foundUnit.varian;
      payload.storage = foundUnit.storage;
      payload.imei = foundUnit.imei;
    }

    let error;

    if (editingRow) {
      const result = await supabase
        .from("service_history")
        .update(payload)
        .eq("id", editingRow.id);

      error = result.error;
    } else {
      const result = await supabase.from("service_history").insert(payload);
      error = result.error;
    }

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    showSuccess(
      editingRow
        ? "Riwayat servis berhasil diedit."
        : "Riwayat servis berhasil disimpan."
    );

    closeForm();
    loadServiceHistory();
  }

  function renderValue(value) {
    if (value === null || value === undefined || value === "") return "-";
    return String(value);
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

  function renderPhoto(url) {
    if (!url) return "-";

    return (
      <a href={url} target="_blank" rel="noreferrer">
        <img
          src={url}
          alt="Foto servis"
          className="h-32 w-full rounded-2xl object-cover"
        />
      </a>
    );
  }

  return (
    <DrawerLayout active="Riwayat Servis" type="admin">
      <PageHeader
        title="Riwayat Servis"
        description="Cari unit berdasarkan IMEI dulu, lalu input riwayat servis."
      />

      {success && (
        <div className="mb-6 rounded-[18px] border border-green-200 bg-green-100 p-4 text-sm font-black text-green-800">
          {success}
        </div>
      )}

      <div className="card mb-6">
        <label className="label">Cari IMEI</label>

        <div className="flex flex-col gap-3 md:flex-row">
          <input
            className="input"
            value={searchImei}
            onChange={(e) => {
              setSearchImei(e.target.value);
              setFoundUnit(null);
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
            <div className="grid gap-3 text-sm font-bold text-gray-700 md:grid-cols-5">
              <Info label="Kode Unit" value={foundUnit.kode_unit} />
              <Info
                label="Unit"
                value={`${foundUnit.seri || ""} ${foundUnit.varian || ""} ${
                  foundUnit.storage || ""
                }`}
              />
              <Info label="IMEI" value={foundUnit.imei} />
              <Info label="Warna" value={foundUnit.warna} />
              <Info label="Status" value={foundUnit.status_internal} />
            </div>

            <div className="mt-5">
              <button type="button" className="btn-primary" onClick={openCreateForm}>
                + Input Riwayat Servis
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
                <th>IMEI</th>
                <th>Jenis Servis</th>
                <th>Status Servis</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={5}>Belum ada riwayat servis.</td>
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
                    <td>{renderValue(row.imei)}</td>
                    <td>{renderValue(row.jenis_servis)}</td>
                    <td>
                      <StatusBadge status={row.status_servis || "Proses"} />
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
                      <td colSpan={5} className="bg-gray-50">
                        <div className="grid gap-4 py-4 md:grid-cols-3">
                          <Detail
                            label="Tanggal Input"
                            value={formatDate(row.created_at)}
                          />
                          <Detail label="Kode Unit" value={row.kode_unit} />
                          <Detail label="IMEI" value={row.imei} />
                          <Detail label="Jenis Servis" value={row.jenis_servis} />
                          <Detail
                            label="Biaya Servis"
                            value={formatRupiah(row.biaya_servis)}
                          />
                          <Detail label="Teknisi" value={row.teknisi} />

                          <div className="rounded-2xl border border-gray-200 bg-white p-4">
                            <strong className="block text-xs font-black uppercase text-gray-500">
                              Status Servis
                            </strong>

                            <div className="mt-2">
                              <StatusBadge status={row.status_servis || "Proses"} />
                            </div>
                          </div>

                          <Detail label="Catatan" value={row.catatan} />

                          <div className="rounded-2xl border border-gray-200 bg-white p-4 md:col-span-3">
                            <strong className="block text-xs font-black uppercase text-gray-500">
                              Foto Servis
                            </strong>

                            <div className="mt-4 grid gap-4 md:grid-cols-4">
                              {renderPhoto(row.foto_servis_url)}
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
        title={editingRow ? "Edit Riwayat Servis" : "Form Riwayat Servis"}
        description="Unit otomatis diambil dari hasil pencarian IMEI."
      >
        <form onSubmit={submit}>
          {(foundUnit || editingRow) && (
            <div className="mb-6 rounded-[20px] bg-gray-100 p-4 text-sm font-bold text-gray-700">
              <div>Kode Unit: {foundUnit?.kode_unit || editingRow?.kode_unit}</div>
              <div>
                Unit: {foundUnit?.seri || editingRow?.seri}{" "}
                {foundUnit?.varian || editingRow?.varian}{" "}
                {foundUnit?.storage || editingRow?.storage}
              </div>
              <div>IMEI: {foundUnit?.imei || editingRow?.imei}</div>
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="label">Jenis Servis</label>
              <input
                className="input"
                name="jenis_servis"
                defaultValue={editingRow?.jenis_servis || ""}
                placeholder="Contoh: Ganti baterai, LCD, kamera..."
                required
              />
            </div>

            <div>
              <label className="label">Biaya Servis</label>
              <input
                className="input"
                type="number"
                name="biaya_servis"
                defaultValue={editingRow?.biaya_servis || ""}
                required
              />
            </div>

            <div>
              <label className="label">Teknisi</label>
              <input
                className="input"
                name="teknisi"
                defaultValue={editingRow?.teknisi || ""}
                required
              />
            </div>

            <div>
              <label className="label">Status Servis</label>
              <select
                className="input"
                name="status_servis"
                defaultValue={editingRow?.status_servis || "Proses"}
                required
              >
                <option>Proses</option>
                <option>Selesai</option>
                <option>Batal</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="label">Catatan</label>
              <textarea
                className="input"
                name="catatan"
                defaultValue={editingRow?.catatan || ""}
              />
            </div>

            <div className="md:col-span-2">
              <label className="label">Foto Servis</label>

              {editingRow?.foto_servis_url && (
                <a
                  href={editingRow.foto_servis_url}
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
                name="foto_servis_url"
                accept="image/*"
              />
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
                : "Simpan Riwayat Servis"}
            </button>
          </div>
        </form>
      </Modal>
    </DrawerLayout>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <span className="block text-xs font-black uppercase text-gray-400">
        {label}
      </span>
      {value || "-"}
    </div>
  );
}

function Detail({ label, value, children }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4">
      <strong className="block text-xs font-black uppercase text-gray-500">
        {label}
      </strong>

      <div className="mt-2 break-words text-sm font-extrabold text-gray-800">
        {children || value || "-"}
      </div>
    </div>
  );
}