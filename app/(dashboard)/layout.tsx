import {SidebarInset, SidebarProvider, SidebarTrigger} from "@/components/ui/sidebar";
import {AppSidebar} from "@/components/dashboard/app-sidebar";
import {Separator} from "@/components/ui/separator";
import {getUser} from "@/lib/api/me";
import {getPortfolios} from "@/lib/api/portfolio";
import {getUniverses} from "@/lib/api/universe";
import {getStrategies} from "@/lib/api/strategy";
import PathLabel from "@/components/dashboard/path-label";

export default async function DashboardLayout({children}: Readonly<{ children: React.ReactNode; }>) {
  const user = await getUser()
  const portfolios = await getPortfolios()
  const universes = await getUniverses()
  const strategies = await getStrategies()

  return (
    <SidebarProvider>
      <AppSidebar user={user} portfolios={portfolios} universes={universes} strategies={strategies}/>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <PathLabel/>
          </div>
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
