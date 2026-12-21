"use client";

import { usePathname } from "next/navigation";

import { capitalize } from "@/lib/utils";

import { Label } from "@/components/ui/label";

export default function PathLabel() {
  const pathName = usePathname();

  const formatted = pathName
    .split("/")
    .filter(Boolean)
    .map(
      (segment) =>
        segment
          .replace(/-/g, " ")
          .replace(/[^a-zA-Z ]/g, "")
          .match(/[a-zA-Z]+/g)
          ?.map(capitalize)
          .join(" ") ?? "",
    )
    .filter(Boolean)
    .join(" ");

  return <Label className="text-muted-foreground">{formatted}</Label>;
}
