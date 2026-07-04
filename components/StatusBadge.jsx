export default function StatusBadge({ status }) {
  let cls = "status-yellow";

  if (["Tersedia", "Deal", "Aktif", "Sudah Lengkap"].includes(status)) {
    cls = "status-green";
  }

  if (["Sedang Dicari", "Proses Pengecekan"].includes(status)) {
    cls = "status-blue";
  }

  if (["Canceled", "Non-aktif"].includes(status)) {
    cls = "status-red";
  }

  return <span className={`status ${cls}`}>{status}</span>;
}
