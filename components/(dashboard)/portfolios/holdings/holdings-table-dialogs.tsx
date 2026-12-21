import type { Portfolio, PortfolioHolding } from "@/lib/types/portfolio";
import type { Universe } from "@/lib/types/universe";

import { HoldingsAddUnitsForm } from "@/components/(dashboard)/portfolios/holdings/holdings-add-units-form";
import { HoldingsDeleteForm } from "@/components/(dashboard)/portfolios/holdings/holdings-delete-form";
import { HoldingsEditQtyForm } from "@/components/(dashboard)/portfolios/holdings/holdings-edit-qty-form";
import { HoldingsExitForm } from "@/components/(dashboard)/portfolios/holdings/holdings-exit-form";
import { HoldingsReplaceForm } from "@/components/(dashboard)/portfolios/holdings/holdings-replace-form";
import { HoldingsSellUnitsForm } from "@/components/(dashboard)/portfolios/holdings/holdings-sell-units-form";
import { FormDialog } from "@/components/form-dialog";

export type HoldingsTableDialog =
  | "add-units"
  | "sell-units"
  | "replace"
  | "exit"
  | "delete"
  | "edit";

type HoldingsTableDialogsProps = {
  portfolio: Portfolio;
  universe: Universe;
  security: PortfolioHolding | null;
  dialog: HoldingsTableDialog | null;
  onDialogChange: (dialog: HoldingsTableDialog | null) => void;
};

export function HoldingsTableDialogs({
  portfolio,
  universe,
  security,
  dialog,
  onDialogChange,
}: HoldingsTableDialogsProps) {
  if (!security) {
    return null;
  }

  return (
    <>
      <FormDialog
        open={dialog === "add-units"}
        onOpenChange={(open) => onDialogChange(open ? "add-units" : null)}
        title="Add Units"
        hiddenTitle
      >
        <HoldingsAddUnitsForm
          portfolio={portfolio}
          security={security}
          onSuccess={() => onDialogChange(null)}
        />
      </FormDialog>
      <FormDialog
        open={dialog === "sell-units"}
        onOpenChange={(open) => onDialogChange(open ? "sell-units" : null)}
        title="Sell Units"
        hiddenTitle
      >
        <HoldingsSellUnitsForm
          portfolio={portfolio}
          portfolioSecurity={security}
          onSuccess={() => onDialogChange(null)}
        />
      </FormDialog>
      <FormDialog
        open={dialog === "replace"}
        onOpenChange={(open) => onDialogChange(open ? "replace" : null)}
        title="Replace Holding"
        hiddenTitle
      >
        <HoldingsReplaceForm
          portfolio={portfolio}
          security={security}
          securities={universe.universeSecurities}
          onSuccess={() => onDialogChange(null)}
        />
      </FormDialog>
      <FormDialog
        open={dialog === "exit"}
        onOpenChange={(open) => onDialogChange(open ? "exit" : null)}
        title="Exit Units"
        hiddenTitle
      >
        <HoldingsExitForm
          portfolio={portfolio}
          portfolioSecurity={security}
          onSuccess={() => onDialogChange(null)}
        />
      </FormDialog>
      <FormDialog
        open={dialog === "delete"}
        onOpenChange={(open) => onDialogChange(open ? "delete" : null)}
        title="Delete Holding"
        hiddenTitle
      >
        <HoldingsDeleteForm
          portfolio={portfolio}
          security={security}
          onSuccess={() => onDialogChange(null)}
        />
      </FormDialog>
      <FormDialog
        open={dialog === "edit"}
        onOpenChange={(open) => onDialogChange(open ? "edit" : null)}
        title="Edit Holding"
        hiddenTitle
      >
        <HoldingsEditQtyForm
          portfolio={portfolio}
          security={security}
          onSuccess={() => onDialogChange(null)}
        />
      </FormDialog>
    </>
  );
}
