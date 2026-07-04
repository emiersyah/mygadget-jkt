import AdminTablePage from "@/components/AdminTablePage";

export default function Page() {
  return (
    <AdminTablePage
      active="Customer"
      title="Customer"
      description="Database customer otomatis dari form customer."
      table="customers"
      columns={[
        { key: "name", label: "Nama Customer" },
        { key: "whatsapp", label: "Nomor WhatsApp" },
        { key: "created_at", label: "Tanggal Masuk", type: "date" },
      ]}
      formFields={[]}
      codeField={null}
      codePrefix={null}
      canAdd={false}
    />
  );
}