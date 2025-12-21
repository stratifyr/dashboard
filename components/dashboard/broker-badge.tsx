import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { UserBroker } from "@/lib/types/user-broker";
import { CircleSmall } from "lucide-react";

type BrokerBadgeProps = {
  userBroker: UserBroker;
};

export function BrokerBadge({ userBroker }: BrokerBadgeProps) {
  const isTokenMissing = !userBroker.token;
  const isTokenExpired = userBroker.tokenExpiry
    ? new Date(userBroker.tokenExpiry).getTime() < Date.now()
    : true;

  return (
    <Link key={userBroker.id} href={userBroker.redirectURL}>
      <Button variant={"ghost"} className="flex flex-row items-center gap-2">
        <Image
          src={`/brokers/${userBroker.broker.toUpperCase()}.svg`}
          alt={userBroker.broker}
          width={20}
          height={20}
        />
        <Label className="text-xs">{userBroker.broker.toUpperCase()}</Label>
        {isTokenMissing || isTokenExpired ? (
          <CircleSmall
            className="text-loss py-0.5"
            fill="currentColor"
            size={15}
          />
        ) : (
          <CircleSmall
            className="text-profit py-0.5"
            fill="currentColor"
            size={15}
          />
        )}
      </Button>
    </Link>
  );
}
