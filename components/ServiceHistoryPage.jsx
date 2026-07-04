"use client";

import { useEffect, useState } from "react";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import Modal from "@/components/Modal";
import { supabase } from "@/lib/supabaseClient";
import { formatRupiah } from "@/lib/helpers";

export default function ServiceHistoryPage({ type = "admin" }) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState([]);
  const [items, setItems] = useState([{ id: 1 }]);

  async function load() {
    const { data } = await supabase
      .from("service_history")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    setRows(data || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const unitId = form.get("unit_id");

    const payloads = items.map((item) => ({
      unit_id: unitId,
      jenis_servis: form.get(`jenis_${item.id}`),
      biaya_servis: Number(form.get(`biaya_${item.id}`) || 0),
      catatan_servis: form.get(`catatan_${item.id}`)
    }));

    const { error } = await supabase.from("service_history").insert(payloads);

    if (error) {
      alert(error.message);
      return;
    }

    setOpen(false);
    setItems([{ id: 1 }]);
    load();
  }

  const total = items.reduce((sum, item) => {
    const el = typeof document !== "undefined" ? document.querySelector(`[name=biaya_${item.id}]`) : null;
    return sum + Number(el?.value || 0);
  }, 0);

  return (
    <DrawerLayout active="Riwayat Servis" type={type}>
      <PageHeader
        title="Riwayat Servis"
        description="Cari unit pakai IMEI di implementasi final. Satu unit bisa punya banyak servis."
        action={
          <button className="btn-primary" onClick={() => setOpen(true)}>
            + Input Servis
          </button>
        }
      />

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Unit ID</th>
                <th>Jenis Servis</th>
                <th>Biaya Servis</th>
                <th>Catatan</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr>
                  <td colSpan="4">Belum ada riwayat servis.</td>
                </tr>
              )}
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.unit_id}</td>
                  <td>{row.jenis_servis}</td>
                  <td>{formatRupiah(row.biaya_servis)}</td>
                  <td>{row.catatan_servis || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Form Riwayat Servis"
        description="Form muncul di tengah layar. Klik + Tambah Servis untuk input lebih dari satu."
      >
        <form onSubmit={submit}>
          <label className="label">Unit ID</label>
          <input className="input mb-5" name="unit_id" placeholder="Isi Unit ID dari hasil pencarian IMEI" required />

          <div className="grid gap-5">
            {items.map((item, index) => (
              <div key={item.id} className="rounded-[24px] border border-gray-200 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-black">Servis {index + 1}</h3>
                  {index > 0 && (
                    <button
                      type="button"
                      className="btn-danger !py-2"
                      onClick={() => setItems(items.filter((x) => x.id !== item.id))}
                    >
                      Hapus
                    </button>
                  )}
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="label">Jenis Servis</label>
                    <input className="input" name={`jenis_${item.id}`} required />
                  </div>
                  <div>
                    <label className="label">Biaya Servis</label>
                    <input className="input" name={`biaya_${item.id}`} type="number" required />
                  </div>
                  <div className="md:col-span-2">
                    <label className="label">Catatan Servis</label>
                    <textarea className="input" name={`catatan_${item.id}`} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="btn-secondary mt-5 w-full"
            onClick={() => setItems([...items, { id: Date.now() }])}
          >
            + Tambah Servis
          </button>

          <div className="mt-5 rounded-[24px] bg-gray-900 p-5 text-white">
            <span className="text-xs font-black text-gray-300">Total Biaya Servis</span>
            <strong className="mt-2 block text-2xl font-black">
              {formatRupiah(total)}
            </strong>
          </div>

          <div className="mt-7 flex justify-end gap-3">
            <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
              Batal
            </button>
            <button className="btn-primary">Submit Riwayat Servis</button>
          </div>
        </form>
      </Modal>
    </DrawerLayout>
  );
}
