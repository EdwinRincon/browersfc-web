import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { parseListParams } from "@/features/admin/list-params";
import { getRoleOptions } from "@/features/admin/options";
import { deleteUser } from "@/features/users/actions";
import { usersResource, usersSorting } from "@/features/users/resource";
import { UserDialog } from "@/features/users/user-dialog";
import { formatDateTime } from "@/lib/dates";
import type { User } from "@/types/api";

export const metadata: Metadata = { title: "Usuarios" };

type Props = PageProps<"/admin/users">;

const columns: Column<User>[] = [
  { header: "Correo electrónico", sortKey: "username", cell: (user) => user.username },
  { header: "Nombre", sortKey: "name", cell: (user) => user.name },
  { header: "Apellidos", sortKey: "last_name", cell: (user) => user.last_name },
  {
    header: "Rol",
    sortKey: "role_name",
    cell: (user) => <Badge variant="secondary">{user.role.name}</Badge>,
  },
  { header: "Alta", sortKey: "created_at", cell: (user) => formatDateTime(user.created_at) },
];

export default function UsersPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Usuarios"
      description="Gestiona las cuentas y sus roles."
      actions={<CreateUser />}
    >
      <UsersTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function CreateUser() {
  return <UserDialog roles={await getRoleOptions()} />;
}

async function UsersTable({ searchParams }: Pick<Props, "searchParams">) {
  const params = parseListParams(await searchParams, usersSorting);
  const [data, roles] = await Promise.all([usersResource.list(params), getRoleOptions()]);

  return (
    <DataTable
      caption="Usuarios"
      columns={columns}
      data={data}
      params={params}
      rowActions={(user) => (
        <>
          <UserDialog user={user} roles={roles} />
          <DeleteDialog id={user.id} label={`al usuario ${user.username}`} action={deleteUser} />
        </>
      )}
    />
  );
}
