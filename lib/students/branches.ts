export interface StudentBranch {
  code: string;
  name: string;
  aliases: readonly string[];
}

export const STUDENT_BRANCHES: readonly StudentBranch[] = [
  {
    code: "AIDS",
    name: "Artificial Intelligence & Data Science",
    aliases: ["AD", "AID"],
  },
  {
    code: "AIML",
    name: "Artificial Intelligence & Machine Learning",
    aliases: ["AM", "AIM"],
  },
  { code: "BTY", name: "Biotechnology", aliases: ["BT", "BTE"] },
  { code: "CIV", name: "Civil Engineering", aliases: ["CVE", "CV"] },
  {
    code: "CCE",
    name: "Computer & Communication Engineering",
    aliases: ["CC"],
  },
  {
    code: "CSE",
    name: "Computer Science & Engineering",
    aliases: ["CS"],
  },
  {
    code: "CYB",
    name: "Computer Science & Engineering (Cyber Security)",
    aliases: ["CS", "CY"],
  },
  { code: "EEE", name: "Electrical & Electronics Engineering", aliases: ["EE"] },
  {
    code: "ECE",
    name: "Electronics & Communication Engineering",
    aliases: ["EC"],
  },
  {
    code: "ACT",
    name: "Electronics & Communication Engineering (Advanced Communication Technology)",
    aliases: ["AC", "EC"],
  },
  {
    code: "VLSI",
    name: "Electronics Engineering (VLSI Design & Technology)",
    aliases: ["VL", "EC"],
  },
  {
    code: "ISE",
    name: "Information Science & Engineering",
    aliases: ["IS"],
  },
  { code: "MEC", name: "Mechanical Engineering", aliases: ["ME"] },
  { code: "RAI", name: "Robotics & Artificial Intelligence", aliases: ["RI"] },
];

export type StudentBranchCode = (typeof STUDENT_BRANCHES)[number]["code"];

export type BranchCodeResolution =
  | { status: "resolved"; branch: StudentBranch }
  | { status: "ambiguous"; branches: StudentBranch[] }
  | { status: "unknown" };

export function getStudentBranch(code: string): StudentBranch | undefined {
  const normalized = code.trim().toUpperCase();
  return STUDENT_BRANCHES.find((branch) => branch.code === normalized);
}

export function resolveBranchCode(code: string): BranchCodeResolution {
  const normalized = code.trim().toUpperCase();
  const officialMatch = getStudentBranch(normalized);

  if (officialMatch) {
    return { status: "resolved", branch: officialMatch };
  }

  const matches = STUDENT_BRANCHES.filter((branch) =>
    branch.aliases.includes(normalized)
  );

  if (matches.length === 1) {
    return { status: "resolved", branch: matches[0] };
  }

  if (matches.length > 1) {
    return { status: "ambiguous", branches: matches };
  }

  return { status: "unknown" };
}
