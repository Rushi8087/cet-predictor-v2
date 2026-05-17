import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCollegeBySlug, getCutoffsForCollege } from "@/lib/predictor";
import CollegeDetailClient from "./CollegeDetailClient";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const college = getCollegeBySlug(params.slug);
  if (!college) return { title: "College Not Found" };
  return {
    title: `${college.name} — Cutoffs, Placements & Fees`,
    description: `${college.name} (${college.shortName}): NAAC ${college.naacGrade}, ${college.placements[0]?.averagePackage} LPA avg package, ₹${college.branches[0]?.fees.toLocaleString()} fees. View 2022-2024 cutoffs and placement stats.`,
    keywords: [
      `${college.shortName} cutoff`,
      `${college.name} placements`,
      `${college.shortName} MHT CET`,
      `engineering college ${college.location}`,
    ],
  };
}

export default function CollegeDetailPage({ params }: Props) {
  const college = getCollegeBySlug(params.slug);
  if (!college) notFound();
  const cutoffs = getCutoffsForCollege(college.id);
  return <CollegeDetailClient college={college} cutoffs={cutoffs} />;
}
