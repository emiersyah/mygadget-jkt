"use client";

import { Fragment, useEffect, useState } from "react";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import StatusBadge from "@/components/StatusBadge";
import { supabase } from "@/lib/supabaseClient";

export default function Page() {
  const [rows, setRows] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [editingRow, setEditingRow] = useState(null);
  const [open, setOpen] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadPreOrders() {
    const { data, error } = await supabase
      .from("pre_orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setRows(data || []);
  }

  useEffect(() => {
    loadPreOrders();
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
      .from("pre_orders")
      .update(payload)
      .eq("id", editingRow.id);

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    showSuccess("Status pre-order berhasil diedit.");
    closeForm();
    loadPreOrders();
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

  return (
    <DrawerLayout active="Pre-Order" type="admin">
      <PageHeader
        title="Pre-Order"
        description="Kelola pengajuan pre-order dari customer. Data masuk otomatis dari form public, admin hanya mengubah status."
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
                <th>Kode PO</th>
                <th>Nama Customer</th>
                <th>Nomor WhatsApp</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={4}>Belum ada data pre-order.</td>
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
                    <td>{renderValue(row.kode_po)}</td>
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

                          <Detail label="Seri iPhone" value={row.seri} />
                          <Detail label="Varian" value={row.varian} />
                          <Detail label="Storage" value={row.storage} />
                          <Detail
                            label="Warna"
                            value={row.warna || "Random"}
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
        title="Edit Status Pre-Order"
        description="Admin hanya mengubah status pengajuan pre-order."
      >
        <form onSubmit={submit}>
          {editingRow && (
            <div className="mb-6 rounded-[20px] bg-gray-100 p-4 text-sm font-bold text-gray-700">
              <div>Kode PO: {editingRow.kode_po || "-"}</div>
              <div>Nama: {editingRow.nama_customer || "-"}</div>
              <div>WhatsApp: {editingRow.nomor_whatsapp || "-"}</div>
              <div>
                Unit: {editingRow.seri || "-"} {editingRow.varian || ""}{" "}
                {editingRow.storage || ""}
              </div>
              <div>Warna: {editingRow.warna || "Random"}</div>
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
              <option>Sedang Dicari</option>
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