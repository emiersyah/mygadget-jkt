"use client";

import { Fragment, useEffect, useState } from "react";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import { supabase } from "@/lib/supabaseClient";
import { formatRupiah } from "@/lib/helpers";

const monthOptions = [
  { value: "01", label: "Januari" },
  { value: "02", label: "Februari" },
  { value: "03", label: "Maret" },
  { value: "04", label: "April" },
  { value: "05", label: "Mei" },
  { value: "06", label: "Juni" },
  { value: "07", label: "Juli" },
  { value: "08", label: "Agustus" },
  { value: "09", label: "September" },
  { value: "10", label: "Oktober" },
  { value: "11", label: "November" },
  { value: "12", label: "Desember" },
];

export default function Page() {
  const now = new Date();

  const [rows, setRows] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(
    String(now.getMonth() + 1).padStart(2, "0")
  );
  const [selectedYear, setSelectedYear] = useState(String(now.getFullYear()));

  async function loadOperationalCosts() {
    const { data, error } = await supabase
      .from("operational_costs")
      .select("*")
      .order("tanggal_biaya", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setRows(data || []);
  }

  useEffect(() => {
    loadOperationalCosts();
  }, []);

  const yearOptions = Array.from({ length: 7 }, (_, index) => {
    return String(now.getFullYear() - 3 + index);
  });

  const filteredRows = rows.filter((row) => {
    const tanggal = row.tanggal_biaya;

    if (!tanggal) return false;

    const rowDate = new Date(tanggal);
    const rowMonth = String(rowDate.getMonth() + 1).padStart(2, "0");
    const rowYear = String(rowDate.getFullYear());

    const matchMonth = rowMonth === selectedMonth;
    const matchYear = rowYear === selectedYear;

    const keyword = searchKeyword.toLowerCase();

    const matchSearch =
      !searchKeyword.trim() ||
      String(row.nama_biaya || "").toLowerCase().includes(keyword) ||
      String(row.kategori || "").toLowerCase().includes(keyword);

    return matchMonth && matchYear && matchSearch;
  });

  const totalBiaya = filteredRows.reduce((total, row) => {
    return total + Number(row.nominal || 0);
  }, 0);

  function openCreateForm() {
    setEditingRow(null);
    setOpen(true);
  }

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

  async function uploadFile(file) {
    if (!file || file.size === 0) return null;

    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${ext}`;

    const { error } = await supabase.storage
      .from("payment-proofs")
      .upload(fileName, file);

    if (error) {
      alert(error.message);
      return null;
    }

    const { data } = supabase.storage
      .from("payment-proofs")
      .getPublicUrl(fileName);

    return data.publicUrl;
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const payload = {
      nama_biaya: formData.get("nama_biaya"),
      kategori: formData.get("kategori"),
      nominal: Number(formData.get("nominal") || 0),
      tanggal_biaya: formData.get("tanggal_biaya"),
      catatan: formData.get("catatan"),
    };

    const buktiFile = formData.get("bukti_url");
    const buktiUrl = await uploadFile(buktiFile);

    if (buktiUrl) {
      payload.bukti_url = buktiUrl;
    }

    let error;

    if (editingRow) {
      const result = await supabase
        .from("operational_costs")
        .update(payload)
        .eq("id", editingRow.id);

      error = result.error;
    } else {
      const result = await supabase.from("operational_costs").insert(payload);
      error = result.error;
    }

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    showSuccess(
      editingRow
        ? "Biaya operasional berhasil diedit."
        : "Biaya operasional berhasil ditambahkan."
    );

    closeForm();
    loadOperationalCosts();
  }

  async function deleteRow(row) {
    const yakin = confirm("Yakin mau hapus biaya operasional ini?");
    if (!yakin) return;

    const { error } = await supabase
      .from("operational_costs")
      .delete()
      .eq("id", row.id);

    if (error) {
      alert(error.message);
      return;
    }

    showSuccess("Biaya operasional berhasil dihapus.");
    loadOperationalCosts();
  }

  function renderValue(value) {
    if (value === null || value === undefined || value === "") return "-";
    return String(value);
  }

  function formatDate(value) {
    if (!value) return "-";

    return new Date(value).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function renderBukti(url) {
    if (!url) return "-";

    return (
      <a href={url} target="_blank" rel="noreferrer">
        <img
          src={url}
          alt="Bukti biaya"
          className="h-32 w-full rounded-2xl object-cover"
        />
      </a>
    );
  }

  const selectedMonthLabel =
    monthOptions.find((month) => month.value === selectedMonth)?.label || "-";

  return (
    <DrawerLayout active="Biaya Operasional" type="admin">
      <PageHeader
        title="Biaya Operasional"
        description="Catat dan filter biaya operasional toko per bulan."
        action={
          <button className="btn-primary no-print" onClick={openCreateForm}>
            + Tambah Biaya
          </button>
        }
      />

      {success && (
        <div className="mb-6 rounded-[18px] border border-green-200 bg-green-100 p-4 text-sm font-black text-green-800">
          {success}
        </div>
      )}

      <div className="mb-6 grid gap-6 md:grid-cols-3">
        <div className="card">
          <p className="text-sm font-black uppercase text-gray-400">
            Total Biaya
          </p>

          <h2 className="mt-3 text-3xl font-black">
            {formatRupiah(totalBiaya)}
          </h2>

          <p className="mt-2 text-sm font-bold text-gray-500">
            {selectedMonthLabel} {selectedYear}
          </p>
        </div>

        <div className="card md:col-span-2">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="label">Bulan</label>
              <select
                className="input"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                {monthOptions.map((month) => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Tahun</label>
              <select
                className="input"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
              >
                {yearOptions.map((year) => (
                  <option key={year}>{year}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Cari Biaya</label>
              <input
                className="input"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Nama / kategori..."
              />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Nama Biaya</th>
                <th>Kategori</th>
                <th>Nominal</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={5}>Belum ada biaya operasional di bulan ini.</td>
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
                    <td>{formatDate(row.tanggal_biaya)}</td>
                    <td>{renderValue(row.nama_biaya)}</td>
                    <td>{renderValue(row.kategori)}</td>
                    <td>{formatRupiah(row.nominal)}</td>
                    <td>
                      <div className="flex flex-wrap gap-2">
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
                      </div>
                    </td>
                  </tr>

                  {expandedId === row.id && (
                    <tr>
                      <td colSpan={5} className="bg-gray-50">
                        <div className="grid gap-4 py-4 md:grid-cols-3">
                          <Detail
                            label="Tanggal Biaya"
                            value={formatDate(row.tanggal_biaya)}
                          />
                          <Detail label="Nama Biaya" value={row.nama_biaya} />
                          <Detail label="Kategori" value={row.kategori} />
                          <Detail
                            label="Nominal"
                            value={formatRupiah(row.nominal)}
                          />
                          <Detail label="Catatan" value={row.catatan} />

                          <div className="rounded-2xl border border-gray-200 bg-white p-4 md:col-span-3">
                            <strong className="block text-xs font-black uppercase text-gray-500">
                              Bukti / Foto Nota
                            </strong>

                            <div className="mt-4 grid gap-4 md:grid-cols-4">
                              {renderBukti(row.bukti_url)}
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
        title={editingRow ? "Edit Biaya Operasional" : "Form Biaya Operasional"}
        description="Catat pengeluaran operasional toko."
      >
        <form onSubmit={submit}>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="label">Nama Biaya</label>
              <input
                className="input"
                name="nama_biaya"
                defaultValue={editingRow?.nama_biaya || ""}
                placeholder="Contoh: Transport COD"
                required
              />
            </div>

            <div>
              <label className="label">Kategori</label>
              <select
                className="input"
                name="kategori"
                defaultValue={editingRow?.kategori || "Operasional"}
                required
              >
                <option>Operasional</option>
                <option>Transport</option>
                <option>Packing</option>
                <option>Iklan</option>
                <option>Service Tools</option>
                <option>Admin</option>
                <option>Lainnya</option>
              </select>
            </div>

            <div>
              <label className="label">Nominal</label>
              <input
                className="input"
                type="number"
                name="nominal"
                defaultValue={editingRow?.nominal || ""}
                placeholder="Contoh: 50000"
                required
              />
            </div>

            <div>
              <label className="label">Tanggal Biaya</label>
              <input
                className="input"
                type="date"
                name="tanggal_biaya"
                defaultValue={
                  editingRow?.tanggal_biaya ||
                  new Date().toISOString().slice(0, 10)
                }
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="label">Catatan</label>
              <textarea
                className="input"
                name="catatan"
                defaultValue={editingRow?.catatan || ""}
                placeholder="Catatan tambahan..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="label">Bukti / Foto Nota</label>

              {editingRow?.bukti_url && (
                <a
                  href={editingRow.bukti_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mb-2 block text-sm font-black text-blue-700 underline"
                >
                  Lihat bukti lama
                </a>
              )}

              <input
                className="input"
                type="file"
                name="bukti_url"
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
                : "Simpan Biaya"}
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