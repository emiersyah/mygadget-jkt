import AdminTablePage from "@/components/AdminTablePage";

export default function Page() {
  return (
    <AdminTablePage
      active="Unit Masuk"
      title="Unit Masuk"
      description="Tanggal masuk, kode unit, dan lokasi dibuat otomatis oleh sistem."
      table="units"
      columns={[
        { key: "kode_unit", label: "Kode Unit" },
        { key: "seri", label: "Seri iPhone" },
        { key: "varian", label: "Varian" },
        { key: "storage", label: "Storage" },
      ]}
      detailFields={[
        { key: "created_at", label: "Tanggal Masuk", type: "date" },
        { key: "imei", label: "IMEI" },
        { key: "warna", label: "Warna" },
        { key: "sumber_unit", label: "Sumber Unit" },
        { key: "harga_beli", label: "Harga Beli", type: "money" },
        { key: "lokasi", label: "Lokasi", type: "maps" },
        { key: "catatan", label: "Catatan" },
        { key: "foto_url", label: "Foto", type: "image" },
      ]}
      formFields={[
        {
          label: "Seri iPhone",
          name: "seri",
          type: "select",
          options: [
            "iPhone XR",
            "iPhone 11",
            "iPhone 12",
            "iPhone 13",
            "iPhone 14",
            "iPhone 15",
            "iPhone 16",
          ],
          required: true,
        },
        {
          label: "Varian",
          name: "varian",
          type: "select",
          options: ["Mini", "Basic", "Pro", "Pro Max"],
          required: true,
        },
        {
          label: "Storage",
          name: "storage",
          type: "select",
          options: ["64GB", "128GB", "256GB", "512GB", "1TB"],
          required: true,
        },
        {
          label: "Warna",
          name: "warna",
          type: "text",
          required: true,
        },
        {
          label: "IMEI",
          name: "imei",
          type: "text",
          required: true,
        },
        {
          label: "Sumber Unit",
          name: "sumber_unit",
          type: "select",
          options: ["Supplier", "Seller"],
          required: true,
        },
        {
          label: "Harga Beli",
          name: "harga_beli",
          type: "number",
          required: true,
        },
        {
          label: "Catatan",
          name: "catatan",
          type: "textarea",
          full: true,
        },
        {
          label: "Foto",
          name: "foto_url",
          type: "file",
          bucket: "unit-photos",
          full: true,
        },
      ]}
      codeField="kode_unit"
      codePrefix="MG"
      canAdd={true}
    />
  );
}