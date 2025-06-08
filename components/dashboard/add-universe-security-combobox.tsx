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
import {Security} from "@/lib/types/security";
import {AddUniverseSecurityForm} from "@/components/dashboard/add-universe-security-form";

type AddUniverseSecurityComboboxProps = {
  portfolio: Portfolio
  universeSecurities: UniverseSecurity[]
  allSecurities: Security[]
}

export function AddUniverseSecurityCombobox({portfolio, universeSecurities, allSecurities}: AddUniverseSecurityComboboxProps) {
  const universeSecurityIds = universeSecurities.map((s)=>s.securityId);
  const securities = allSecurities.filter((s)=>!universeSecurityIds.includes(s.id));
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [addHoldingDialogOpen, setAddHoldingDialogOpen] = useState(false);
  const [selectedSecurity, setSelectedSecurity] = useState(securities[0]);

  return (
    <>
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            disabled={securities.length==0 }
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
                {securities.map((security) => (
                  <CommandItem
                    className="w-full"
                    key={security.id}
                    value={security.symbol.toString()}
                    onSelect={() => {
                      setSelectedSecurity(security)
                      setAddHoldingDialogOpen(true)
                    }}
                  >
                    <SecurityBlock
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
          <AddUniverseSecurityForm portfolio={portfolio} security={selectedSecurity} onSuccess={()=>{
            setAddHoldingDialogOpen(false)
          }}/>
        </DialogContent>
      </Dialog>
    </>
  );
}
