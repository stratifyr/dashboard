"use client";

import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { HoldingsReplaceForm } from "@/components/dashboard/holdings-replace-form";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import { UniverseSecurity } from "@/lib/types/universe-security";

export function HoldingsReplaceDialog({
  portfolio,
  security,
  securities,
  open,
  onOpenChange,
}: {
  portfolio: Portfolio;
  security: PortfolioHolding;
  securities: UniverseSecurity[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:rounded-lg">
        <VisuallyHidden>
          <DialogTitle>Replace Holding</DialogTitle>
        </VisuallyHidden>
        <HoldingsReplaceForm
          portfolio={portfolio}
          security={security}
          securities={securities}
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
