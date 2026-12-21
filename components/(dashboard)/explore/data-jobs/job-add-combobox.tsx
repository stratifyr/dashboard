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
import { JobAddForm } from "@/components/(dashboard)/explore/data-jobs/job-add-form";

type JobAddComboboxProps = {
  jobs: string[];
};

export function JobAddCombobox({ jobs }: JobAddComboboxProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [addJobDialogOpen, setAddJobDialogOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState(jobs[0]);

  return (
    <>
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            disabled={jobs.length === 0}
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
            <CommandList className="max-h-[1000px]">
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
                    <span>
                      {job
                        .toLowerCase()
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (char) => char.toUpperCase())}
                    </span>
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
          <JobAddForm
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
