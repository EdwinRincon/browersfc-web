"use client";

import {
  CalendarDaysIcon,
  ChartColumnIcon,
  HomeIcon,
  NewspaperIcon,
  ShieldIcon,
  ShirtIcon,
  SwordsIcon,
  TrophyIcon,
  UserCogIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

interface AdminLink {
  href: Route;
  label: string;
  icon: LucideIcon;
}

const ADMIN_LINKS: readonly AdminLink[] = [
  { href: "/admin/users", label: "Usuarios", icon: UserCogIcon },
  { href: "/admin/seasons", label: "Temporadas", icon: CalendarDaysIcon },
  { href: "/admin/teams", label: "Equipos", icon: ShieldIcon },
  { href: "/admin/players", label: "Jugadores", icon: UsersIcon },
  { href: "/admin/squads", label: "Plantillas", icon: ShirtIcon },
  { href: "/admin/matches", label: "Partidos", icon: SwordsIcon },
  { href: "/admin/standings", label: "Clasificación", icon: TrophyIcon },
  { href: "/admin/player-stats", label: "Estadísticas", icon: ChartColumnIcon },
  { href: "/admin/articles", label: "Noticias", icon: NewspaperIcon },
];

export function AdminSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <span className="truncate px-2 py-1 font-bold group-data-[collapsible=icon]:hidden">
          Browers FC
        </span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Administración</SidebarGroupLabel>
          <SidebarGroupContent>
            {/* The address is unknown while prerendering a dynamic route. Only the links wait for
                it: the sidebar itself must hydrate together with its provider. */}
            <Suspense fallback={<AdminLinks />}>
              <CurrentAdminLinks />
            </Suspense>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Volver a la web" render={<Link href="/" />}>
              <HomeIcon />
              <span>Volver a la web</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function CurrentAdminLinks() {
  return <AdminLinks pathname={usePathname()} />;
}

function AdminLinks({ pathname }: { pathname?: string }) {
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarMenu>
      {ADMIN_LINKS.map(({ href, label, icon: Icon }) => (
        <SidebarMenuItem key={href}>
          <SidebarMenuButton
            isActive={pathname === href || pathname?.startsWith(`${href}/`)}
            tooltip={label}
            onClick={() => setOpenMobile(false)}
            render={<Link href={href} />}
          >
            <Icon />
            <span>{label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
