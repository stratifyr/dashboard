'use client'

import { z } from 'zod'
import {useActionState, useEffect, useState} from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {zodResolver} from "@hookform/resolvers/zod";
import {useForm} from "react-hook-form";
import {Form, FormField, FormControl, FormItem, FormMessage, FormLabel} from "@/components/ui/form";
import * as React from "react";
import {Security} from "@/lib/api/security/security";
import {universeAction} from "@/app/(dashboard)/explore/components/createUniverseAction";
import {Badge} from "@/components/ui/badge";
import {Label} from "@/components/ui/label";
import {CircleCheck, X} from "lucide-react";

const formSchema = z.object({
  name: z.string()
    .min(3, {message: "Name must be at least 3 characters."}),
  securityIds: z.array(z.number()
    .min(1, {message: "Please select a valid security"})),
})

type UniverseFormProps = {
  securities: Security[]
  onSuccess?: () => void
}

export function UniverseForm({ securities, onSuccess }: UniverseFormProps) {
  const [formState, formAction, isPending] = useActionState(universeAction, undefined);
  const [selectedSecurities, setSelectedSecurities] = useState(securities);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      securityIds: selectedSecurities.map((s) => s.id),
    },
    mode: "onChange"
  });

  useEffect(() => {
    if (formState && formState.success) {
      setTimeout(() => {
        onSuccess?.()
      }, 500)
    }
  }, [formState]);

  const handleRemoveSecurity = (id: number) => {
    setSelectedSecurities((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <Form {...form}>
      <form action={formAction} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder={`FactorX ${selectedSecurities.length}`} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormLabel className="mb-2">Securities</FormLabel>
        <div>
          {Object.entries(
            selectedSecurities.reduce((groups, s) => {
              (groups[s.industry] ||= []).push(s);
              return groups;
            }, {} as Record<string, Security[]>)
          )
            .sort(([industryA], [industryB]) => industryA.localeCompare(industryB))
            .map(([industry, securities]) => (
              <div key={industry} className="p-1 mb-2 border rounded-lg">
                <Label className="text-xs mb-1">{industry}</Label>
                <div className="flex flex-wrap gap-0.5">
                  {securities.map((s) => (
                    <Badge
                      key={s.id}
                      variant="secondary"
                      className="text-xs text-muted-foreground py-0 px-1 flex items-center"
                    >
                      {s.symbol}
                      <button
                        type="button"
                        onClick={() => handleRemoveSecurity(s.id)}
                        className="ml-1 text-muted-foreground hover:text-red-500"
                        aria-label={`Remove ${s.symbol}`}
                      >
                        <X size={10} />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
        </div>
        {formState?.message && (
          <p className="text-sm text-red-500">{formState.message}</p>
        )}
        <div className="flex flex-row gap-2 items-center">
          <Button disabled={isPending || formState?.success} type="submit">
            Save Universe
          </Button>
          {formState?.success && <CircleCheck size={20} className="text-green-600"/>}
        </div>
      </form>
    </Form>
  );
}
