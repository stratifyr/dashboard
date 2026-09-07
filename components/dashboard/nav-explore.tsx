"use client";

import {
  Box,
  Sigma,
  type LucideIcon,
  DatabaseArrowUp,
  PanelsTopLeft,
} from "lucide-react";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { usePathname, useRouter } from "next/navigation";
import { User } from "@/lib/types/user";

const navItems: {
  name: string;
  icon: LucideIcon;
  path: string;
  role: string | null;
}[] = [
  {
    name: "Nifty Indices",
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
    path: "/explore/metrics",
    role: null,
  },
  {
    name: "Data Jobs",
    icon: DatabaseArrowUp,
    path: "/explore/data-jobs",
    role: "ADMIN",
  },
  // {
  //   name: "Plans",
  //   icon: Layers,
  //   path: "/explore/plans",
  // },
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
          const enabled = item.role ? item.role == user.role : true;

          return (
            enabled && (
              <SidebarMenuItem
                key={item.name}
                onClick={() => {
                  router.push(item.path);
                }}
              >
                <SidebarMenuButton
                  isActive={pathName == item.path}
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
