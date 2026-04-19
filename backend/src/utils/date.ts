export function addDays(date: Date, days: number) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function isFutureDate(date: Date) {
  return date.getTime() > Date.now();
}

