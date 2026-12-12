export function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)]"
    >
      <div className="h-48 w-full ep-skeleton" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-20 rounded-xs ep-skeleton" />
        <div className="h-6 w-3/4 rounded-xs ep-skeleton" />
        <div className="h-4 w-1/2 rounded-xs ep-skeleton" />
        <div className="pt-3 flex items-center justify-between border-t border-[var(--ep-border-neutral)]">
          <div className="h-5 w-20 rounded-xs ep-skeleton" />
          <div className="h-8 w-24 rounded-xs ep-skeleton" />
        </div>
      </div>
    </div>
  );
}

export function BookingCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] p-6 space-y-4"
    >
      <div className="flex justify-between">
        <div className="h-6 w-1/2 rounded-xs ep-skeleton" />
        <div className="h-6 w-24 rounded-xs ep-skeleton" />
      </div>
      <div className="h-4 w-1/3 rounded-xs ep-skeleton" />
      <div className="grid grid-cols-3 gap-4 pt-2">
        <div className="h-10 rounded-xs ep-skeleton" />
        <div className="h-10 rounded-xs ep-skeleton" />
        <div className="h-10 rounded-xs ep-skeleton" />
      </div>
    </div>
  );
}
