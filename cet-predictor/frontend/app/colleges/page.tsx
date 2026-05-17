import type { Metadata } from "next";
import Link from "next/link";
import { getAllColleges } from "@/lib/predictor";
import CollegesClient from "./CollegesClient";

export const metadata: Metadata = {
  title: "Engineering Colleges Maharashtra — MHT-CET 2024",
  description:
    "Browse all Maharashtra engineering colleges with cutoffs, placements, fees and NAAC grades. Filter by district, type and branch.",
  keywords: ["engineering colleges Maharashtra", "MHT CET colleges list", "best engineering colleges pune", "Mumbai engineering colleges"],
};

export default function CollegesPage() {
  const colleges = getAllColleges();
  return <CollegesClient colleges={colleges} />;
}
