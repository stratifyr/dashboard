"use client";

import {useEffect, useState} from "react";

import {asINR, asPL, getPctChange} from "@/lib/utils";
import {Index} from "@/lib/types";

type IndexLabelProps = {
    indices: Index[] | null;
};

export default function IndexLabel({ indices }: IndexLabelProps) {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        if (!indices?.length || indices.length <= 1) {
            return;
        }

        const interval = setInterval(() => {
            setIndex((current) => (current + 1) % indices.length);
        }, 5000);

        return () => clearInterval(interval);
    }, [indices]);

    const selectedIndex = indices?.[index];

    if (!selectedIndex) {
        return null;
    }

    const change = getPctChange(
        selectedIndex.value,
        selectedIndex.previousClose,
    );

    const name = selectedIndex.name
        .toLowerCase()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());

    return (
        <div className="relative flex h-6 items-center justify-end overflow-hidden">
            <div
                key={selectedIndex.id}
                className="flex items-center gap-2 whitespace-nowrap animate-in fade-in duration-500"
            >
        <span className="text-sm text-muted-foreground">
          {name}
        </span>

                <span className="text-sm">
          {asINR(selectedIndex.value)}
        </span>

                {selectedIndex.previousClose > 0 && (<div
                    className={`text-xs ${
                        change > 0
                            ? "text-profit"
                            : change < 0
                                ? "text-loss"
                                : "text-muted-foreground"
                    }`}
                >
                    <span>({asPL(change)})</span>
                </div>)}


            </div>
        </div>
    );
}