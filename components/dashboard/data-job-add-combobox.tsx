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
import { DataJobAddForm } from "@/components/dashboard/data-job-add-form";

export function DataJobAddCombobox() {
  const jobs = [
    "LOAD_LTP",
    "LOAD_SECURITY_STATS",
    "BACKFILL_SECURITY_STATS",
    "LOAD_INDICES",
    "LOAD_VOLUME",
    "LOAD_FREE_FLOAT_SHARES",
  ];
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [addJobDialogOpen, setAddJobDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(jobs[0]);

  return (
    <>
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            disabled={jobs.length == 0}
            variant="outline"
            role="combobox"
            aria-expanded={popoverOpen}
          >
            <Plus /> New Job
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0" align="start">
          <Command>
            <CommandInput placeholder="Search" className="h-9" />
            <CommandList>
              <CommandEmpty>Not found.</CommandEmpty>
              <CommandGroup>
                {jobs.map((job) => (
                  <CommandItem
                    className="w-full"
                    key={job}
                    value={job}
                    onSelect={() => {
                      setSelectedJob(job);
                      setAddJobDialogOpen(true);
                    }}
                  >
                    <span>{job}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      <Dialog open={addJobDialogOpen} onOpenChange={setAddJobDialogOpen}>
        <DialogContent className="sm:rounded-lg">
          <VisuallyHidden>
            <DialogTitle>Add Job</DialogTitle>
          </VisuallyHidden>
          <DataJobAddForm
            job={selectedJob}
            onSuccess={() => {
              setAddJobDialogOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
