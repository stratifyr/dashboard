"use client";

import { useRouter } from "next/navigation";
import { ChevronsUpDown, Radio } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export type Broker = {
  name: string;
  redirectURL: string;
};

const brokers: Broker[] = [
  {
    name: "ZERODHA",
    redirectURL:
      "https://kite.zerodha.com/connect/login?api_key=vrmuq3dlpzfal55e",
  },
  {
    name: "ANGELONE",
    redirectURL: "",
  },
  {
    name: "GROWW",
    redirectURL: "",
  },
  {
    name: "DHAN",
    redirectURL: "",
  },
  {
    name: "ICICISECURITIES",
    redirectURL: "",
  },
  {
    name: "UPSTOX",
    redirectURL: "",
  },
];

type BrokerConnectDropdownProps = {
  disabled: boolean;
};

export function BrokerConnectDropdown({
  disabled,
}: BrokerConnectDropdownProps) {
  const { isMobile } = useSidebar();
  const router = useRouter();

  return (
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton disabled={disabled} tooltip="Portfolio Connect">
            <Radio />
            <div className="flex flex-row justify-between items-center w-full">
              <span>Connect</span>
              <ChevronsUpDown size={15} />
            </div>
          </SidebarMenuButton>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          className="min-w-40 rounded-lg"
          align="start"
          side={isMobile ? "bottom" : "right"}
          sideOffset={4}
        >
          <DropdownMenuLabel className="text-muted-foreground text-xs">
            Sync Portfolio
          </DropdownMenuLabel>

          {brokers.map((broker) => (
            <DropdownMenuItem
              key={broker.name}
              disabled={!broker.redirectURL}
              onClick={() => router.push(broker.redirectURL)}
              className="gap-1 p-0"
            >
              <Avatar className="p-0 m-0 h-8 w-8 rounded-lg items-center justify-center">
                <AvatarImage
                  src={`/brokers/${broker.name}.svg`}
                  alt={broker.name}
                  className="p-2"
                />
                <AvatarFallback>{broker.name[0]}</AvatarFallback>
              </Avatar>

              <div className="flex-1 text-left text-xs leading-tight">
                <span>{broker.name}</span>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  );
}
