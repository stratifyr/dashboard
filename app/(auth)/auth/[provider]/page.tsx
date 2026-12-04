import { Empty, EmptyHeader, EmptyMedia } from "@/components/ui/empty";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AuthProviderForm } from "@/components/dashboard/auth-provider-form";
import type { Metadata } from "next";

type PageProps = {
  params: Promise<{ provider: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata: Metadata = {
  title: "Authenticate",
  description: "Complete sign-in with your connected provider",
};

export default async function Page({ params, searchParams }: PageProps) {
  const { provider } = await params;
  const queryParams = await searchParams;

  return (
    <>
      <Empty className="w-full min-w-0 p-0 md:p-0">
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
                  src={`/auth-providers/${provider.toUpperCase()}.svg`}
                  alt={provider.toUpperCase()}
                  className="p-2"
                />
                <AvatarFallback>{provider.toUpperCase()[0]}</AvatarFallback>
              </Avatar>
            </div>
          </EmptyMedia>
          <AuthProviderForm
            provider={provider.toUpperCase()}
            params={queryParams}
          />
        </EmptyHeader>
      </Empty>
    </>
  );
}
