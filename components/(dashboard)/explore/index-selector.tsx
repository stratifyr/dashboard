"use client";

import { ChevronDown } from "lucide-react";

import type { Index } from "@/lib/types";
import { asPL, cn, getPctChange } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type IndexSelectorProps = {
  indices: Index[];
  selectedIndex?: Index;
  onSelect: (index: Index) => void;
  align?: "start" | "center";
  className?: string;
};

export function IndexSelector({
  indices,
  selectedIndex,
  onSelect,
  align = "start",
  className,
}: IndexSelectorProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className={cn(
            "w-full justify-center text-xl font-bold sm:w-auto sm:min-w-[300px] sm:justify-start sm:text-2xl",
            className,
          )}
          variant="ghost"
          disabled={!indices.length}
        >
          {selectedIndex?.name ?? "Select Index"}
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align}>
        {indices.map((index) => {
          const change = getPctChange(index.value, index.previousClose);

          return (
            <DropdownMenuItem key={index.id} onClick={() => onSelect(index)}>
              <div className="flex w-full flex-row items-center justify-between">
                <span className="text-l pr-5 py-0.5 text-muted-foreground">
                  {index.name
                    .toLowerCase()
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, (char) => char.toUpperCase())}
                </span>
                <span
                  className={
                    change > 0 ? "text-profit" : change < 0 ? "text-loss" : ""
                  }
                >
                  {asPL(change)}
                </span>
              </div>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
