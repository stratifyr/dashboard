import {useEffect, useState} from "react";
import * as React from "react";
import {Input} from "@/components/ui/input";
import {asINR} from "@/lib/utils";

export function CurrencyInput({ placeholder, field }: { placeholder: string, field: any }): JSX.Element {
  const [displayValue, setDisplayValue] = useState(() => asINR(field.value || 0))

  useEffect(() => {
    setDisplayValue(asINR(field.value || 0))
  }, [field.value])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/,/g, "")
    const numericValue = parseInt(rawValue) || 0

    setDisplayValue(asINR(numericValue))

    field.onChange(numericValue)
  }

  return (
    <>
      <Input
        value={displayValue}
        onChange={handleChange}
        placeholder={placeholder}
        inputMode="numeric"
      />
      <input
        type="hidden"
        name={field.name}
        value={field.value ?? ""}
        readOnly
      />
    </>
  )
}