import {UniverseSecurity} from "@/lib/types/portfolio-universe";
import {Plus} from "lucide-react";
import {Button} from "@/components/ui/button";
import {Popover, PopoverTrigger, PopoverContent} from "@/components/ui/popover";
import {Command, CommandInput, CommandList, CommandEmpty, CommandItem, CommandGroup} from "@/components/ui/command";
import {Portfolio} from "@/lib/types/portfolio";
import {useState} from "react";
import {SecurityBlock} from "@/components/dashboard/security-block";
import * as React from "react";
import {Dialog, DialogContent, DialogTitle} from "@/components/ui/dialog";
import {VisuallyHidden} from "@radix-ui/react-visually-hidden";
import {AddHoldingForm} from "@/components/dashboard/add-holding-form";
import {cn} from "@/lib/utils";

type AddHoldingComboboxProps = {
  portfolio: Portfolio
  universe: UniverseSecurity[]
}

export function AddHoldingCombobox({portfolio, universe}: AddHoldingComboboxProps) {
  const holdingSecurityIds = portfolio.portfolioSecurities.map((s)=>s.securityId);
  const securities = universe.filter((u)=>!holdingSecurityIds.includes(u.securityId));
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [addHoldingDialogOpen, setAddHoldingDialogOpen] = useState(false);
  const [selectedSecurity, setSelectedSecurity] = useState(securities[0]);
  const shouldBuy = portfolio.portfolioSecurities.length < portfolio.noOfHoldings && securities.length > 0

  return (
    <>
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            disabled={!shouldBuy}
            className={cn(shouldBuy && "animate-pulse border bg-yellow-100")}
            variant="outline"
            role="combobox"
            aria-expanded={popoverOpen}>
            <Plus /> Add
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0">
          <Command>
            <CommandInput placeholder="Search" className="h-9" />
            <CommandList>
              <CommandEmpty>Not found.</CommandEmpty>
              <CommandGroup>
                {securities.map((security, index) => (
                  <CommandItem
                    className={cn("w-full", index == 0 && "animate-pulse border bg-yellow-100")}
                    key={security.id}
                    value={security.symbol.toString()}
                    onSelect={() => {
                      setSelectedSecurity(security)
                      setAddHoldingDialogOpen(true)
                    }}
                  >
                    <SecurityBlock
                      portfolio={portfolio}
                      zRank={security.zRank}
                      symbol={security.symbol}
                      name={security.name}
                      ltp={Number(security.ltp)}
                      prevClose={Number(security.marketData?.close)}
                      variant="compact"
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <Dialog open={addHoldingDialogOpen} onOpenChange={setAddHoldingDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Add Holding</DialogTitle>
          </VisuallyHidden>
          <AddHoldingForm portfolio={portfolio} security={selectedSecurity} onSuccess={()=>{
            setAddHoldingDialogOpen(false)
          }}/>
        </DialogContent>
      </Dialog>
    </>
  );
}
