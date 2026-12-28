import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { InviteDialog } from "@/features/access/invite-dialog";
import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { parseListParams } from "@/features/admin/list-params";
import { getRoleOptions } from "@/features/admin/options";
import { deleteUser } from "@/features/users/actions";
import { usersResource, usersSorting } from "@/features/users/resource";
import { UserDialog } from "@/features/users/user-dialog";
import { formatDateTime } from "@/lib/dates";
import { ROLE_LABELS } from "@/lib/labels";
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
    cell: (user) => (
      <Badge variant="secondary">{ROLE_LABELS[user.role.name] ?? user.role.name}</Badge>
    ),
  },
  {
    header: "Acceso",
    cell: (user) => (
      <Badge variant={user.has_passkey ? "default" : "outline"}>
        {user.has_passkey ? "Activo" : "Pendiente"}
      </Badge>
    ),
  },
  { header: "Alta", sortKey: "created_at", cell: (user) => formatDateTime(user.created_at) },
];

export default function UsersPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Usuarios"
      description="Crea las cuentas del equipo e invita a cada persona con un enlace."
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
          <InviteDialog userId={user.id} name={user.name} hasAccess={user.has_passkey} />
          <UserDialog user={user} roles={roles} />
          <DeleteDialog id={user.id} label={`al usuario ${user.username}`} action={deleteUser} />
        </>
      )}
    />
  );
}
