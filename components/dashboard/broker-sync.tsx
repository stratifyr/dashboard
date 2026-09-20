"use client";

import { Empty, EmptyHeader, EmptyMedia } from "@/components/ui/empty";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Checkbox } from "@/components/ui/checkbox";
import { Check } from "lucide-react";
import { Card } from "@/components/ui/card";

type BrokerSyncProps = {
  portfolioId: number;
};

type Broker = {
  name: string;
  redirectURL: string;
};

const brokers: Broker[] = [
  {
    name: "ZERODHA",
    redirectURL:
      "https://kite.zerodha.com/connect/login?api_key=vrmuq3dlpzfal55e",
  },
  // {
  //     name: "GROWW",
  //     redirectURL: "",
  // },
  // {
  //     name: "ICICISECURITIES",
  //     redirectURL: "",
  // },
  // {
  //     name: "ANGELONE",
  //     redirectURL: "",
  // },
  // {
  //     name: "UPSTOX",
  //     redirectURL: "",
  // },
  // {
  //     name: "DHAN",
  //     redirectURL: "",
  // },
];

const scopes = [
  "Retrieve user profile and cash margins",
  "Retrieve list of long term equity holdings",
  "Retrieve list of short term positions",
];

export default function BrokerSync({}: BrokerSyncProps) {
  const router = useRouter();
  const [selectedBroker, setSelectedBroker] = useState<Broker>(brokers[0]);

  return (
    <Card className="w-full h-full rounded-md">
      <Empty className="w-full h-full">
        <EmptyHeader>
          <div className="flex flex-row flex-wrap justify-center gap-3 pb-5 max-w-2xl">
            {brokers.map((b) => (
              <Button
                key={b.name}
                variant="outline"
                onClick={() => setSelectedBroker(b)}
              >
                <Image
                  src={`/brokers/${b.name.toUpperCase()}.svg`}
                  alt={b.name}
                  width={18}
                  height={18}
                />
                <span className="text-xs">{b.name}</span>
                {b.name === selectedBroker.name && <Check />}
              </Button>
            ))}
          </div>
          <span>{selectedBroker.name}</span>
        </EmptyHeader>
        <EmptyMedia variant="icon">
          <div className="*:data-[slot=avatar]:ring-background flex -space-x-2 *:data-[slot=avatar]:size-12 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]">
            <Avatar className="bg-muted flex dark:hidden">
              <AvatarImage
                src="/iconlight.png"
                alt="Stratifyr"
                className="p-2"
              />
              <AvatarFallback>S</AvatarFallback>
            </Avatar>
            <Avatar className="bg-muted hidden dark:flex">
              <AvatarImage
                src="/icondark.png"
                alt="Stratifyr"
                className="p-2"
              />
              <AvatarFallback>S</AvatarFallback>
            </Avatar>
            <Avatar className="bg-muted">
              <AvatarImage
                src={`/brokers/${selectedBroker.name.toUpperCase()}.svg`}
                alt={selectedBroker.name}
                className="p-2"
              />
              <AvatarFallback>{selectedBroker.name[0]}</AvatarFallback>
            </Avatar>
          </div>
        </EmptyMedia>
        <div className="flex flex-col gap-2 items-start">
          {scopes.map((scope) => (
            <div key={scope} className="flex flex-row gap-2 items-center">
              <Checkbox defaultChecked />
              <span>{scope}</span>
            </div>
          ))}
        </div>
        <Button
          className="mb-25 mt-5"
          onClick={() => {
            router.push(selectedBroker.redirectURL);
          }}
        >
          Sync Portfolio
        </Button>
      </Empty>
    </Card>
  );
}
