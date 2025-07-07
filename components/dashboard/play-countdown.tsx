"use client";

import { useCallback, useEffect, useState } from "react";

import { logout } from "@/lib/actions/auth";

type PlayzoneCountDownProps = {
  createdAt: string;
};

export default function PlayzoneCountDown({
  createdAt,
}: PlayzoneCountDownProps) {
  const target = new Date(createdAt).getTime() + 30 * 60 * 1000;

  const calculate = useCallback(
    () => Math.max(target - Date.now(), 0),
    [target],
  );
  const [remaining, setRemaining] = useState(calculate());

  useEffect(() => {
    const intervalId = setInterval(() => {
      const r = calculate();
      setRemaining(r);
      if (r === 0) {
        clearInterval(intervalId);
        handleFinish();
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [calculate]);

  const handleFinish = async () => {
    await localStorage.clear();
    await logout();
  };

  const mm = String(Math.floor(remaining / 60000)).padStart(2, "0");
  const ss = String(Math.floor((remaining % 60000) / 1000)).padStart(2, "0");

  return (
    <div className="w-[50px] text-muted-foreground">
      {remaining > 0 ? `${mm}:${ss}` : "00:00"}
    </div>
  );
}
