/**
 * Calculates a late-return fine using whole calendar-day periods.
 * A return on or before the due date has no fine.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay = 10,
): number {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  const daysLate = Math.max(
    0,
    Math.ceil((returnDate.getTime() - dueDate.getTime()) / millisecondsPerDay),
  );

  return daysLate * ratePerDay;
}
