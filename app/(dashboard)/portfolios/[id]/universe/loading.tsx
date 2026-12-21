import { UniverseCardSkeleton } from "@/components/(dashboard)/portfolios/universe/universe-card.skeleton";
import { UniverseTableSkeleton } from "@/components/(dashboard)/portfolios/universe/universe-table.skeleton";

export default function Loading() {
  return (
    <>
      <UniverseCardSkeleton />
      <UniverseTableSkeleton />
    </>
  );
}
