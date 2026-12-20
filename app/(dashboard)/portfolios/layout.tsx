export default function PortfoliosLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2 px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4 md:pb-2">
      {children}
    </div>
  );
}
