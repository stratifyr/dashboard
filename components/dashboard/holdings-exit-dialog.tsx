"use client";

import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { HoldingsExitForm } from "@/components/dashboard/holdings-exit-form";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";

export function HoldingsExitDialog({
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
          <DialogTitle>Exit Units</DialogTitle>
        </VisuallyHidden>
        <HoldingsExitForm
          portfolio={portfolio}
          portfolioSecurity={security}
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
