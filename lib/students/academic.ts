export const DEFAULT_ACADEMIC_YEAR_START_MONTH = 6;

export function getAcademicYearStartMonth(
  configuredMonth = process.env.ACADEMIC_YEAR_START_MONTH
): number {
  if (configuredMonth === undefined || configuredMonth.trim() === "") {
    return DEFAULT_ACADEMIC_YEAR_START_MONTH;
  }

  const month = Number(configuredMonth);
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error("ACADEMIC_YEAR_START_MONTH must be an integer from 1 to 12.");
  }

  return month;
}

export function getCurrentAcademicYear(
  date: Date = new Date(),
  startMonth = DEFAULT_ACADEMIC_YEAR_START_MONTH
): number {
  const year = date.getFullYear();
  return date.getMonth() + 1 >= startMonth ? year : year - 1;
}

export function getStudyYear(
  admissionYear: number,
  date: Date = new Date(),
  startMonth = DEFAULT_ACADEMIC_YEAR_START_MONTH
): number | null {
  const studyYear = getCurrentAcademicYear(date, startMonth) - admissionYear + 1;
  return studyYear >= 1 && studyYear <= 4 ? studyYear : null;
}
