import type {
  College,
  CutoffEntry,
  PredictorInput,
  PredictionResult,
  ProbabilityLevel,
  CAPRound,
  Branch,
} from "@/types";
import collegesData from "@/data/colleges.json";
import cutoffsData from "@/data/cutoffs.json";

const colleges = collegesData as College[];
const cutoffs = cutoffsData as CutoffEntry[];

export function getProbability(
  studentPercentile: number,
  cutoff: number
): ProbabilityLevel | null {
  const gap = studentPercentile - cutoff;
  if (gap >= 0) return "Safe";
  if (gap >= -3) return "Moderate";
  if (gap >= -6) return "Ambitious";
  return null;
}

export function getLikelyCAPRound(
  studentPercentile: number,
  collegeId: string,
  branch: Branch,
  category: string
): CAPRound | "Unlikely" {
  const rounds: CAPRound[] = ["Round1", "Round2", "Round3"];
  for (const round of rounds) {
    const entry = cutoffs.find(
      (c) =>
        c.collegeId === collegeId &&
        c.branch === branch &&
        c.category === category &&
        c.year === 2024 &&
        c.round === round
    );
    if (entry && studentPercentile >= entry.cutoffPercentile) return round;
  }
  const r3 = cutoffs.find(
    (c) =>
      c.collegeId === collegeId &&
      c.branch === branch &&
      c.category === category &&
      c.year === 2024 &&
      c.round === "Round3"
  );
  if (r3 && studentPercentile >= r3.cutoffPercentile - 6) return "Round3";
  return "Unlikely";
}

export function predictColleges(input: PredictorInput): PredictionResult[] {
  const selectedRound = input.round ?? "Round1";
  const results: PredictionResult[] = [];

  for (const college of colleges) {
    if (
      input.preferredDistrict &&
      college.district.toLowerCase() !== input.preferredDistrict.toLowerCase()
    ) continue;

    for (const branchInfo of college.branches) {
      if (input.preferredBranch && branchInfo.name !== input.preferredBranch) continue;

      // Find cutoff for selected round + category
      const cutoffSelected = cutoffs.find(
        (c) =>
          c.collegeId === college.id &&
          c.branch === branchInfo.name &&
          c.category === input.category &&
          c.year === 2024 &&
          c.round === selectedRound
      );

      // Fallback to Open category for selected round
      const effectiveCutoff =
        cutoffSelected ||
        cutoffs.find(
          (c) =>
            c.collegeId === college.id &&
            c.branch === branchInfo.name &&
            c.category === "Open" &&
            c.year === 2024 &&
            c.round === selectedRound
        );

      if (!effectiveCutoff) continue;

      const probability = getProbability(
        input.percentile,
        effectiveCutoff.cutoffPercentile
      );
      if (!probability) continue;

      const gap = input.percentile - effectiveCutoff.cutoffPercentile;

      // Also fetch other years/rounds for display
      const cutoff2024R1 = cutoffs.find(
        (c) =>
          c.collegeId === college.id &&
          c.branch === branchInfo.name &&
          c.category === input.category &&
          c.year === 2024 &&
          c.round === "Round1"
      );
      const cutoff2023 = cutoffs.find(
        (c) =>
          c.collegeId === college.id &&
          c.branch === branchInfo.name &&
          c.category === input.category &&
          c.year === 2023 &&
          c.round === "Round1"
      );
      const cutoff2022 = cutoffs.find(
        (c) =>
          c.collegeId === college.id &&
          c.branch === branchInfo.name &&
          c.category === input.category &&
          c.year === 2022 &&
          c.round === "Round1"
      );

      const likelyCAPRound = getLikelyCAPRound(
        input.percentile,
        college.id,
        branchInfo.name,
        input.category
      );

      results.push({
        college,
        branch: branchInfo.name,
        probability,
        cutoff2024: effectiveCutoff.cutoffPercentile,
        cutoff2023: cutoff2023?.cutoffPercentile,
        cutoff2022: cutoff2022?.cutoffPercentile,
        likelyCAPRound,
        gap,
      });
    }
  }

  const order: Record<ProbabilityLevel, number> = {
    Safe: 0,
    Moderate: 1,
    Ambitious: 2,
  };

  results.sort((a, b) => {
    const orderDiff = order[a.probability] - order[b.probability];
    if (orderDiff !== 0) return orderDiff;
    return (b.cutoff2024 ?? 0) - (a.cutoff2024 ?? 0); // highest cutoff first
  });

  return results;
}

export function getCollegeBySlug(slug: string): College | undefined {
  return colleges.find((c) => c.slug === slug);
}
export function getAllColleges(): College[] { return colleges; }
export function getCutoffsForCollege(collegeId: string): CutoffEntry[] {
  return cutoffs.filter((c) => c.collegeId === collegeId);
}
export function getAllCutoffs(): CutoffEntry[] { return cutoffs; }

export const DISTRICTS = [
  "Pune", "Mumbai", "Nagpur", "Thane", "Nashik",
  "Aurangabad", "Sangli", "Amravati", "Kolhapur", "Solapur",
];

export const BRANCHES = [
  "Computer Engineering", "Information Technology",
  "Electronics & Telecommunication", "Mechanical Engineering",
  "Civil Engineering", "Electrical Engineering",
  "AIDS", "AIML", "Data Science",
];

export const CATEGORIES = [
  "Open", "OBC", "SC", "ST", "VJ",
  "NT1", "NT2", "NT3", "EWS", "TFWS",
];