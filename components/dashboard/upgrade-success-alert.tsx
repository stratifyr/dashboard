"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

type Props = {
  paymentStatus?: string;
};

export default function UpgradeSuccessAlert({ paymentStatus }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    if (!hasMounted) return;

    if (paymentStatus === "success") {
      toast.success("Payment Successful", {
        description: "You’ve been upgraded successfully.",
        duration: 4000,
      });

      const timeout = setTimeout(() => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("paymentStatus");
        router.replace(`?${params.toString()}`, { scroll: false });
      }, 4200);

      return () => clearTimeout(timeout);
    }
  }, [hasMounted, paymentStatus, router, searchParams]);

  return null;
}
