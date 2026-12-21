"use client";

import { type ReactNode, useEffect, useState } from "react";

import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  type LucideIcon,
  X,
} from "lucide-react";
import Link from "next/link";

import {
  setSidebarHighlight,
  type SidebarHighlightTarget,
} from "@/lib/sidebar-highlight";
import { cn } from "@/lib/utils";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export type GuideStep = {
  key: string;
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
  matchPath: string;
  sidebarTarget: SidebarHighlightTarget;
};

type GuideCardProps = {
  title: string;
  icon: LucideIcon;
  description: ReactNode;
  steps: GuideStep[];
  visited: string[];
  footer: string;
  onDismiss: () => void;
};

export function GuideCard({
  title,
  icon: Icon,
  description,
  steps,
  visited,
  footer,
  onDismiss,
}: GuideCardProps) {
  const [minimized, setMinimized] = useState(false);

  useEffect(() => {
    return () => setSidebarHighlight(null);
  }, []);

  const visitedCount = steps.filter((step) =>
    visited.includes(step.key),
  ).length;
  const allVisited = steps.length > 0 && visitedCount === steps.length;

  return (
    <div className="fixed right-8 bottom-6 z-50">
      {minimized ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setMinimized(false)}
          aria-label={`Open ${title}`}
          title={`Open ${title}`}
          className="flex w-fit rounded-full shadow-lg text-xs gap-2"
        >
          <Icon aria-hidden="true" />
          {title}
          {steps.length > 0 &&
            (allVisited ? (
              <Check className="text-profit" aria-hidden="true" />
            ) : (
              <span>
                {visitedCount}/{steps.length}
              </span>
            ))}
          <ChevronUp className="text-muted-foreground" aria-hidden="true" />
        </Button>
      ) : (
        <Card className="max-h-[calc(100dvh-8rem)] w-[275px] max-w-[calc(100vw-2rem)] gap-3 overflow-y-auto rounded-lg bg-popover py-4 text-popover-foreground shadow-lg">
          <CardHeader className="px-4">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Icon className="size-4" aria-hidden="true" />
              {title}
            </CardTitle>
            <CardDescription className="col-span-2 text-xs leading-5">
              {description}
            </CardDescription>
            <CardAction className="flex items-center">
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => {
                  setSidebarHighlight(null);
                  setMinimized(true);
                }}
                aria-label={`Minimize ${title}`}
                title="Minimize guide"
              >
                <ChevronDown aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={onDismiss}
                aria-label={`Close ${title}`}
                title="Close guide"
              >
                <X aria-hidden="true" />
              </Button>
            </CardAction>
          </CardHeader>

          {steps.length > 0 && (
            <CardContent className="flex flex-col gap-1 px-4">
              {steps.map((step) => {
                const StepIcon = step.icon;
                const isVisited = visited.includes(step.key);

                return (
                  <Button
                    key={step.key}
                    asChild
                    variant="ghost"
                    className="group h-auto w-full items-start justify-start gap-2.5 px-2 py-2 text-left whitespace-normal font-normal has-[>svg]:px-2"
                  >
                    <Link
                      href={step.href}
                      onMouseEnter={() =>
                        setSidebarHighlight(step.sidebarTarget)
                      }
                      onMouseLeave={() => setSidebarHighlight(null)}
                      onFocus={() => setSidebarHighlight(step.sidebarTarget)}
                      onBlur={() => setSidebarHighlight(null)}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md",
                          isVisited
                            ? "bg-primary/10 text-profit"
                            : "bg-muted text-muted-foreground group-hover:text-foreground",
                        )}
                      >
                        <StepIcon className="size-3.5" />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="text-xs leading-4 font-medium">
                          {step.title}
                        </span>
                        <span className="text-[11px] leading-4 text-muted-foreground">
                          {step.description}
                        </span>
                      </span>
                      {isVisited ? (
                        <Badge
                          variant="secondary"
                          className="mt-0.5 ml-auto size-4 shrink-0 rounded-full p-0 text-profit"
                        >
                          <Check
                            className="size-3 text-profit"
                            aria-hidden="true"
                          />
                          <span className="sr-only">Visited</span>
                        </Badge>
                      ) : (
                        <ChevronRight
                          className="ml-auto size-3.5 shrink-0 self-center text-muted-foreground/50 transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  </Button>
                );
              })}
            </CardContent>
          )}

          <CardFooter className="flex-col gap-2 px-4">
            <Separator />
            <p className="text-left text-[11px] leading-4 text-muted-foreground">
              {footer}
            </p>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
