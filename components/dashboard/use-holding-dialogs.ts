"use client";

import { useCallback, useState } from "react";

import { HoldingsAction } from "@/components/dashboard/holdings-table-columns";
import { Portfolio } from "@/lib/types/portfolio";
import { PortfolioHolding } from "@/lib/types/portfolio";

export function useHoldingDialogs(portfolio: Portfolio) {
  const [addUnitsDialogOpen, setAddUnitsDialogOpen] = useState(false);
  const [sellUnitsDialogOpen, setSellUnitsDialogOpen] = useState(false);
  const [replaceHoldingDialogOpen, setReplaceHoldingDialogOpen] =
    useState(false);
  const [exitHoldingDialogOpen, setExitHoldingDialogOpen] = useState(false);
  const [deleteHoldingDialogOpen, setDeleteHoldingDialogOpen] = useState(false);
  const [editHoldingDialogOpen, setEditHoldingDialogOpen] = useState(false);
  const [selectedPortfolioSecurity, setSelectedPortfolioSecurity] =
    useState<PortfolioHolding | null>(
      portfolio.holdings ? portfolio.holdings[0] : null,
    );

  const onAction = useCallback(
    (action: HoldingsAction, security: PortfolioHolding) => {
      setSelectedPortfolioSecurity(security);
      switch (action) {
        case "edit":
          setEditHoldingDialogOpen(true);
          break;
        case "addUnits":
          setAddUnitsDialogOpen(true);
          break;
        case "sellUnits":
          setSellUnitsDialogOpen(true);
          break;
        case "replace":
          setReplaceHoldingDialogOpen(true);
          break;
        case "exit":
          setExitHoldingDialogOpen(true);
          break;
        case "delete":
          setDeleteHoldingDialogOpen(true);
          break;
      }
    },
    [],
  );

  return {
    selectedPortfolioSecurity,
    onAction,
    dialogs: {
      addUnits: {
        open: addUnitsDialogOpen,
        onOpenChange: setAddUnitsDialogOpen,
      },
      sellUnits: {
        open: sellUnitsDialogOpen,
        onOpenChange: setSellUnitsDialogOpen,
      },
      replace: {
        open: replaceHoldingDialogOpen,
        onOpenChange: setReplaceHoldingDialogOpen,
      },
      exit: {
        open: exitHoldingDialogOpen,
        onOpenChange: setExitHoldingDialogOpen,
      },
      delete: {
        open: deleteHoldingDialogOpen,
        onOpenChange: setDeleteHoldingDialogOpen,
      },
      edit: {
        open: editHoldingDialogOpen,
        onOpenChange: setEditHoldingDialogOpen,
      },
    },
  };
}
