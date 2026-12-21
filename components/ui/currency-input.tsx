import * as React from "react";
import { useEffect, useState } from "react";

import { asINR } from "@/lib/utils";

import { Input } from "@/components/ui/input";

type CurrencyInputProps = {
  placeholder: string;
  field: any;
};

export function CurrencyInput({ placeholder, field }: CurrencyInputProps) {
  const [displayValue, setDisplayValue] = useState(() =>
    asINR(field.value || 0),
  );

  useEffect(() => {
    setDisplayValue(asINR(field.value || 0));
  }, [field.value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const numericValue = parseFloat(rawValue.replace(/,/g, "")) || 0;

    // Update the display value as the user types
    setDisplayValue(rawValue);

    // Only update the field when the input is a valid number
    if (!isNaN(numericValue)) {
      field.onChange(numericValue);
    }
  };

  const handleBlur = () => {
    const numericValue = parseFloat(displayValue.replace(/,/g, "")) || 0;
    setDisplayValue(asINR(numericValue)); // Format the value on blur
    field.onChange(numericValue);
  };

  return (
    <>
      <Input
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        inputMode="decimal"
      />
      <input
        type="hidden"
        name={field.name}
        value={field.value ?? ""}
        readOnly
      />
    </>
  );
}
