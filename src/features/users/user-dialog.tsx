"use client";

import { EntityDialog } from "@/features/admin/components/entity-dialog";
import type { FormField, SelectOption } from "@/features/admin/form-fields";
import { toDateInput } from "@/lib/dates";
import type { User } from "@/types/api";

import { saveUser } from "./actions";
import { userSchema } from "./schema";

interface UserDialogProps {
  user?: User;
  roles: SelectOption[];
}

// The API accepts these fields only for existing users
const profileFields: FormField[] = [
  { name: "birthdate", label: "Fecha de nacimiento", type: "date", wide: true },
  { name: "img_profile", label: "URL de la foto de perfil", type: "url", wide: true },
  { name: "img_banner", label: "URL de la imagen de portada", type: "url", wide: true },
];

export function UserDialog({ user, roles }: UserDialogProps) {
  const accountFields: FormField[] = [
    {
      name: "username",
      label: "Correo electrónico",
      type: "email",
      description: "Identifica la cuenta. No se le envía ningún mensaje.",
      wide: true,
    },
    { name: "name", label: "Nombre", type: "text" },
    { name: "last_name", label: "Apellidos", type: "text" },
    { name: "role_id", label: "Rol", type: "select", options: roles, wide: true },
  ];

  return (
    <EntityDialog
      entityName="usuario"
      entity={user && { id: user.id, label: user.username }}
      fields={user ? [...accountFields, ...profileFields] : accountFields}
      schema={userSchema}
      defaultValues={{
        username: user?.username ?? "",
        name: user?.name ?? "",
        last_name: user?.last_name ?? "",
        role_id: String(user?.role.id ?? ""),
        birthdate: toDateInput(user?.birthdate),
        img_profile: user?.img_profile ?? "",
        img_banner: user?.img_banner ?? "",
      }}
      save={saveUser}
    />
  );
}
