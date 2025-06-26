"use client"

import {
  Box,
  Brain,
  BrickWallFire,
  Globe,
  HistoryIcon,
  type LucideIcon,
  PanelsLeftBottom,
  PanelsLeftBottomIcon
} from "lucide-react"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {usePathname, useRouter} from "next/navigation";
import {useEffect, useState} from "react";

const navItems: {
  name: string
  icon: LucideIcon
  path: string
}[] = [
  {
    name: "Holdings",
    icon: Box,
    path: "/portfolios/[id]/holdings"
  },
  {
    name: "Tree Map",
    icon: PanelsLeftBottom,
    path: "/portfolios/[id]/treemap"
  },
  {
    name: "Universe",
    icon: Globe,
    path: "/portfolios/[id]/universe"
  },
  {
    name: "Strategy",
    icon: Brain,
    path: "/portfolios/[id]/strategy"
  },
  // {
  //   name: "Back Tests",
  //   icon: HistoryIcon,
  //   path: "/portfolios/[id]/back-tests"
  // }
]

export function NavPortfolio() {
  const router = useRouter()
  const pathName = usePathname()
  const [portfolioId, setPortfolioId] = useState<string | null>(null);

  useEffect(()=>{
    const id = localStorage.getItem("portfolioId");
    setPortfolioId(id);
  }, [pathName])

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Portfolio</SidebarGroupLabel>
      <SidebarMenu>
        {navItems.map((item) => {
          const target = portfolioId ? item.path.replace("[id]", portfolioId) : null
          const isActive = pathName === target

          return (
            <SidebarMenuItem key={item.name} onClick={()=>{
              router.push(target ? target : "/explore/securities")
            }}>
              <SidebarMenuButton
                disabled={!target}
                isActive={isActive}
                tooltip={`Portfolio ${item.name}`}
              >
                {item.icon && <item.icon />}
                <span>{item.name}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
