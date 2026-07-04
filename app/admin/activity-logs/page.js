import AdminTablePage from "@/components/AdminTablePage";

export default function Page() {
  return (
    <AdminTablePage
      type="admin"
      active="Log Aktivitas"
      title="Log Aktivitas"
      description="Log otomatis aktivitas admin/karyawan."
      table="activity_logs"
      columns={[
        { key: "created_at", label: "Waktu", type: "date" },
        { key: "user_name", label: "Nama User" },
        { key: "role", label: "Role" },
        { key: "activity", label: "Aktivitas" },
        { key: "detail", label: "Detail" },
      ]}
      detailFields={[
        { key: "created_at", label: "Waktu", type: "date" },
        { key: "user_name", label: "Nama User" },
        { key: "role", label: "Role" },
        { key: "activity", label: "Aktivitas" },
        { key: "detail", label: "Detail" },
      ]}
      formFields={[]}
      buttonLabel=""
      canAdd={false}
      canEdit={false}
      canDelete={false}
      codeField={null}
      codePrefix={null}
    />
  );
}