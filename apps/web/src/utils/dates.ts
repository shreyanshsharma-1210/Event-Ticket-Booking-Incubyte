export function isEventStarted(eventDateIso: string, nowMs = Date.now()): boolean {
  return Date.parse(eventDateIso) <= nowMs;
}

export function formatEventDate(eventDateIso: string): string {
  const date = new Date(eventDateIso);
  if (Number.isNaN(date.getTime())) {
    return eventDateIso;
  }
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
