import { Gamepad2 } from "lucide-react";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";

type PlayzoneButtonProps = {
  isLoading: boolean;
  isPlayUser: boolean;
  onClick: () => void;
  className?: string;
};

export default function PlayzoneButton({
  isLoading,
  isPlayUser,
  onClick,
  className,
}: PlayzoneButtonProps) {
  return (
    <Button
      variant="outline"
      className={cn(
        "w-full relative overflow-hidden border border-gray-300",
        className,
      )}
      onClick={onClick}
    >
      <div className="absolute inset-0 z-0 animate-silver-shimmer bg-gradient-to-r from-white via-neutral-300 to-white dark:from-neutral-800 dark:via-neutral-600 dark:to-neutral-800 opacity-100 bg-[length:200%_100%] bg-[position:-100%_0]" />
      <div className="absolute inset-0 bg-white/80 dark:bg-black/40 transition-colors duration-500 z-10" />
      <div className="relative z-20 flex items-center justify-center gap-2 text-neutral-800 dark:text-neutral-100 transition-colors">
        {isLoading && isPlayUser ? (
          <>
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-muted border-t-foreground" />
            Setting up the arena...
          </>
        ) : (
          <>
            <Gamepad2 className="w-5 h-5" />
            <span>Explore Playzone</span>
          </>
        )}
      </div>
    </Button>
  );
}
