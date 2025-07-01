"use client"

import {Label} from "@/components/ui/label";
import {usePathname} from "next/navigation";

export default function PathLabel(): JSX.Element {
  const pathName = usePathname()

  const formatted = pathName
    .split('/')                      // ["", "foo-bar", "baz123", ""]
    .filter(Boolean)                 // ["foo-bar", "baz123"]
    .map(segment =>
      segment
        .replace(/[^a-zA-Z]/g, '')  // strip non-letters :contentReference[oaicite:1]{index=1}
        .match(/[a-zA-Z]+/g)        // split into contiguous letter groups
        ?.map(capitalize)
        .join(' ') ?? ''
    )
    .filter(Boolean)                 // drop empty segments
    .join(' ')                       // join with spaces

  return <Label className="text-muted-foreground">{formatted}</Label>
}

function capitalize(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
}
