export function formatStudyYear(year: number | null): string {
  if (year === null) return "Not specified";

  const suffix =
    year % 100 >= 11 && year % 100 <= 13
      ? "th"
      : year % 10 === 1
        ? "st"
        : year % 10 === 2
          ? "nd"
          : year % 10 === 3
            ? "rd"
            : "th";

  return `${year}${suffix} Year`;
}
