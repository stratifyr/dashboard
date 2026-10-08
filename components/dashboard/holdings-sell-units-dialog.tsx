"use client";

import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { SellUnitsForm } from "@/components/dashboard/holdings-sell-units-form";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";

export function HoldingsSellUnitsDialog({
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
          <DialogTitle>Sell Units</DialogTitle>
        </VisuallyHidden>
        <SellUnitsForm
          portfolio={portfolio}
          portfolioSecurity={security}
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
