"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";
import { supabase } from "@/lib/supabaseClient";
import { formatRupiah } from "@/lib/helpers";

const monthOptions = [
  { value: "01", label: "Januari", short: "Jan" },
  { value: "02", label: "Februari", short: "Feb" },
  { value: "03", label: "Maret", short: "Mar" },
  { value: "04", label: "April", short: "Apr" },
  { value: "05", label: "Mei", short: "Mei" },
  { value: "06", label: "Juni", short: "Jun" },
  { value: "07", label: "Juli", short: "Jul" },
  { value: "08", label: "Agustus", short: "Agu" },
  { value: "09", label: "September", short: "Sep" },
  { value: "10", label: "Oktober", short: "Okt" },
  { value: "11", label: "November", short: "Nov" },
  { value: "12", label: "Des" },
];

export default function Page() {
  const now = new Date();

  const [soldUnits, setSoldUnits] = useState([]);
  const [units, setUnits] = useState([]);
  const [serviceHistory, setServiceHistory] = useState([]);
  const [operationalCosts, setOperationalCosts] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState(
    String(now.getMonth() + 1).padStart(2, "0")
  );

  const [selectedYear, setSelectedYear] = useState(String(now.getFullYear()));

  async function loadData() {
    const { data: soldData, error: soldError } = await supabase
      .from("sold_units")
      .select("*")
      .order("tanggal_terjual", { ascending: false });

    if (soldError) {
      console.error(soldError);
    }

    const { data: unitData, error: unitError } = await supabase
      .from("units")
      .select("*")
      .order("created_at", { ascending: false });

    if (unitError) {
      console.error(unitError);
    }

    const { data: serviceData, error: serviceError } = await supabase
      .from("service_history")
      .select("*")
      .order("created_at", { ascending: false });

    if (serviceError) {
      console.error(serviceError);
    }

    const { data: costData, error: costError } = await supabase
      .from("operational_costs")
      .select("*")
      .order("tanggal_biaya", { ascending: false });

    if (costError) {
      console.error(costError);
    }

    setSoldUnits(soldData || []);
    setUnits(unitData || []);
    setServiceHistory(serviceData || []);
    setOperationalCosts(costData || []);
  }

  useEffect(() => {
    loadData();
  }, []);

  const yearOptions = Array.from({ length: 7 }, (_, index) => {
    return String(now.getFullYear() - 3 + index);
  });

  function isSameMonthYear(dateValue, month, year) {
    if (!dateValue) return false;

    const date = new Date(dateValue);
    const rowMonth = String(date.getMonth() + 1).padStart(2, "0");
    const rowYear = String(date.getFullYear());

    return rowMonth === month && rowYear === year;
  }

  function findUnit(row) {
    return (
      units.find((unit) => unit.id === row.unit_id) ||
      units.find(
        (unit) =>
          unit.kode_unit &&
          row.kode_unit &&
          String(unit.kode_unit) === String(row.kode_unit)
      ) ||
      units.find(
        (unit) => unit.imei && row.imei && String(unit.imei) === String(row.imei)
      ) ||
      null
    );
  }

  function getServices(row) {
    return serviceHistory.filter((service) => {
      const sameKode =
        service.kode_unit &&
        row.kode_unit &&
        String(service.kode_unit) === String(row.kode_unit);

      const sameImei =
        service.imei && row.imei && String(service.imei) === String(row.imei);

      return sameKode || sameImei;
    });
  }

  const enrichedSoldUnits = soldUnits.map((row) => {
    const unit = findUnit(row);
    const services = getServices(row);

    const totalBiayaServisFromHistory = services.reduce((total, service) => {
      return total + Number(service.biaya_servis || 0);
    }, 0);

    const hargaBeli = Number(row.harga_beli || unit?.harga_beli || 0);
    const hargaJual = Number(row.harga_jual_final || 0);
    const biayaServis = Number(
      row.total_biaya_servis || totalBiayaServisFromHistory || 0
    );

    const profitUnit = hargaJual - hargaBeli - biayaServis;

    return {
      ...row,
      unit_masuk: unit,
      services,
      tanggal_masuk: unit?.created_at || null,
      warna: unit?.warna || row.warna || "",
      harga_beli_final: hargaBeli,
      harga_jual_final_number: hargaJual,
      total_biaya_servis_final: biayaServis,
      profit_unit_final: profitUnit,
    };
  });

  const monthlyRows = enrichedSoldUnits.filter((row) => {
    return isSameMonthYear(row.tanggal_terjual, selectedMonth, selectedYear);
  });

  const monthlyOperationalCosts = operationalCosts.filter((row) => {
    return isSameMonthYear(row.tanggal_biaya, selectedMonth, selectedYear);
  });

  const totalUnitTerjual = monthlyRows.length;

  const totalHargaBeli = monthlyRows.reduce((total, row) => {
    return total + Number(row.harga_beli_final || 0);
  }, 0);

  const totalHargaJual = monthlyRows.reduce((total, row) => {
    return total + Number(row.harga_jual_final_number || 0);
  }, 0);

  const totalBiayaServis = monthlyRows.reduce((total, row) => {
    return total + Number(row.total_biaya_servis_final || 0);
  }, 0);

  const totalBiayaOperasional = monthlyOperationalCosts.reduce((total, row) => {
    return total + Number(row.nominal || 0);
  }, 0);

  const profitKotor = monthlyRows.reduce((total, row) => {
    return total + Number(row.profit_unit_final || 0);
  }, 0);

  const profitBersih = profitKotor - totalBiayaOperasional;

  const chartMonthlyProfit = useMemo(() => {
    return monthOptions.map((month) => {
      const rowsInMonth = enrichedSoldUnits.filter((row) => {
        return isSameMonthYear(row.tanggal_terjual, month.value, selectedYear);
      });

      const costsInMonth = operationalCosts.filter((row) => {
        return isSameMonthYear(row.tanggal_biaya, month.value, selectedYear);
      });

      const grossProfit = rowsInMonth.reduce((total, row) => {
        return total + Number(row.profit_unit_final || 0);
      }, 0);

      const operationalCost = costsInMonth.reduce((total, row) => {
        return total + Number(row.nominal || 0);
      }, 0);

      return {
        month: month.short || month.label,
        profit: grossProfit - operationalCost,
      };
    });
  }, [enrichedSoldUnits, operationalCosts, selectedYear]);

  const maxMonthlyProfit = Math.max(
    ...chartMonthlyProfit.map((item) => Math.abs(item.profit)),
    1
  );

  const selectedMonthLabel =
    monthOptions.find((month) => month.value === selectedMonth)?.label || "-";

  function getPercent(value, total) {
    if (!total || total <= 0) return 0;
    return Math.round((value / total) * 100);
  }

  const donutTotal = totalHargaBeli + totalBiayaServis + profitKotor;

  const modalPercent = getPercent(totalHargaBeli, donutTotal);
  const servisPercent = getPercent(totalBiayaServis, donutTotal);
  const profitPercent = getPercent(profitKotor, donutTotal);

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

  function renderValue(value) {
    if (value === null || value === undefined || value === "") return "-";
    return String(value);
  }

  return (
    <DrawerLayout active="Profit" type="admin">
      <PageHeader
        title="Profit"
        description="Laporan profit bulanan dari unit terjual, biaya servis, dan biaya operasional."
      />

      <div className="card mb-6">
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

      <div className="mb-6 grid gap-6 md:grid-cols-4">
        <SummaryCard title="Total Unit Terjual" value={totalUnitTerjual} />
        <SummaryCard title="Total Harga Beli" value={formatRupiah(totalHargaBeli)} />
        <SummaryCard title="Total Harga Jual" value={formatRupiah(totalHargaJual)} />
        <SummaryCard
          title="Total Biaya Servis"
          value={formatRupiah(totalBiayaServis)}
        />
        <SummaryCard
          title="Total Biaya Operasional"
          value={formatRupiah(totalBiayaOperasional)}
        />
        <SummaryCard title="Profit Kotor" value={formatRupiah(profitKotor)} />
        <SummaryCard title="Profit Bersih" value={formatRupiah(profitBersih)} />
        <SummaryCard title="Periode" value={`${selectedMonthLabel} ${selectedYear}`} />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="text-2xl font-black">Komposisi Penjualan</h2>

          <p className="mt-2 text-sm font-bold text-gray-500">
            Modal Unit, Biaya Servis, dan Profit Kotor.
          </p>

          <div className="mt-8 flex flex-col items-center gap-8 md:flex-row">
            <div
              className="h-56 w-56 rounded-full"
              style={{
                background: `conic-gradient(#111827 0 ${modalPercent}%, #6b7280 ${modalPercent}% ${
                  modalPercent + servisPercent
                }%, #d1d5db ${modalPercent + servisPercent}% 100%)`,
              }}
            >
              <div className="flex h-full w-full items-center justify-center rounded-full p-8">
                <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white text-center">
                  <span className="text-xs font-black uppercase text-gray-400">
                    Profit
                  </span>
                  <span className="text-lg font-black">
                    {formatRupiah(profitKotor)}
                  </span>
                </div>
              </div>
            </div>

            <div className="w-full space-y-4">
              <ChartLegend
                color="bg-gray-900"
                label="Modal Unit"
                value={formatRupiah(totalHargaBeli)}
                percent={modalPercent}
              />
              <ChartLegend
                color="bg-gray-500"
                label="Biaya Servis"
                value={formatRupiah(totalBiayaServis)}
                percent={servisPercent}
              />
              <ChartLegend
                color="bg-gray-300"
                label="Profit Kotor"
                value={formatRupiah(profitKotor)}
                percent={profitPercent}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-2xl font-black">Grafik Profit Bulanan</h2>

          <p className="mt-2 text-sm font-bold text-gray-500">
            Profit bersih per bulan dalam tahun {selectedYear}.
          </p>

          <div className="mt-8 flex h-64 items-end gap-3 border-b border-gray-200 pb-4">
            {chartMonthlyProfit.map((item) => {
              const height = Math.max(
                8,
                Math.round((Math.abs(item.profit) / maxMonthlyProfit) * 210)
              );

              return (
                <div key={item.month} className="flex flex-1 flex-col items-center gap-2">
                  <div
                    className="w-full rounded-t-2xl bg-gray-900"
                    style={{
                      height: `${height}px`,
                      opacity: item.profit < 0 ? 0.35 : 1,
                    }}
                    title={`${item.month}: ${formatRupiah(item.profit)}`}
                  />

                  <span className="text-xs font-black text-gray-500">
                    {item.month}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-sm font-bold text-gray-500">
            Batang lebih transparan berarti profit bulan itu minus.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="mb-5">
          <h2 className="text-2xl font-black">Tabel Profit</h2>

          <p className="mt-2 text-sm font-bold text-gray-500">
            Klik row untuk melihat rincian profit unit.
          </p>
        </div>

        <div className="overflow-x-auto">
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
                <th>Profit Unit</th>
              </tr>
            </thead>

            <tbody>
              {monthlyRows.length === 0 && (
                <tr>
                  <td colSpan={8}>Belum ada profit di bulan ini.</td>
                </tr>
              )}

              {monthlyRows.map((row) => (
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
                    <td>{formatRupiah(row.harga_beli_final)}</td>
                    <td>{formatRupiah(row.harga_jual_final_number)}</td>
                    <td>{formatRupiah(row.total_biaya_servis_final)}</td>
                    <td>{formatRupiah(row.profit_unit_final)}</td>
                  </tr>

                  {expandedId === row.id && (
                    <tr>
                      <td colSpan={8} className="bg-gray-50">
                        <div className="grid gap-4 py-4 md:grid-cols-3">
                          <Detail
                            label="Tanggal Masuk"
                            value={formatDate(row.tanggal_masuk)}
                          />
                          <Detail
                            label="Tanggal Terjual"
                            value={formatDate(row.tanggal_terjual)}
                          />
                          <Detail label="IMEI" value={row.imei} />
                          <Detail label="Warna" value={row.warna} />
                          <Detail
                            label="Harga Beli"
                            value={formatRupiah(row.harga_beli_final)}
                          />
                          <Detail
                            label="Harga Jual"
                            value={formatRupiah(row.harga_jual_final_number)}
                          />
                          <Detail
                            label="Total Biaya Servis"
                            value={formatRupiah(row.total_biaya_servis_final)}
                          />
                          <Detail
                            label="Profit Unit"
                            value={formatRupiah(row.profit_unit_final)}
                          />

                          <div className="rounded-2xl border border-gray-200 bg-white p-4 md:col-span-3">
                            <strong className="block text-xs font-black uppercase text-gray-500">
                              Rincian Servis
                            </strong>

                            <div className="mt-4 overflow-x-auto">
                              {row.services.length === 0 ? (
                                <p className="text-sm font-bold text-gray-500">
                                  Tidak ada riwayat servis.
                                </p>
                              ) : (
                                <table>
                                  <thead>
                                    <tr>
                                      <th>Tanggal</th>
                                      <th>Jenis Servis</th>
                                      <th>Teknisi</th>
                                      <th>Biaya</th>
                                      <th>Status</th>
                                    </tr>
                                  </thead>

                                  <tbody>
                                    {row.services.map((service) => (
                                      <tr key={service.id}>
                                        <td>{formatDate(service.created_at)}</td>
                                        <td>{renderValue(service.jenis_servis)}</td>
                                        <td>{renderValue(service.teknisi)}</td>
                                        <td>{formatRupiah(service.biaya_servis)}</td>
                                        <td>{renderValue(service.status_servis)}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              )}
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
    </DrawerLayout>
  );
}

function SummaryCard({ title, value }) {
  return (
    <div className="card">
      <p className="text-sm font-black uppercase text-gray-400">{title}</p>
      <h2 className="mt-3 text-2xl font-black">{value}</h2>
    </div>
  );
}

function ChartLegend({ color, label, value, percent }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className={`h-4 w-4 rounded-full ${color}`} />
        <span className="text-sm font-black text-gray-700">{label}</span>
      </div>

      <div className="text-right">
        <p className="text-sm font-black text-gray-900">{value}</p>
        <p className="text-xs font-bold text-gray-400">{percent}%</p>
      </div>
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