"use client";

import {
  CalendarDaysIcon,
  ChartColumnIcon,
  ClipboardListIcon,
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
  { href: "/admin/player-teams", label: "Jugadores por equipo", icon: ShirtIcon },
  { href: "/admin/matches", label: "Partidos", icon: SwordsIcon },
  { href: "/admin/lineups", label: "Alineaciones", icon: ClipboardListIcon },
  { href: "/admin/player-stats", label: "Estadísticas", icon: ChartColumnIcon },
  { href: "/admin/team-stats", label: "Clasificación", icon: TrophyIcon },
  { href: "/admin/articles", label: "Noticias", icon: NewspaperIcon },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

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
            <SidebarMenu>
              {ADMIN_LINKS.map(({ href, label, icon: Icon }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton
                    isActive={pathname === href}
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
