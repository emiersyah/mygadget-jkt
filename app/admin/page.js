import DrawerLayout from "@/components/DrawerLayout";
import PageHeader from "@/components/PageHeader";

export default function AdminDashboard() {
  return (
    <DrawerLayout active="Dashboard">
      <PageHeader title="Dashboard" description="Ringkasan toko mygadget.jkt." />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {[
          ["Total Unit Tersedia", "12"],
          ["Pengajuan Pre-Order", "5"],
          ["Pengajuan Tuker Tambah", "3"],
          ["Pengajuan Jual iPhoneMu", "4"]
        ].map(([label, value]) => (
          <div className="card" key={label}>
            <span className="text-xs font-black text-gray-500">{label}</span>
            <strong className="mt-3 block text-3xl font-black">{value}</strong>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="text-2xl font-black">Persentase Unit Masuk & Terjual</h2>
          <div className="mt-6 flex h-64 items-center justify-center rounded-[28px] bg-gray-100 font-black text-gray-500">
            Grafik / Diagram
          </div>
        </div>

        <div className="card">
          <h2 className="text-2xl font-black">Aktivitas Terbaru</h2>
          <div className="mt-5 grid gap-3 text-sm font-bold text-gray-600">
            <p>Unit baru masuk - MG-0010626</p>
            <p>PO baru masuk - PO-0010626</p>
            <p>TT baru masuk - TT-0010626</p>
          </div>
        </div>
      </div>
    </DrawerLayout>
  );
}
