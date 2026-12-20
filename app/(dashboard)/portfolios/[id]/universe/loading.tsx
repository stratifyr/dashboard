import { UniverseCardSkeleton } from "@/components/dashboard/universe-card.skeleton";
import { UniverseTableSkeleton } from "@/components/dashboard/universe-table.skeleton";

export default function Loading() {
  return (
    <>
      <UniverseCardSkeleton />
      <UniverseTableSkeleton />
    </>
  );
}
