"use client";

import { Fragment, useEffect, useState } from "react";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import { supabase } from "@/lib/supabaseClient";
import { formatRupiah } from "@/lib/helpers";

export default function Page() {
  const [rows, setRows] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [foundUnit, setFoundUnit] = useState(null);
  const [searchStatus, setSearchStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadSoldUnits() {
    const { data, error } = await supabase
      .from("sold_units")
      .select("*")
      .order("tanggal_terjual", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setRows(data || []);
  }

  useEffect(() => {
    loadSoldUnits();
  }, []);

  async function searchAvailableUnit() {
    if (!searchKeyword.trim()) {
      alert("Masukkan Kode Unit atau IMEI dulu.");
      return;
    }

    setSearchStatus("Mencari unit di Unit Tersedia...");
    setFoundUnit(null);

    const keyword = searchKeyword.trim();

    const { data: availableUnit, error } = await supabase
      .from("available_units")
      .select("*")
      .or(`kode_unit.ilike.%${keyword}%,imei.ilike.%${keyword}%`)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error(error);
      setSearchStatus("Gagal mencari unit.");
      return;
    }

    if (!availableUnit) {
      setSearchStatus("Unit belum ada di Unit Tersedia. Publish unit dulu sebelum masuk Unit Terjual.");
      return;
    }

    const { data: unitData } = await supabase
      .from("units")
      .select("*")
      .or(`kode_unit.eq.${availableUnit.kode_unit},imei.eq.${availableUnit.imei}`)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { data: serviceData } = await supabase
      .from("service_history")
      .select("biaya_servis")
      .or(`kode_unit.eq.${availableUnit.kode_unit},imei.eq.${availableUnit.imei}`);

    const hargaBeli = Number(unitData?.harga_beli || 0);
    const totalBiayaServis = (serviceData || []).reduce((total, item) => {
      return total + Number(item.biaya_servis || 0);
    }, 0);

    const hargaJualFinal = Number(availableUnit.harga_jual || 0);
    const profit = hargaJualFinal - hargaBeli - totalBiayaServis;

    setFoundUnit({
      ...availableUnit,
      harga_beli: hargaBeli,
      total_biaya_servis: totalBiayaServis,
      harga_jual_final: hargaJualFinal,
      profit,
    });

    setSearchStatus("Unit ditemukan di Unit Tersedia.");
  }

  function openCreateForm() {
    if (!foundUnit) {
      alert("Cari unit dari Unit Tersedia dulu.");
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
    const hargaJualFinal = Number(formData.get("harga_jual_final") || 0);

    const hargaBeli = Number(
      editingRow?.harga_beli || foundUnit?.harga_beli || 0
    );

    const totalBiayaServis = Number(
      editingRow?.total_biaya_servis || foundUnit?.total_biaya_servis || 0
    );

    const profit = hargaJualFinal - hargaBeli - totalBiayaServis;

    const payload = {
      harga_jual_final: hargaJualFinal,
      harga_beli: hargaBeli,
      total_biaya_servis: totalBiayaServis,
      profit,
      catatan_penjualan: formData.get("catatan_penjualan"),
    };

    const buktiFile = formData.get("bukti_url");
    const buktiUrl = await uploadFile(buktiFile);

    if (buktiUrl) {
      payload.bukti_url = buktiUrl;
    }

    if (!editingRow) {
      payload.available_unit_id = foundUnit.id;
      payload.unit_id = foundUnit.unit_id || null;
      payload.kode_unit = foundUnit.kode_unit;
      payload.seri = foundUnit.seri;
      payload.varian = foundUnit.varian;
      payload.storage = foundUnit.storage;
      payload.imei = foundUnit.imei;
    }

    let error;

    if (editingRow) {
      const result = await supabase
        .from("sold_units")
        .update(payload)
        .eq("id", editingRow.id);

      error = result.error;
    } else {
      const result = await supabase.from("sold_units").insert(payload);
      error = result.error;

      if (!error) {
        await supabase
          .from("available_units")
          .update({ status: "Sembunyi" })
          .eq("id", foundUnit.id);
      }
    }

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    showSuccess(
      editingRow
        ? "Data unit terjual berhasil diedit."
        : "Unit berhasil dimasukkan ke Unit Terjual."
    );

    closeForm();
    setFoundUnit(null);
    setSearchKeyword("");
    setSearchStatus("");
    loadSoldUnits();
  }

  function renderValue(value) {
    if (value === null || value === undefined || value === "") return "-";
    return String(value);
  }

  function renderPhoto(url) {
    if (!url) return "-";

    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="font-black text-blue-700 underline"
      >
        Buka Bukti
      </a>
    );
  }

  return (
    <DrawerLayout active="Unit Terjual" type="admin">
      <PageHeader
        title="Unit Terjual"
        description="Cari unit dari Unit Tersedia berdasarkan Kode Unit atau IMEI, lalu input sebagai unit terjual."
      />

      {success && (
        <div className="mb-6 rounded-[18px] border border-green-200 bg-green-100 p-4 text-sm font-black text-green-800">
          {success}
        </div>
      )}

      <div className="card mb-6">
        <label className="label">Search Kode Unit / IMEI</label>

        <div className="flex flex-col gap-3 md:flex-row">
          <input
            className="input"
            value={searchKeyword}
            onChange={(e) => {
              setSearchKeyword(e.target.value);
              setFoundUnit(null);
              setSearchStatus("");
            }}
            placeholder="Masukkan kode unit atau IMEI..."
          />

          <button type="button" className="btn-primary" onClick={searchAvailableUnit}>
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
              <Info label="Harga Jual" value={formatRupiah(foundUnit.harga_jual)} />
              <Info label="Profit Estimasi" value={formatRupiah(foundUnit.profit)} />
            </div>

            <div className="mt-5">
              <button type="button" className="btn-primary" onClick={openCreateForm}>
                + Input Unit Terjual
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
                  <td colSpan={5}>Belum ada unit terjual.</td>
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
                          <Detail
                            label="Tanggal Terjual"
                            value={
                              row.tanggal_terjual
                                ? new Date(row.tanggal_terjual).toLocaleString("id-ID")
                                : "-"
                            }
                          />
                          <Detail
                            label="Harga Jual"
                            value={formatRupiah(row.harga_jual_final)}
                          />
                          <Detail
                            label="Profit"
                            value={formatRupiah(row.profit)}
                          />
                          <Detail
                            label="Catatan Penjualan"
                            value={row.catatan_penjualan}
                          />
                          <Detail label="Bukti Pembayaran / Foto Serah Terima">
                            {renderPhoto(row.bukti_url)}
                          </Detail>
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
        title={editingRow ? "Edit Unit Terjual" : "Form Unit Terjual"}
        description="Tanggal terjual otomatis. Profit otomatis dihitung dari harga jual final, harga beli, dan total biaya servis."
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
              <div>
                Harga Beli:{" "}
                {formatRupiah(foundUnit?.harga_beli || editingRow?.harga_beli)}
              </div>
              <div>
                Total Biaya Servis:{" "}
                {formatRupiah(
                  foundUnit?.total_biaya_servis ||
                    editingRow?.total_biaya_servis
                )}
              </div>
            </div>
          )}

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="label">Harga Jual Final</label>
              <input
                className="input"
                type="number"
                name="harga_jual_final"
                defaultValue={
                  editingRow?.harga_jual_final ||
                  foundUnit?.harga_jual_final ||
                  ""
                }
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="label">Catatan Penjualan</label>
              <textarea
                className="input"
                name="catatan_penjualan"
                defaultValue={editingRow?.catatan_penjualan || ""}
              />
            </div>

            <div className="md:col-span-2">
              <label className="label">
                Bukti Pembayaran / Foto Serah Terima
              </label>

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
                : "Simpan Unit Terjual"}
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