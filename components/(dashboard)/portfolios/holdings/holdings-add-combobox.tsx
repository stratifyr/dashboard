import { useState } from "react";

import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Plus } from "lucide-react";

import { Portfolio } from "@/lib/types/portfolio";
import { UniverseSecurity } from "@/lib/types/universe-security";
import { cn } from "@/lib/utils";

import { HoldingsAddForm } from "@/components/(dashboard)/portfolios/holdings/holdings-add-form";
import { SecurityBlock } from "@/components/(dashboard)/portfolios/security-block";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type HoldingsAddComboboxProps = {
  portfolio: Portfolio;
  universe: UniverseSecurity[];
};

export function HoldingsAddCombobox({
  portfolio,
  universe,
}: HoldingsAddComboboxProps) {
  const holdingSecurityIds = portfolio.holdings?.map((s) => s.securityId);
  const securities = universe.filter(
    (u) => !holdingSecurityIds?.includes(u.securityId),
  );
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [addHoldingDialogOpen, setAddHoldingDialogOpen] = useState(false);
  const [selectedSecurity, setSelectedSecurity] = useState(securities[0]);
  const currentHoldings = portfolio.holdings?.length ?? 0;
  const targetHoldings = portfolio.strategy?.noOfHoldings ?? 0;

  const shouldBuy = currentHoldings < targetHoldings && securities.length > 0;

  return (
    <>
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            disabled={!shouldBuy}
            className={cn(shouldBuy && "animate-pulse border bg-muted")}
            variant="outline"
            role="combobox"
            aria-expanded={popoverOpen}
          >
            <Plus /> <span className="hidden sm:inline">Add</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0">
          <Command>
            <CommandInput placeholder="Search" className="h-9" />
            <CommandList>
              <CommandEmpty>Not found</CommandEmpty>
              <CommandGroup>
                {securities.map((security, index) => (
                  <CommandItem
                    className={cn(
                      "w-full",
                      index === 0 && "animate-pulse border bg-muted",
                    )}
                    key={security.id}
                    value={security.symbol.toString()}
                    onSelect={() => {
                      setSelectedSecurity(security);
                      setAddHoldingDialogOpen(true);
                    }}
                  >
                    <SecurityBlock
                      noOfHoldings={portfolio.strategy?.noOfHoldings}
                      universeSize={portfolio.universe.size}
                      zRank={security.zRank}
                      symbol={security.symbol}
                      name={security.name}
                      ltp={Number(security.ltp)}
                      prevClose={Number(security.previousClose)}
                      currency={security.currency}
                      variant="compact"
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <Dialog
        open={addHoldingDialogOpen}
        onOpenChange={setAddHoldingDialogOpen}
      >
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Add Holding</DialogTitle>
          </VisuallyHidden>
          <HoldingsAddForm
            portfolio={portfolio}
            security={selectedSecurity}
            onSuccess={() => {
              setAddHoldingDialogOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
