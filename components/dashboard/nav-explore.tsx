"use client";

import {Box, Layers, Sigma, type LucideIcon} from "lucide-react";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { usePathname, useRouter } from "next/navigation";

const navItems: {
  name: string;
  icon: LucideIcon;
  path: string;
}[] = [
  // {
  //   name: "Portfolios",
  //   icon: Briefcase,
  //   path: "/explore/portfolios"
  // },
  // {
  //   name: "Universes",
  //   icon: Globe,
  //   path: "/explore/universes"
  // },
  {
    name: "Securities",
    icon: Box,
    path: "/explore/securities",
  },
  {
    name: "Metrics",
    icon: Sigma,
    path: "/explore/metrics",
  },
  {
    name: "Plans",
    icon: Layers,
    path: "/explore/plans",
  },
];

export function NavExplore() {
  const router = useRouter();
  const pathName = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Explore</SidebarGroupLabel>
      <SidebarMenu>
        {navItems.map((item) => {
          return (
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
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
