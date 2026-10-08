"use client";

import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { HoldingsEditForm } from "@/components/dashboard/holdings-edit-qty-form";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";

export function HoldingsEditDialog({
  portfolio,
  security,
  open,
  onOpenChange,
}: {
  portfolio?: Portfolio;
  security: PortfolioHolding;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:rounded-lg">
        <VisuallyHidden>
          <DialogTitle>Edit Holding</DialogTitle>
        </VisuallyHidden>
        <HoldingsEditForm
          portfolio={portfolio}
          security={security}
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
