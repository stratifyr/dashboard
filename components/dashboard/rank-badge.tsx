import { Badge } from "@/components/ui/badge";

type RankBadgeProps = {
  rank: number;
  noOfHoldings?: number;
  universeLength: number;
};

export function RankBadge({ rank, noOfHoldings = 0 }: RankBadgeProps) {
  const badgeClass =
    "rounded-full w-[30px] font-semibold " +
    (rank <= noOfHoldings
      ? "badge-in-range"
      : rank <= Math.floor(noOfHoldings * 2)
        ? "badge-buffer-zone"
        : "badge-out-of-range");

  return (
    <Badge variant="outline" className={badgeClass}>
      {rank}
    </Badge>
  );
}
