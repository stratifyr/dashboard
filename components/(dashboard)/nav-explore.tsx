"use client";

import {
  Box,
  CalendarX,
  DatabaseArrowUp,
  type LucideIcon,
  PanelsTopLeft,
  Sigma,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { User } from "@/lib/types/user";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const navItems: {
  name: string;
  icon: LucideIcon;
  path: string;
  role: string | null;
}[] = [
  {
    name: "Indices",
    icon: PanelsTopLeft,
    path: "/explore/nifty-indices",
    role: null,
  },
  {
    name: "Securities",
    icon: Box,
    path: "/explore/securities",
    role: null,
  },
  {
    name: "Metrics",
    icon: Sigma,
    path: "/explore/metrics?symbol=HDFCBANK",
    role: null,
  },
  {
    name: "Holidays",
    icon: CalendarX,
    path: "/explore/holidays",
    role: "ADMIN",
  },
  {
    name: "Ingestion",
    icon: DatabaseArrowUp,
    path: "/explore/data-jobs",
    role: "ADMIN",
  },
];

type NavExploreProps = {
  user: User;
};

export function NavExplore({ user }: NavExploreProps) {
  const router = useRouter();
  const pathName = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Explore</SidebarGroupLabel>
      <SidebarMenu>
        {navItems.map((item) => {
          const enabled = item.role ? item.role === user.role : true;

          return (
            enabled && (
              <SidebarMenuItem
                key={item.name}
                onClick={() => {
                  router.push(item.path);
                }}
              >
                <SidebarMenuButton
                  isActive={pathName === item.path.split("?")[0]}
                  tooltip={`Explore ${item.name}`}
                >
                  {item.icon && <item.icon />}
                  <span>{item.name}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
