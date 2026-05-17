// ─── Core Types ───────────────────────────────────────────────────────────────

export type Category =
  | "Open"
  | "OBC"
  | "SC"
  | "ST"
  | "VJ"
  | "NT1"
  | "NT2"
  | "NT3"
  | "EWS"
  | "TFWS";

export type Branch =
  | "Computer Engineering"
  | "Information Technology"
  | "Electronics & Telecommunication"
  | "Mechanical Engineering"
  | "Civil Engineering"
  | "Electrical Engineering"
  | "AIDS"
  | "AIML"
  | "Data Science";

export type CAPRound = "Round1" | "Round2" | "Round3";

export type ProbabilityLevel = "Safe" | "Moderate" | "Ambitious";

export type NAAGrade = "A++" | "A+" | "A" | "B++" | "B+" | "B" | "C" | "NA";

// ─── College ──────────────────────────────────────────────────────────────────

export interface Recruiter {
  name: string;
  logo?: string;
}

export interface PlacementData {
  year: number;
  placementPercentage: number;
  averagePackage: number; // in LPA
  highestPackage: number; // in LPA
  totalStudents: number;
  placedStudents: number;
  topRecruiters: Recruiter[];
  branchWise?: { branch: string; percentage: number; avgPackage: number }[];
}

export interface BranchInfo {
  name: Branch;
  seats: number;
  fees: number; // annual fees in INR
  duration: number; // years
}

export interface College {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  location: string;
  district: string;
  university: string;
  type: "Government" | "Aided" | "Unaided";
  naacGrade: NAAGrade;
  established: number;
  website: string;
  image?: string;
  description: string;
  branches: BranchInfo[];
  placements: PlacementData[];
  facilities: string[];
  ranking?: { body: string; rank: number; year: number }[];
}

// ─── Cutoff ───────────────────────────────────────────────────────────────────

export interface CutoffEntry {
  collegeId: string;
  collegeName: string;
  branch: Branch;
  category: Category;
  year: 2022 | 2023 | 2024;
  round: CAPRound;
  cutoffPercentile: number;
}

// ─── Predictor ────────────────────────────────────────────────────────────────

export interface PredictorInput {
  percentile: number;
  category: Category;
  preferredDistrict?: string;
  preferredBranch?: Branch;
  round?: "Round1" | "Round2" | "Round3"; 
}
export interface PredictionResult {
  college: College;
  branch: Branch;
  probability: ProbabilityLevel;
  cutoff2024?: number;
  cutoff2023?: number;
  cutoff2022?: number;
  likelyCAPRound: CAPRound | "Unlikely";
  gap: number; // difference between student percentile and cutoff
}

// ─── PDF Extraction ───────────────────────────────────────────────────────────

export interface ExtractedPDFData {
  name?: string;
  rollNumber?: string;
  percentile?: number;
  score?: number;
  category?: Category;
  applicationNumber?: string;
}

export interface PDFExtractionResult {
  success: boolean;
  data?: ExtractedPDFData;
  error?: string;
  rawText?: string;
}
