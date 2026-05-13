interface MaintenanceScreenProps {
  message: string;
}

export function MaintenanceScreen({ message }: MaintenanceScreenProps) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.18),_transparent_42%),linear-gradient(180deg,_hsl(var(--background)),_hsl(var(--muted)))] px-6 py-10 text-foreground">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-3xl items-center">
        <div className="w-full rounded-3xl border border-border/70 bg-background/90 p-8 shadow-2xl backdrop-blur sm:p-12">
          <div className="mb-6 inline-flex rounded-full border border-amber-400/50 bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
            Maintenance Mode
          </div>
          <div className="space-y-4">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              We&apos;ll be back shortly
            </h1>
            <p className="max-w-2xl whitespace-pre-wrap text-base leading-7 text-muted-foreground sm:text-lg">
              {message}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
