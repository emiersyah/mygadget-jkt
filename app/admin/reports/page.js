"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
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
  const reportRef = useRef(null);

  const [units, setUnits] = useState([]);
  const [availableUnits, setAvailableUnits] = useState([]);
  const [soldUnits, setSoldUnits] = useState([]);
  const [serviceHistory, setServiceHistory] = useState([]);
  const [operationalCosts, setOperationalCosts] = useState([]);
  const [preOrders, setPreOrders] = useState([]);
  const [tradeIns, setTradeIns] = useState([]);
  const [sellRequests, setSellRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState(
    String(now.getMonth() + 1).padStart(2, "0")
  );

  const [selectedYear, setSelectedYear] = useState(String(now.getFullYear()));

  const yearOptions = Array.from({ length: 7 }, (_, index) => {
    return String(now.getFullYear() - 3 + index);
  });

  async function loadData() {
    setLoading(true);

    const [
      unitsResult,
      availableResult,
      soldResult,
      serviceResult,
      operationalResult,
      preOrderResult,
      tradeInResult,
      sellRequestResult,
    ] = await Promise.all([
      supabase.from("units").select("*").order("created_at", { ascending: false }),
      supabase
        .from("available_units")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("sold_units")
        .select("*")
        .order("tanggal_terjual", { ascending: false }),
      supabase
        .from("service_history")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("operational_costs")
        .select("*")
        .order("tanggal_biaya", { ascending: false }),
      supabase
        .from("pre_orders")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("trade_ins")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("sell_iphone_requests")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (unitsResult.error) console.error(unitsResult.error);
    if (availableResult.error) console.error(availableResult.error);
    if (soldResult.error) console.error(soldResult.error);
    if (serviceResult.error) console.error(serviceResult.error);
    if (operationalResult.error) console.error(operationalResult.error);
    if (preOrderResult.error) console.error(preOrderResult.error);
    if (tradeInResult.error) console.error(tradeInResult.error);
    if (sellRequestResult.error) console.error(sellRequestResult.error);

    setUnits(unitsResult.data || []);
    setAvailableUnits(availableResult.data || []);
    setSoldUnits(soldResult.data || []);
    setServiceHistory(serviceResult.data || []);
    setOperationalCosts(operationalResult.data || []);
    setPreOrders(preOrderResult.data || []);
    setTradeIns(tradeInResult.data || []);
    setSellRequests(sellRequestResult.data || []);

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function isSameMonthYear(dateValue, month, year) {
    if (!dateValue) return false;

    const date = new Date(dateValue);
    const rowMonth = String(date.getMonth() + 1).padStart(2, "0");
    const rowYear = String(date.getFullYear());

    return rowMonth === month && rowYear === year;
  }

  function countByStatus(rows) {
    return rows.reduce((result, row) => {
      const status = row.status || "Pengajuan Masuk";
      result[status] = (result[status] || 0) + 1;
      return result;
    }, {});
  }

  const selectedMonthLabel =
    monthOptions.find((month) => month.value === selectedMonth)?.label || "-";

  const monthlyUnits = units.filter((row) =>
    isSameMonthYear(row.created_at, selectedMonth, selectedYear)
  );

  const monthlyAvailableUnits = availableUnits.filter((row) =>
    isSameMonthYear(row.created_at, selectedMonth, selectedYear)
  );

  const monthlySoldUnits = soldUnits.filter((row) =>
    isSameMonthYear(row.tanggal_terjual, selectedMonth, selectedYear)
  );

  const monthlyServices = serviceHistory.filter((row) =>
    isSameMonthYear(row.created_at, selectedMonth, selectedYear)
  );

  const monthlyOperationalCosts = operationalCosts.filter((row) =>
    isSameMonthYear(row.tanggal_biaya, selectedMonth, selectedYear)
  );

  const monthlyPreOrders = preOrders.filter((row) =>
    isSameMonthYear(row.created_at, selectedMonth, selectedYear)
  );

  const monthlyTradeIns = tradeIns.filter((row) =>
    isSameMonthYear(row.created_at, selectedMonth, selectedYear)
  );

  const monthlySellRequests = sellRequests.filter((row) =>
    isSameMonthYear(row.created_at, selectedMonth, selectedYear)
  );

  const totalHargaBeli = monthlySoldUnits.reduce((total, row) => {
    return total + Number(row.harga_beli || 0);
  }, 0);

  const totalHargaJual = monthlySoldUnits.reduce((total, row) => {
    return total + Number(row.harga_jual_final || 0);
  }, 0);

  const totalBiayaServis = monthlySoldUnits.reduce((total, row) => {
    return total + Number(row.total_biaya_servis || 0);
  }, 0);

  const totalBiayaOperasional = monthlyOperationalCosts.reduce((total, row) => {
    return total + Number(row.nominal || 0);
  }, 0);

  const profitKotor = monthlySoldUnits.reduce((total, row) => {
    return total + Number(row.profit || 0);
  }, 0);

  const profitBersih = profitKotor - totalBiayaOperasional;

  const totalServiceInput = monthlyServices.reduce((total, row) => {
    return total + Number(row.biaya_servis || 0);
  }, 0);

  const statusPO = countByStatus(monthlyPreOrders);
  const statusTT = countByStatus(monthlyTradeIns);
  const statusJual = countByStatus(monthlySellRequests);

  const soldTableRows = useMemo(() => {
    return monthlySoldUnits.map((row) => ({
      kode_unit: row.kode_unit || "-",
      seri: row.seri || "-",
      varian: row.varian || "-",
      storage: row.storage || "-",
      harga_beli: Number(row.harga_beli || 0),
      harga_jual: Number(row.harga_jual_final || 0),
      servis: Number(row.total_biaya_servis || 0),
      profit: Number(row.profit || 0),
    }));
  }, [monthlySoldUnits]);

  function exportCSV() {
    const headers = [
      "Kode Unit",
      "Seri iPhone",
      "Varian",
      "Storage",
      "Harga Beli",
      "Harga Jual",
      "Biaya Servis",
      "Profit",
    ];

    const csvRows = soldTableRows.map((row) => [
      row.kode_unit,
      row.seri,
      row.varian,
      row.storage,
      row.harga_beli,
      row.harga_jual,
      row.servis,
      row.profit,
    ]);

    const csvContent = [headers, ...csvRows]
      .map((row) =>
        row
          .map((item) => {
            const value = String(item ?? "");
            return `"${value.replaceAll('"', '""')}"`;
          })
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `laporan-${selectedMonth}-${selectedYear}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  }

  async function exportPDF() {
    if (!reportRef.current) return;

    setExporting(true);

    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save(`laporan-${selectedMonth}-${selectedYear}.pdf`);
    } catch (error) {
      console.error(error);
      alert("Gagal export PDF.");
    }

    setExporting(false);
  }

  return (
    <DrawerLayout active="Laporan" type="admin">
      <PageHeader
        title="Laporan"
        description="Laporan bulanan toko berdasarkan unit, transaksi, servis, pengajuan customer, dan profit."
        action={
          <div className="flex flex-wrap gap-3 no-print">
            <button className="btn-secondary" onClick={exportCSV}>
              Export CSV
            </button>

            <button
              className="btn-primary"
              onClick={exportPDF}
              disabled={exporting}
            >
              {exporting ? "Membuat PDF..." : "Export PDF"}
            </button>
          </div>
        }
      />

      <div className="card mb-6 no-print">
        <div className="grid gap-4 md:grid-cols-2">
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
        </div>
      </div>

      <div
        ref={reportRef}
        className="rounded-[32px] border border-gray-200 bg-white p-6 shadow-sm md:p-8"
      >
        <div className="mb-8 border-b border-gray-200 pb-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-gray-400">
                mygadget.jkt
              </p>

              <h2 className="mt-2 text-3xl font-black text-gray-900">
                Laporan {selectedMonthLabel} {selectedYear}
              </h2>

              <p className="mt-2 text-sm font-bold text-gray-500">
                Generated dari data admin mygadget.jkt.
              </p>
            </div>

            <div className="rounded-[20px] bg-gray-100 px-5 py-3 text-sm font-black text-gray-700">
              Periode: {selectedMonthLabel} {selectedYear}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="rounded-[28px] border border-gray-200 bg-gray-50 p-6">
            <p className="font-bold text-gray-500">Memuat laporan...</p>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h3 className="mb-4 text-xl font-black text-gray-900">
                Ringkasan Utama
              </h3>

              <div className="grid gap-5 md:grid-cols-4">
                <SummaryCard title="Unit Masuk" value={monthlyUnits.length} />
                <SummaryCard
                  title="Unit Tersedia"
                  value={monthlyAvailableUnits.length}
                />
                <SummaryCard title="Unit Terjual" value={monthlySoldUnits.length} />
                <SummaryCard
                  title="Total Harga Beli"
                  value={formatRupiah(totalHargaBeli)}
                />
                <SummaryCard
                  title="Total Harga Jual"
                  value={formatRupiah(totalHargaJual)}
                />
                <SummaryCard
                  title="Total Biaya Servis"
                  value={formatRupiah(totalBiayaServis)}
                />
                <SummaryCard
                  title="Biaya Operasional"
                  value={formatRupiah(totalBiayaOperasional)}
                />
                <SummaryCard
                  title="Profit Kotor"
                  value={formatRupiah(profitKotor)}
                />
                <SummaryCard
                  title="Profit Bersih"
                  value={formatRupiah(profitBersih)}
                />
                <SummaryCard
                  title="Pre-Order Masuk"
                  value={monthlyPreOrders.length}
                />
                <SummaryCard
                  title="Tuker Tambah Masuk"
                  value={monthlyTradeIns.length}
                />
                <SummaryCard
                  title="Jual iPhoneMu Masuk"
                  value={monthlySellRequests.length}
                />
              </div>
            </div>

            <div className="mb-8">
              <h3 className="mb-4 text-xl font-black text-gray-900">
                Status Pengajuan Customer
              </h3>

              <div className="grid gap-5 lg:grid-cols-3">
                <StatusBox title="Status Pre-Order" data={statusPO} />
                <StatusBox title="Status Tuker Tambah" data={statusTT} />
                <StatusBox title="Status Jual iPhoneMu" data={statusJual} />
              </div>
            </div>

            <div className="mb-8 grid gap-5 lg:grid-cols-2">
              <div className="rounded-[28px] border border-gray-200 bg-gray-50 p-6">
                <h2 className="text-2xl font-black text-gray-900">
                  Ringkasan Servis
                </h2>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <SummaryMini
                    title="Input Servis Bulan Ini"
                    value={monthlyServices.length}
                  />
                  <SummaryMini
                    title="Total Biaya Servis Input"
                    value={formatRupiah(totalServiceInput)}
                  />
                </div>
              </div>

              <div className="rounded-[28px] border border-gray-200 bg-gray-50 p-6">
                <h2 className="text-2xl font-black text-gray-900">
                  Ringkasan Operasional
                </h2>

                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <SummaryMini
                    title="Jumlah Biaya"
                    value={monthlyOperationalCosts.length}
                  />
                  <SummaryMini
                    title="Total Operasional"
                    value={formatRupiah(totalBiayaOperasional)}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-gray-200 bg-gray-50 p-6">
              <div className="mb-5">
                <h2 className="text-2xl font-black text-gray-900">
                  Detail Unit Terjual
                </h2>

                <p className="mt-2 text-sm font-bold text-gray-500">
                  Data ini juga yang diexport ke CSV.
                </p>
              </div>

              <div className="overflow-x-auto rounded-[22px] border border-gray-200 bg-white">
                <table>
                  <thead>
                    <tr>
                      <th>Kode Unit</th>
                      <th>Seri iPhone</th>
                      <th>Varian</th>
                      <th>Storage</th>
                      <th>Harga Beli</th>
                      <th>Harga Jual</th>
                      <th>Biaya Servis</th>
                      <th>Profit</th>
                    </tr>
                  </thead>

                  <tbody>
                    {soldTableRows.length === 0 && (
                      <tr>
                        <td colSpan={8}>Belum ada unit terjual di bulan ini.</td>
                      </tr>
                    )}

                    {soldTableRows.map((row, index) => (
                      <tr key={`${row.kode_unit}-${index}`}>
                        <td>{row.kode_unit}</td>
                        <td>{row.seri}</td>
                        <td>{row.varian}</td>
                        <td>{row.storage}</td>
                        <td>{formatRupiah(row.harga_beli)}</td>
                        <td>{formatRupiah(row.harga_jual)}</td>
                        <td>{formatRupiah(row.servis)}</td>
                        <td>{formatRupiah(row.profit)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </DrawerLayout>
  );
}

function SummaryCard({ title, value }) {
  return (
    <div className="rounded-[26px] border border-gray-200 bg-gray-50 p-6">
      <p className="text-xs font-black uppercase tracking-wide text-gray-400">
        {title}
      </p>

      <h2 className="mt-3 text-2xl font-black text-gray-900">{value}</h2>
    </div>
  );
}

function SummaryMini({ title, value }) {
  return (
    <div className="rounded-[22px] border border-gray-200 bg-white p-5">
      <p className="text-xs font-black uppercase tracking-wide text-gray-400">
        {title}
      </p>

      <h3 className="mt-2 text-xl font-black text-gray-900">{value}</h3>
    </div>
  );
}

function StatusBox({ title, data }) {
  const entries = Object.entries(data || {});

  return (
    <div className="rounded-[28px] border border-gray-200 bg-gray-50 p-6">
      <h2 className="text-xl font-black text-gray-900">{title}</h2>

      <div className="mt-5 space-y-3">
        {entries.length === 0 ? (
          <p className="text-sm font-bold text-gray-500">Belum ada data.</p>
        ) : (
          entries.map(([status, total]) => (
            <div
              key={status}
              className="flex items-center justify-between rounded-[18px] border border-gray-200 bg-white p-4"
            >
              <span className="text-sm font-black text-gray-700">{status}</span>
              <span className="text-lg font-black text-gray-900">{total}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}