"use client";

import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { HoldingsDeleteForm } from "@/components/dashboard/holdings-delete-form";
import { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";

export function HoldingsDeleteDialog({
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
          <DialogTitle>Delete Holding</DialogTitle>
        </VisuallyHidden>
        <HoldingsDeleteForm
          portfolio={portfolio}
          security={security}
          onSuccess={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
