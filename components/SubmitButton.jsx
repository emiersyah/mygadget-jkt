export default function SubmitButton({ children = "Simpan", loading }) {
  return (
    <button className="btn-primary w-full lg:w-auto" disabled={loading}>
      {loading ? "Menyimpan..." : children}
    </button>
  );
}
