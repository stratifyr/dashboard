export default function StrategyLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex h-[calc(100dvh-3rem-max(0.75rem,env(safe-area-inset-bottom)))] min-h-0 flex-col gap-2 md:h-[calc(100dvh-3rem-0.5rem)]">
      {children}
    </div>
  );
}
