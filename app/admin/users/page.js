import AdminTablePage from "@/components/AdminTablePage";

export default function Page() {
  return (
    <AdminTablePage
      active="Users"
      title="Users"
      description="Kelola akun admin dan karyawan."
      table="users_internal"
      columns={[
        { key: "name", label: "Nama" },
        { key: "username", label: "Username" },
        { key: "role", label: "Role" },
        { key: "status", label: "Status", type: "status" },
      ]}
      detailFields={[]}
      formFields={[
        {
          label: "Nama",
          name: "name",
          type: "text",
          required: true,
        },
        {
          label: "Username",
          name: "username",
          type: "text",
          required: true,
        },
        {
          label: "Password",
          name: "password",
          type: "password",
          required: true,
        },
        {
          label: "Role",
          name: "role",
          type: "select",
          options: ["Admin", "Karyawan"],
          required: true,
        },
        {
          label: "Status",
          name: "status",
          type: "select",
          options: ["Aktif", "Non-aktif"],
          required: true,
        },
      ]}
      canAdd={true}
      canEdit={true}
      canDelete={true}
    />
  );
}