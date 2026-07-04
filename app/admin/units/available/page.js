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
  const [searchKeyword, setSearchKeyword] = useState("");
  const [foundDetail, setFoundDetail] = useState(null);
  const [searchStatus, setSearchStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [descriptionPhotos, setDescriptionPhotos] = useState([0]);

  async function loadAvailableUnits() {
    const { data, error } = await supabase
      .from("available_units")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setRows(data || []);
  }

  useEffect(() => {
    loadAvailableUnits();
  }, []);

  async function searchUnit() {
    if (!searchKeyword.trim()) {
      alert("Masukkan IMEI atau kode unit dulu.");
      return;
    }

    setSearchStatus("Mencari unit...");
    setFoundDetail(null);

    const keyword = searchKeyword.trim();

    const { data, error } = await supabase
      .from("unit_details")
      .select("*")
      .or(`imei.ilike.%${keyword}%,kode_unit.ilike.%${keyword}%`)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error(error);
      setSearchStatus("Gagal mencari unit.");
      return;
    }

    if (!data) {
      setSearchStatus(
        "Unit belum ada di Detail Unit. Isi Detail Unit dulu sebelum publish."
      );
      return;
    }

    if (data.status_detail !== "Sudah Lengkap") {
      setSearchStatus(
        "Detail unit belum lengkap. Unit belum bisa dipublish ke Unit Tersedia."
      );
      return;
    }

    setFoundDetail(data);
    setSearchStatus("Unit ditemukan dan detail sudah lengkap.");
  }

  function openCreateForm() {
    if (!foundDetail) {
      alert("Cari unit yang detailnya sudah lengkap dulu.");
      return;
    }

    setEditingRow(null);
    setDescriptionPhotos([0]);
    setOpen(true);
  }

  function openEditForm(row) {
    setEditingRow(row);

    const existingPhotos = Array.isArray(row.foto_deskripsi_urls)
      ? row.foto_deskripsi_urls
      : [];

    setDescriptionPhotos(
      existingPhotos.length > 0 ? existingPhotos.map((_, index) => index) : [0]
    );

    setOpen(true);
  }

  function closeForm() {
    setOpen(false);
    setEditingRow(null);
    setDescriptionPhotos([0]);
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
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const payload = {
      harga_jual: formData.get("harga_jual"),
      deskripsi_unit: formData.get("deskripsi_unit"),
      status: formData.get("status"),
    };

    const coverFile = formData.get("foto_cover_url");
    const coverUrl = await uploadFile(coverFile);

    if (coverUrl) {
      payload.foto_cover_url = coverUrl;
    }

    const uploadedDescriptionPhotos = [];

    for (const key of descriptionPhotos) {
      const file = formData.get(`foto_deskripsi_${key}`);
      const url = await uploadFile(file);

      if (url) {
        uploadedDescriptionPhotos.push(url);
      }
    }

    if (editingRow) {
      const oldPhotos = Array.isArray(editingRow.foto_deskripsi_urls)
        ? editingRow.foto_deskripsi_urls
        : [];

      payload.foto_deskripsi_urls = [...oldPhotos, ...uploadedDescriptionPhotos];
    } else {
      payload.unit_detail_id = foundDetail.id;
      payload.unit_id = foundDetail.unit_id;
      payload.kode_unit = foundDetail.kode_unit;
      payload.seri = foundDetail.seri;
      payload.varian = foundDetail.varian;
      payload.storage = foundDetail.storage;
      payload.imei = foundDetail.imei;
      payload.foto_deskripsi_urls = uploadedDescriptionPhotos;
    }

    let error;

    if (editingRow) {
      const result = await supabase
        .from("available_units")
        .update(payload)
        .eq("id", editingRow.id);

      error = result.error;
    } else {
      const result = await supabase.from("available_units").insert(payload);
      error = result.error;
    }

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    showSuccess(
      editingRow
        ? "Unit tersedia berhasil diedit."
        : "Unit berhasil dipublish."
    );

    closeForm();
    loadAvailableUnits();
  }

  function renderPhoto(url) {
    if (!url) return "-";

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

  function renderValue(value) {
    if (value === null || value === undefined || value === "") return "-";
    return String(value);
  }

  return (
    <DrawerLayout active="Unit Tersedia" type="admin">
      <PageHeader
        title="Unit Tersedia"
        description="Cari unit berdasarkan IMEI atau kode unit. Unit hanya bisa dipublish kalau Detail Unit sudah lengkap."
      />

      {success && (
        <div className="mb-6 rounded-[18px] border border-green-200 bg-green-100 p-4 text-sm font-black text-green-800">
          {success}
        </div>
      )}

      <div className="card mb-6">
        <label className="label">Cari Unit</label>

        <div className="flex flex-col gap-3 md:flex-row">
          <input
            className="input"
            value={searchKeyword}
            onChange={(e) => {
              setSearchKeyword(e.target.value);
              setFoundDetail(null);
              setSearchStatus("");
            }}
            placeholder="Search berdasarkan IMEI / kode unit..."
          />

          <button type="button" className="btn-primary" onClick={searchUnit}>
            Cari
          </button>
        </div>

        {searchStatus && (
          <div className="mt-4 rounded-[18px] bg-gray-100 p-4 text-sm font-black text-gray-700">
            {searchStatus}
          </div>
        )}

        {foundDetail && (
          <div className="mt-5 rounded-[22px] border border-gray-200 bg-white p-5">
            <div className="grid gap-3 text-sm font-bold text-gray-700 md:grid-cols-5">
              <div>
                <span className="block text-xs font-black uppercase text-gray-400">
                  Kode Unit
                </span>
                {foundDetail.kode_unit || "-"}
              </div>

              <div>
                <span className="block text-xs font-black uppercase text-gray-400">
                  Unit
                </span>
                {foundDetail.seri} {foundDetail.varian} {foundDetail.storage}
              </div>

              <div>
                <span className="block text-xs font-black uppercase text-gray-400">
                  IMEI
                </span>
                {foundDetail.imei || "-"}
              </div>

              <div>
                <span className="block text-xs font-black uppercase text-gray-400">
                  Battery Health
                </span>
                {foundDetail.battery_health_percent || "-"}
              </div>

              <div>
                <span className="block text-xs font-black uppercase text-gray-400">
                  Status Detail
                </span>
                <StatusBadge status={foundDetail.status_detail || "Belum Lengkap"} />
              </div>
            </div>

            <div className="mt-5">
              <button type="button" className="btn-primary" onClick={openCreateForm}>
                + Publish Unit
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
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5}>Belum ada unit tersedia.</td>
                </tr>
              )}

              {rows.map((row) => (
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
                          <Detail label="Foto Cover">
                            {renderPhoto(row.foto_cover_url)}
                          </Detail>

                          <Detail label="Harga Jual">
                            {formatRupiah(row.harga_jual)}
                          </Detail>

                          <Detail label="Status">
                            <StatusBadge status={row.status || "-"} />
                          </Detail>

                          <Detail label="Deskripsi Unit">
                            {row.deskripsi_unit || "-"}
                          </Detail>

                          <div className="rounded-2xl border border-gray-200 bg-white p-4 md:col-span-3">
                            <strong className="block text-xs font-black uppercase text-gray-500">
                              Foto Deskripsi
                            </strong>

                            <div className="mt-4 grid gap-4 md:grid-cols-4">
                              {Array.isArray(row.foto_deskripsi_urls) &&
                              row.foto_deskripsi_urls.length > 0
                                ? row.foto_deskripsi_urls.map((url, index) => (
                                    <div key={`${url}-${index}`}>
                                      <p className="mb-2 text-xs font-black text-gray-500">
                                        Foto Deskripsi {index + 1}
                                      </p>
                                      {renderPhoto(url)}
                                    </div>
                                  ))
                                : "-"}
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
        title={editingRow ? "Edit Publish Unit" : "Form Publish Unit"}
        description={
          editingRow
            ? "Edit data unit yang sudah dipublish."
            : "Foto dan informasi ini yang akan tampil ke customer."
        }
      >
        <form onSubmit={submit}>
          {!editingRow && foundDetail && (
            <div className="mb-6 rounded-[20px] bg-gray-100 p-4 text-sm font-bold text-gray-700">
              <div>Kode Unit: {foundDetail.kode_unit}</div>
              <div>
                Unit: {foundDetail.seri} {foundDetail.varian}{" "}
                {foundDetail.storage}
              </div>
              <div>IMEI: {foundDetail.imei}</div>
              <div>Status Detail: {foundDetail.status_detail}</div>
            </div>
          )}

          {editingRow && (
            <div className="mb-6 rounded-[20px] bg-gray-100 p-4 text-sm font-bold text-gray-700">
              <div>Kode Unit: {editingRow.kode_unit}</div>
              <div>
                Unit: {editingRow.seri} {editingRow.varian}{" "}
                {editingRow.storage}
              </div>
              <div>IMEI: {editingRow.imei}</div>
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="label">Foto Cover</label>

              {editingRow?.foto_cover_url && (
                <a
                  href={editingRow.foto_cover_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mb-2 block text-sm font-black text-blue-700 underline"
                >
                  Lihat foto cover lama
                </a>
              )}

              <input
                className="input"
                type="file"
                name="foto_cover_url"
                accept="image/*"
                required={!editingRow}
              />
            </div>

            <div>
              <label className="label">Harga Jual</label>
              <input
                className="input"
                type="number"
                name="harga_jual"
                defaultValue={editingRow?.harga_jual || ""}
                required
              />
            </div>

            <div>
              <label className="label">Status</label>
              <select
                className="input"
                name="status"
                defaultValue={editingRow?.status || "Tersedia"}
                required
              >
                <option>Tersedia</option>
                <option>Booked</option>
                <option>Sembunyi</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="label">Deskripsi Unit</label>
              <textarea
                className="input"
                name="deskripsi_unit"
                defaultValue={editingRow?.deskripsi_unit || ""}
                required
              />
            </div>

            <div className="md:col-span-2">
              <div className="mb-3 flex items-center justify-between gap-3">
                <label className="label mb-0">Foto Deskripsi</label>

                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setDescriptionPhotos((prev) => [...prev, Date.now()]);
                  }}
                >
                  + Tambah Foto Deskripsi
                </button>
              </div>

              {editingRow &&
                Array.isArray(editingRow.foto_deskripsi_urls) &&
                editingRow.foto_deskripsi_urls.length > 0 && (
                  <div className="mb-4 rounded-[20px] bg-gray-100 p-4">
                    <p className="mb-3 text-sm font-black text-gray-700">
                      Foto deskripsi lama:
                    </p>

                    <div className="grid gap-3 md:grid-cols-4">
                      {editingRow.foto_deskripsi_urls.map((url, index) => (
                        <a
                          key={`${url}-${index}`}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img
                            src={url}
                            alt={`Foto lama ${index + 1}`}
                            className="h-24 w-full rounded-2xl object-cover"
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

              <div className="grid gap-4">
                {descriptionPhotos.map((key, index) => (
                  <div key={key} className="flex gap-3">
                    <input
                      className="input"
                      type="file"
                      name={`foto_deskripsi_${key}`}
                      accept="image/*"
                    />

                    {index > 0 && (
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => {
                          setDescriptionPhotos((prev) =>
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
                : "Publish Unit"}
            </button>
          </div>
        </form>
      </Modal>
    </DrawerLayout>
  );
}

function Detail({ label, children }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4">
      <strong className="block text-xs font-black uppercase text-gray-500">
        {label}
      </strong>

      <div className="mt-2 break-words text-sm font-extrabold text-gray-800">
        {children || "-"}
      </div>
    </div>
  );
}