"use client";

import { KeyRoundIcon, LayoutDashboardIcon, LogOutIcon, VideoIcon } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout } from "@/lib/auth/actions";
import type { Account } from "@/lib/auth/session";

export function AccountDropdown({ name, email, image, canAdminister }: Account) {
  const [isPending, startTransition] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Menú de usuario"
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        <Avatar>
          <AvatarImage src={image} alt="" referrerPolicy="no-referrer" />
          <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block truncate text-foreground">{name}</span>
            <span className="block truncate font-normal">{email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {canAdminister && (
          <DropdownMenuItem render={<Link href="/admin" />}>
            <LayoutDashboardIcon />
            Administración
          </DropdownMenuItem>
        )}
        <DropdownMenuItem render={<Link href="/broadcast" />}>
          <VideoIcon />
          Emitir
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/account" />}>
          <KeyRoundIcon />
          Mi acceso
        </DropdownMenuItem>
        <DropdownMenuItem disabled={isPending} onClick={() => startTransition(() => logout())}>
          <LogOutIcon />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
