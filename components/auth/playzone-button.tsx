import { Gamepad2 } from "lucide-react";

import { Button } from "@/components/ui/button";

type PlayButtonProps = {
  isLoading: boolean;
  isPlayUser: boolean;
  onClick: () => void;
};

export default function PlayButton({ isLoading, isPlayUser, onClick }: PlayButtonProps) {
  return (
    <Button
      variant="outline"
      className="w-full relative overflow-hidden border border-gray-300"
      onClick={onClick}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-white via-neutral-500 to-white opacity-100 animate-silver-shimmer z-0" />
      <div className="absolute inset-0 bg-white/80 transition-colors duration-500 z-10" />
      <div className="relative z-20 flex items-center justify-center gap-2 text-neutral-800 transition-colors">
        {isLoading && isPlayUser ? (
          <>
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
            Setting up the arena...
          </>
        ) : (
          <>
            <Gamepad2 className="w-5 h-5" />
            <span>Playzone</span>
          </>
        )}
      </div>
    </Button>
  );
}
