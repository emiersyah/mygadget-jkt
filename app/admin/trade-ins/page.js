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
  const [searchName, setSearchName] = useState("");
  const [editingRow, setEditingRow] = useState(null);
  const [open, setOpen] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadTradeIns() {
    const { data, error } = await supabase
      .from("trade_ins")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setRows(data || []);
  }

  useEffect(() => {
    loadTradeIns();
  }, []);

  const filteredRows = rows.filter((row) => {
    if (!searchName.trim()) return true;

    return String(row.nama_customer || "")
      .toLowerCase()
      .includes(searchName.toLowerCase());
  });

  function openEditForm(row) {
    setEditingRow(row);
    setOpen(true);
  }

  function closeForm() {
    setEditingRow(null);
    setOpen(false);
  }

  function showSuccess(message) {
    setSuccess(message);

    setTimeout(() => {
      setSuccess("");
    }, 2500);
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const payload = {
      status: formData.get("status"),
    };

    const { error } = await supabase
      .from("trade_ins")
      .update(payload)
      .eq("id", editingRow.id);

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    showSuccess("Status tuker tambah berhasil diedit.");
    closeForm();
    loadTradeIns();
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
    if (!url) return null;

    return (
      <a href={url} target="_blank" rel="noreferrer">
        <img
          src={url}
          alt="Foto iPhone lama"
          className="h-32 w-full rounded-2xl object-cover"
        />
      </a>
    );
  }

  function getOldPhonePhotos(row) {
    if (Array.isArray(row.foto_iphone_lama_urls)) {
      return row.foto_iphone_lama_urls;
    }

    if (typeof row.foto_iphone_lama_urls === "string") {
      try {
        const parsed = JSON.parse(row.foto_iphone_lama_urls);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }

    return [];
  }

  return (
    <DrawerLayout active="Tuker Tambah" type="admin">
      <PageHeader
        title="Tuker Tambah"
        description="Kelola pengajuan tuker tambah dari customer. Data masuk otomatis dari form public, admin hanya mengubah status."
      />

      {success && (
        <div className="mb-6 rounded-[18px] border border-green-200 bg-green-100 p-4 text-sm font-black text-green-800">
          {success}
        </div>
      )}

      <div className="card mb-6">
        <label className="label">Cari Nama Customer</label>

        <input
          className="input"
          value={searchName}
          onChange={(e) => setSearchName(e.target.value)}
          placeholder="Cari berdasarkan nama customer..."
        />
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Kode TT</th>
                <th>Nama Customer</th>
                <th>Nomor WhatsApp</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={4}>Belum ada data tuker tambah.</td>
                </tr>
              )}

              {filteredRows.map((row) => {
                const oldPhotos = getOldPhonePhotos(row);

                return (
                  <Fragment key={row.id}>
                    <tr
                      className="cursor-pointer hover:bg-gray-50"
                      onClick={() =>
                        setExpandedId(expandedId === row.id ? null : row.id)
                      }
                    >
                      <td>{renderValue(row.kode_tt)}</td>
                      <td>{renderValue(row.nama_customer)}</td>
                      <td>{renderValue(row.nomor_whatsapp)}</td>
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
                        <td colSpan={4} className="bg-gray-50">
                          <div className="grid gap-4 py-4 md:grid-cols-3">
                            <Detail
                              label="Tanggal Pengajuan"
                              value={formatDate(row.created_at)}
                            />

                            <div className="rounded-2xl border border-gray-200 bg-white p-4">
                              <strong className="block text-xs font-black uppercase text-gray-500">
                                Status
                              </strong>

                              <div className="mt-2">
                                <StatusBadge
                                  status={row.status || "Pengajuan Masuk"}
                                />
                              </div>
                            </div>

                            <div className="rounded-2xl border border-gray-200 bg-white p-4 md:col-span-3">
                              <strong className="block text-xs font-black uppercase text-gray-500">
                                Data iPhone Lama
                              </strong>

                              <div className="mt-4 grid gap-4 md:grid-cols-3">
                                <Detail label="Seri iPhone" value={row.seri_lama} />
                                <Detail label="Varian" value={row.varian_lama} />
                                <Detail label="Storage" value={row.storage_lama} />
                                <Detail label="Warna" value={row.warna_lama} />
                                <Detail
                                  label="Kondisi Singkat"
                                  value={row.kondisi_singkat}
                                />
                                <Detail
                                  label="Battery Health"
                                  value={row.battery_health}
                                />
                                <Detail
                                  label="Minus / Kendala"
                                  value={row.minus_kendala}
                                />
                              </div>

                              <div className="mt-5">
                                <p className="mb-3 text-xs font-black uppercase text-gray-500">
                                  Foto iPhone Lama
                                </p>

                                <div className="grid gap-4 md:grid-cols-4">
                                  {oldPhotos.length > 0
                                    ? oldPhotos.map((url, index) => (
                                        <div key={`${url}-${index}`}>
                                          <p className="mb-2 text-xs font-black text-gray-500">
                                            Foto {index + 1}
                                          </p>
                                          {renderPhoto(url)}
                                        </div>
                                      ))
                                    : "-"}
                                </div>
                              </div>
                            </div>

                            <div className="rounded-2xl border border-gray-200 bg-white p-4 md:col-span-3">
                              <strong className="block text-xs font-black uppercase text-gray-500">
                                iPhone Tujuan
                              </strong>

                              <div className="mt-4 grid gap-4 md:grid-cols-3">
                                <Detail label="Tipe Tujuan" value={row.tipe_tujuan} />

                                {row.tipe_tujuan === "Unit Tersedia" ? (
                                  <>
                                    <Detail
                                      label="Kode Unit"
                                      value={row.kode_unit_tujuan}
                                    />
                                    <Detail
                                      label="Seri iPhone Tujuan"
                                      value={row.seri_tujuan}
                                    />
                                    <Detail label="Varian" value={row.varian_tujuan} />
                                    <Detail
                                      label="Storage"
                                      value={row.storage_tujuan}
                                    />
                                    <Detail
                                      label="Harga Unit"
                                      value={formatRupiah(row.harga_unit_tujuan)}
                                    />
                                  </>
                                ) : (
                                  <>
                                    <Detail
                                      label="Seri iPhone Tujuan"
                                      value={row.seri_tujuan}
                                    />
                                    <Detail
                                      label="Varian Tujuan"
                                      value={row.varian_tujuan}
                                    />
                                    <Detail
                                      label="Storage Tujuan"
                                      value={row.storage_tujuan}
                                    />
                                    <Detail
                                      label="Warna Tujuan"
                                      value={row.warna_tujuan}
                                    />
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        onClose={closeForm}
        title="Edit Status Tuker Tambah"
        description="Admin hanya mengubah status pengajuan tuker tambah."
      >
        <form onSubmit={submit}>
          {editingRow && (
            <div className="mb-6 rounded-[20px] bg-gray-100 p-4 text-sm font-bold text-gray-700">
              <div>Kode TT: {editingRow.kode_tt || "-"}</div>
              <div>Nama: {editingRow.nama_customer || "-"}</div>
              <div>WhatsApp: {editingRow.nomor_whatsapp || "-"}</div>
              <div>
                iPhone Lama: {editingRow.seri_lama || "-"}{" "}
                {editingRow.varian_lama || ""} {editingRow.storage_lama || ""}
              </div>
              <div>
                Tujuan: {editingRow.tipe_tujuan || "-"}{" "}
                {editingRow.seri_tujuan || ""} {editingRow.varian_tujuan || ""}{" "}
                {editingRow.storage_tujuan || ""}
              </div>
            </div>
          )}

          <div>
            <label className="label">Status</label>

            <select
              className="input"
              name="status"
              defaultValue={editingRow?.status || "Pengajuan Masuk"}
              required
            >
              <option>Pengajuan Masuk</option>
              <option>Proses Pengecekan</option>
              <option>Deal</option>
              <option>Canceled</option>
            </select>
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={closeForm}>
              Batal
            </button>

            <button className="btn-primary" disabled={loading}>
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </div>
        </form>
      </Modal>
    </DrawerLayout>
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