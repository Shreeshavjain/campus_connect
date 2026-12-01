import { getAcademicYearStartMonth, getStudyYear } from "@/lib/students/academic";
import {
  getStudentBranch,
  resolveBranchCode,
  STUDENT_BRANCHES,
  type StudentBranch,
} from "@/lib/students/branches";
import type { IUser } from "@/models/User";

export const NMAMIT_COLLEGE_NAME = "NMAM Institute of Technology";

export interface ParsedStudentEmail {
  usn: string;
  collegeIdentifier: string;
  admissionYear: number;
  branchCode: string;
  studentNumber: string;
  college: string;
}

export type StudentEmailParseResult =
  | (ParsedStudentEmail & {
      status: "resolved";
      branch: StudentBranch;
    })
  | (ParsedStudentEmail & {
      status: "ambiguous";
      branches: StudentBranch[];
    })
  | (ParsedStudentEmail & { status: "unknown_branch" })
  | { status: "invalid"; reason: string };

export interface StudentAcademicProfile {
  usn: string;
  collegeIdentifier: string;
  admissionYear: number | null;
  branchCode: string;
  studentNumber: string;
  college: string;
  branch: string;
  year: number | null;
  academicYearStartMonth: number;
  branchSelectionRequired: boolean;
  branchOptions: StudentBranch[];
}

export function parseStudentEmail(
  email?: string | null
): StudentEmailParseResult {
  if (!email?.trim()) {
    return { status: "invalid", reason: "A college email address is required." };
  }

  const normalizedEmail = email.trim().toUpperCase();
  const emailParts = normalizedEmail.split("@");
  if (
    emailParts.length !== 2 ||
    emailParts[1] !== "NMAMIT.IN" ||
    !emailParts[0]
  ) {
    return {
      status: "invalid",
      reason: "Use an official @nmamit.in email address.",
    };
  }

  const match = /^([A-Z]{2})(\d{2})([A-Z]+)(\d{3})$/.exec(emailParts[0]);
  if (!match || match[1] !== "NN") {
    return {
      status: "invalid",
      reason: "The email username does not match the NMAMIT USN format.",
    };
  }

  const [, collegeIdentifier, twoDigitYear, branchCode, studentNumber] = match;
  const parsed: ParsedStudentEmail = {
    usn: emailParts[0],
    collegeIdentifier,
    admissionYear: 2000 + Number(twoDigitYear),
    branchCode,
    studentNumber,
    college: NMAMIT_COLLEGE_NAME,
  };
  const resolution = resolveBranchCode(branchCode);

  if (resolution.status === "resolved") {
    return { ...parsed, status: "resolved", branch: resolution.branch };
  }

  if (resolution.status === "ambiguous") {
    return { ...parsed, status: "ambiguous", branches: resolution.branches };
  }

  return { ...parsed, status: "unknown_branch" };
}

export function getStudentAcademicProfile(
  email: string,
  verifiedBranchCode?: string | null,
  academicYearStartMonth = getAcademicYearStartMonth()
): StudentAcademicProfile {
  const parsed = parseStudentEmail(email);
  const verifiedBranch = verifiedBranchCode
    ? getStudentBranch(verifiedBranchCode)
    : undefined;
  const branch =
    parsed.status === "resolved"
      ? parsed.branch
      : verifiedBranch;
  const hasParsedUsn = parsed.status !== "invalid";
  const admissionYear = hasParsedUsn ? parsed.admissionYear : null;

  return {
    usn: hasParsedUsn ? parsed.usn : "",
    collegeIdentifier: hasParsedUsn ? parsed.collegeIdentifier : "",
    admissionYear,
    branchCode: hasParsedUsn ? parsed.branchCode : "",
    studentNumber: hasParsedUsn ? parsed.studentNumber : "",
    college: NMAMIT_COLLEGE_NAME,
    branch: branch?.name ?? "",
    year:
      admissionYear === null
        ? null
        : getStudyYear(admissionYear, new Date(), academicYearStartMonth),
    academicYearStartMonth,
    branchSelectionRequired: !branch,
    branchOptions: branch ? [] : [...STUDENT_BRANCHES],
  };
}

export async function syncStudentAcademicProfile(
  user: IUser
): Promise<StudentAcademicProfile> {
  const startMonth = getAcademicYearStartMonth();
  const profile = getStudentAcademicProfile(
    user.email,
    user.verifiedBranchCode,
    startMonth
  );
  const parsed = parseStudentEmail(user.email);
  const verifiedBranchCode =
    parsed.status === "resolved" ? null : user.verifiedBranchCode ?? null;

  const changed =
    (user.usn ?? "") !== profile.usn ||
    (user.collegeIdentifier ?? "") !== profile.collegeIdentifier ||
    (user.admissionYear ?? null) !== profile.admissionYear ||
    (user.branchCode ?? "") !== profile.branchCode ||
    (user.studentNumber ?? "") !== profile.studentNumber ||
    (user.campus ?? "") !== profile.college ||
    (user.branch ?? "") !== profile.branch ||
    (user.year ?? null) !== profile.year ||
    (user.verifiedBranchCode ?? null) !== verifiedBranchCode;

  if (changed) {
    user.usn = profile.usn || null;
    user.collegeIdentifier = profile.collegeIdentifier || null;
    user.admissionYear = profile.admissionYear;
    user.branchCode = profile.branchCode || null;
    user.studentNumber = profile.studentNumber || null;
    user.campus = profile.college;
    user.branch = profile.branch || null;
    user.year = profile.year;
    user.verifiedBranchCode = verifiedBranchCode;
    await user.save();
  }

  return profile;
}
