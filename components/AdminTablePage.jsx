"use client";

import { Fragment, useEffect, useState } from "react";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import StatusBadge from "@/components/StatusBadge";
import { supabase } from "@/lib/supabaseClient";
import { formatRupiah, makeCode } from "@/lib/helpers";

export default function AdminTablePage({
  active,
  title,
  description,
  table,
  columns = [],
  detailFields = [],
  formFields = [],
  buttonLabel = "+ Tambah Data",
  codeField,
  codePrefix,
  canAdd = true,
  canEdit = true,
  canDelete = true,
  type = "admin",
}) {
  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [locationStatus, setLocationStatus] = useState("");

  async function load() {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      console.error(error);
      return;
    }

    setRows(data || []);
  }

  useEffect(() => {
    load();
  }, []);

  function showSuccess(message) {
    setSuccess(message);

    setTimeout(() => {
      setSuccess("");
    }, 2500);
  }

  function openCreateForm() {
    setEditingRow(null);
    setOpen(true);

    if (table === "units") {
      getLocation();
    }
  }

  function openEditForm(row) {
    setEditingRow(row);
    setOpen(true);

    if (table === "units") {
      getLocation();
    }
  }

  function closeForm() {
    setOpen(false);
    setEditingRow(null);
    setLocation(null);
    setLocationStatus("");
  }

  function toggleDropdown(row) {
    if (detailFields.length === 0) return;

    setExpandedId(expandedId === row.id ? null : row.id);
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
    const fileName = `${Date.now()}-${Math.random()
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

  async function submit(e) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const payload = {};

    for (const field of formFields) {
      if (field.type === "file") {
        const file = formData.get(field.name);
        const url = await uploadFile(file, field.bucket || "unit-photos");

        if (url) {
          payload[field.name] = url;
        }
      } else {
        const value = formData.get(field.name);

        if (value !== null && value !== "") {
          payload[field.name] = value;
        }
      }
    }

    if (!editingRow && codeField && codePrefix && !payload[codeField]) {
      payload[codeField] = makeCode(codePrefix);
    }

    if (table === "units" && location) {
      payload.lokasi_lat = location.lat;
      payload.lokasi_lng = location.lng;
    }

    let error;

    if (editingRow) {
      const result = await supabase
        .from(table)
        .update(payload)
        .eq("id", editingRow.id);

      error = result.error;
    } else {
      const result = await supabase.from(table).insert(payload);
      error = result.error;
    }

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    showSuccess(editingRow ? "Data berhasil diedit." : "Data berhasil disimpan.");
    closeForm();
    load();
  }

  async function deleteRow(row) {
    const yakin = confirm("Yakin mau hapus data ini?");

    if (!yakin) return;

    const { error } = await supabase.from(table).delete().eq("id", row.id);

    if (error) {
      alert(error.message);
      return;
    }

    showSuccess("Data berhasil dihapus.");
    load();
  }

  function renderCell(row, col) {
    const value = row[col.key];

    if (col.type === "money") {
      return formatRupiah(value);
    }

    if (col.type === "status") {
      return <StatusBadge status={value} />;
    }

    if (col.type === "date") {
      if (!value) return "-";

      return new Date(value).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }

    return value || "-";
  }

  function renderDetailValue(row, field) {
    if (field.type === "maps") {
      if (!row.lokasi_lat || !row.lokasi_lng) {
        return "-";
      }

      return (
        <a
          href={`https://www.google.com/maps?q=${row.lokasi_lat},${row.lokasi_lng}`}
          target="_blank"
          rel="noreferrer"
          className="font-black text-blue-700 underline"
        >
          Buka di Google Maps
        </a>
      );
    }

    const value = row[field.key];

    if (value === null || value === undefined || value === "") {
      return "-";
    }

    if (field.type === "money") {
      return formatRupiah(value);
    }

    if (field.type === "date") {
      return new Date(value).toLocaleString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    if (field.type === "image") {
      return (
        <div className="space-y-3">
          <img
            src={value}
            alt="Foto"
            className="h-40 w-full rounded-2xl object-cover"
          />

          <a
            href={value}
            target="_blank"
            rel="noreferrer"
            className="inline-block font-black text-blue-700 underline"
          >
            Buka Foto
          </a>
        </div>
      );
    }

    if (Array.isArray(value)) {
      return value.length > 0 ? value.join(", ") : "-";
    }

    if (typeof value === "object") {
      return JSON.stringify(value);
    }

    return String(value);
  }

  function renderDetail(row) {
    return detailFields.map((field) => (
      <div
        key={field.key}
        className="rounded-2xl border border-gray-200 bg-white p-4"
      >
        <strong className="block text-xs font-black uppercase text-gray-500">
          {field.label}
        </strong>

        <div className="mt-2 break-words text-sm font-extrabold text-gray-800">
          {renderDetailValue(row, field)}
        </div>
      </div>
    ));
  }

  function getDefaultValue(field) {
    if (!editingRow) return "";

    const value = editingRow[field.name];

    if (value === null || value === undefined) {
      return "";
    }

    return value;
  }

  return (
    <DrawerLayout active={active} type={type}>
      <PageHeader
        title={title}
        description={description}
        action={
          canAdd && (
            <button className="btn-primary no-print" onClick={openCreateForm}>
              {buttonLabel}
            </button>
          )
        }
      />

      {success && (
        <div className="mb-6 rounded-[18px] border border-green-200 bg-green-100 p-4 text-sm font-black text-green-800">
          {success}
        </div>
      )}

      <div className="card">
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}

                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan={columns.length + 1}>Belum ada data.</td>
                </tr>
              )}

              {rows.map((row) => (
                <Fragment key={row.id}>
                  <tr
                    className={
                      detailFields.length > 0
                        ? "cursor-pointer hover:bg-gray-50"
                        : ""
                    }
                    onClick={() => toggleDropdown(row)}
                  >
                    {columns.map((col) => (
                      <td key={col.key}>{renderCell(row, col)}</td>
                    ))}

                    <td>
                      <div className="flex flex-wrap gap-2">
                        {canEdit && (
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
                        )}

                        {canDelete && (
                          <button
                            type="button"
                            className="btn-danger"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteRow(row);
                            }}
                          >
                            Hapus
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>

                  {detailFields.length > 0 && expandedId === row.id && (
                    <tr>
                      <td colSpan={columns.length + 1} className="bg-gray-50">
                        <div className="grid gap-4 py-4 md:grid-cols-3">
                          {renderDetail(row)}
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
        title={editingRow ? `Edit ${title}` : `Form ${title}`}
        description={
          editingRow
            ? "Edit data yang sudah dipilih."
            : "Form muncul sebagai modal tengah setelah tombol diklik."
        }
      >
        <form onSubmit={submit}>
          {table === "units" && (
            <div className="mb-5 rounded-[20px] bg-gray-100 p-4 text-sm font-black text-gray-700">
              {locationStatus ||
                "Lokasi akan diambil otomatis saat form dibuka."}

              {location && (
                <div className="mt-2 text-xs font-bold text-gray-500">
                  Lat: {location.lat}, Lng: {location.lng}
                </div>
              )}
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            {formFields.map((field) => (
              <div
                key={field.name}
                className={field.full ? "md:col-span-2" : ""}
              >
                <label className="label">{field.label}</label>

                {field.type === "select" ? (
                  <select
                    className="input"
                    name={field.name}
                    required={field.required}
                    defaultValue={getDefaultValue(field)}
                  >
                    {field.options.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <textarea
                    className="input"
                    name={field.name}
                    required={field.required}
                    defaultValue={getDefaultValue(field)}
                  />
                ) : field.type === "file" ? (
                  <div>
                    {editingRow?.[field.name] && (
                      <a
                        href={editingRow[field.name]}
                        target="_blank"
                        rel="noreferrer"
                        className="mb-3 block font-black text-blue-700 underline"
                      >
                        Lihat file lama
                      </a>
                    )}

                    <input
                      className="input"
                      name={field.name}
                      type="file"
                      accept={field.accept || "image/*"}
                      required={!editingRow && field.required}
                    />
                  </div>
                ) : (
                  <input
                    className="input"
                    name={field.name}
                    type={field.type || "text"}
                    required={field.required}
                    defaultValue={getDefaultValue(field)}
                  />
                )}
              </div>
            ))}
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