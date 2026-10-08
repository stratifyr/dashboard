"use client";

import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { HoldingsAddUnitsForm } from "@/components/dashboard/holdings-add-units-form";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";

export function HoldingsAddUnitsDialog({
  portfolio,
  security,
  open,
  onOpenChange,
}: {
  portfolio: Portfolio;
  security: PortfolioHolding;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:rounded-lg">
        <VisuallyHidden>
          <DialogTitle>Add Units</DialogTitle>
        </VisuallyHidden>
        <HoldingsAddUnitsForm
          portfolio={portfolio}
          security={security}
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
