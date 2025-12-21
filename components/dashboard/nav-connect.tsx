"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { CircleSmall } from "lucide-react";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { User } from "@/lib/types/user";

const navItems: {
  name: string;
  path: string;
}[] = [
  {
    name: "Zerodha",
    path: "https://kite.zerodha.com/connect/login?api_key=vrmuq3dlpzfal55e",
  },
];

type NavConnectProps = {
  user: User;
};

export function NavConnect({ user }: NavConnectProps) {
  const router = useRouter();
  const pathName = usePathname();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Connect</SidebarGroupLabel>
      <SidebarMenu>
        {navItems.map((item) => {
          const userBroker = user.userBrokers?.find(
            (b) => b.broker.toUpperCase() === item.name.toUpperCase(),
          );

          const isTokenExpired = userBroker?.tokenExpiry
            ? new Date(userBroker.tokenExpiry).getTime() < Date.now()
            : true;

          return (
            <SidebarMenuItem
              key={item.name}
              onClick={() => {
                router.push(item.path);
              }}
            >
              <SidebarMenuButton
                isActive={pathName == item.path}
                tooltip={`Connect ${item.name}`}
              >
                <div className="flex flex-row gap-2 items-center">
                  <Image
                    src={`/brokers/${item.name.toUpperCase()}.svg`}
                    alt={item.name}
                    width={18}
                    height={18}
                  />
                  <span className="text-xs">{item.name.toUpperCase()}</span>
                  {userBroker &&
                    (isTokenExpired ? (
                      <CircleSmall
                        className="text-loss"
                        fill="currentColor"
                        size={10}
                      />
                    ) : (
                      <CircleSmall
                        className="text-profit"
                        fill="currentColor"
                        size={10}
                      />
                    ))}
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
