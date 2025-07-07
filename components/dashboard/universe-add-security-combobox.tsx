import { useState } from "react";
import { Plus } from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
  CommandGroup,
} from "@/components/ui/command";
import { SecurityBlock } from "@/components/dashboard/security-block";
import { UniverseAddSecurityForm } from "@/components/dashboard/universe-add-security-form";
import { Portfolio } from "@/lib/types/portfolio";
import { UniverseSecurity } from "@/lib/types/portfolio-universe";
import { Security } from "@/lib/types/security";

type UniverseAddSecurityComboboxProps = {
  portfolio: Portfolio;
  universeSecurities: UniverseSecurity[];
  allSecurities: Security[];
};

export function UniverseAddSecurityCombobox({
  portfolio,
  universeSecurities,
  allSecurities,
}: UniverseAddSecurityComboboxProps) {
  const universeSecurityIds = universeSecurities.map((s) => s.securityId);
  const securities = allSecurities.filter(
    (s) => !universeSecurityIds.includes(s.id),
  );
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [addHoldingDialogOpen, setAddHoldingDialogOpen] = useState(false);
  const [selectedSecurity, setSelectedSecurity] = useState(securities[0]);

  return (
    <>
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            disabled={securities.length == 0}
            variant="outline"
            role="combobox"
            aria-expanded={popoverOpen}
          >
            <Plus /> Add
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0">
          <Command>
            <CommandInput placeholder="Search" className="h-9" />
            <CommandList>
              <CommandEmpty>Not found.</CommandEmpty>
              <CommandGroup>
                {securities.map((security) => (
                  <CommandItem
                    className="w-full"
                    key={security.id}
                    value={security.symbol.toString()}
                    onSelect={() => {
                      setSelectedSecurity(security);
                      setAddHoldingDialogOpen(true);
                    }}
                  >
                    <SecurityBlock
                      symbol={security.symbol}
                      name={security.name}
                      ltp={Number(security.ltp)}
                      prevClose={Number(security.previousClose)}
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
          <UniverseAddSecurityForm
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
