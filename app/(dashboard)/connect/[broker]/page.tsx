import { notFound } from "next/navigation";

import { Empty, EmptyHeader, EmptyMedia } from "@/components/ui/empty";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserBrokerForm } from "@/components/dashboard/user-broker-form";
import { getUser } from "@/lib/api/me";
import type { Metadata } from "next";

type PageProps = {
  params: Promise<{ broker: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = {
  title: "Connect Broker",
  description: "Connect a brokerage account to your portfolio",
};

export default async function Page({ params, searchParams }: PageProps) {
  const user = await getUser();
  if (!user) {
    notFound();
  }

  const { broker } = await params;
  const queryParams = await searchParams;

  const formattedBroker = broker.charAt(0).toUpperCase() + broker.slice(1);

  return (
    <>
      <Empty className="w-full">
        <EmptyHeader>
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
                  src={`/brokers/${broker.toUpperCase()}.svg`}
                  alt={broker}
                  className="p-2"
                />
                <AvatarFallback>{broker[0]}</AvatarFallback>
              </Avatar>
            </div>
          </EmptyMedia>
          <UserBrokerForm
            user={user}
            broker={formattedBroker}
            params={queryParams}
          />
        </EmptyHeader>
      </Empty>
    </>
  );
}
