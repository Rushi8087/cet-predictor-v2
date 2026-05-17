"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Share2,
  Bookmark,
  Filter,
  ChevronDown,
  TrendingUp,
  MapPin,
  DollarSign,
  Copy,
  Check,
} from "lucide-react";
import { predictColleges } from "@/lib/predictor";
import type { PredictionResult, Category, Branch } from "@/types";
import ProbabilityBadge from "@/components/shared/ProbabilityBadge";
import AdSlot from "@/components/shared/AdSlot";

function ResultCard({ result, index }: { result: PredictionResult; index: number }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedList: string[] = JSON.parse(
      localStorage.getItem("compareList") || "[]"
    );
    setSaved(savedList.includes(result.college.id));
  }, [result.college.id]);

  const toggleSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    const savedList: string[] = JSON.parse(
      localStorage.getItem("compareList") || "[]"
    );
    const updated = saved
      ? savedList.filter((id) => id !== result.college.id)
      : [...savedList, result.college.id];
    localStorage.setItem("compareList", JSON.stringify(updated.slice(0, 3)));
    setSaved(!saved);
  };

  const placement = result.college.placements[0];
  const fees = result.college.branches.find((b) => b.name === result.branch)?.fees;

  return (
    <div
      className={`card p-5 hover:shadow-md transition-all duration-200 cursor-pointer border-l-4 animate-slide-up ${
        result.probability === "Safe"
          ? "border-l-emerald-500"
          : result.probability === "Moderate"
          ? "border-l-amber-500"
          : "border-l-red-500"
      }`}
      style={{ animationDelay: `${index * 50}ms` }}
      onClick={() => router.push(`/colleges/${result.college.slug}`)}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
              #{index + 1}
            </span>
            <ProbabilityBadge level={result.probability} />
            {result.likelyCAPRound !== "Unlikely" && (
              <span className="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-medium">
                {result.likelyCAPRound.replace("Round", "CAP R")}
              </span>
            )}
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base leading-tight">
            {result.college.name}
          </h3>
          <p className="text-blue-600 dark:text-blue-400 text-sm font-semibold mt-0.5">
            {result.branch}
          </p>
        </div>
        <button
          onClick={toggleSave}
          className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
            saved
              ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600"
              : "hover:bg-gray-100 dark:hover:bg-slate-700 text-slate-400"
          }`}
          title={saved ? "Remove from compare" : "Add to compare"}
        >
          <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
        <div>
          <p className="text-slate-400 dark:text-slate-500 text-xs mb-0.5">Location</p>
          <div className="flex items-center gap-1 text-slate-700 dark:text-slate-300">
            <MapPin className="w-3 h-3" />
            <span className="font-medium text-xs">{result.college.location}</span>
          </div>
        </div>
        <div>
          <p className="text-slate-400 dark:text-slate-500 text-xs mb-0.5">2024 Cutoff</p>
          <p className="font-bold text-slate-900 dark:text-white text-sm">
            {result.cutoff2024?.toFixed(2) ?? "—"}
          </p>
        </div>
        <div>
          <p className="text-slate-400 dark:text-slate-500 text-xs mb-0.5">Your Gap</p>
          <p className={`font-bold text-sm ${result.gap >= 0 ? "text-emerald-600" : "text-red-500"}`}>
            {result.gap >= 0 ? "+" : ""}{result.gap.toFixed(2)}
          </p>
        </div>
        {fees && (
          <div>
            <p className="text-slate-400 dark:text-slate-500 text-xs mb-0.5">Annual Fees</p>
            <div className="flex items-center gap-0.5 text-slate-700 dark:text-slate-300">
              <DollarSign className="w-3 h-3" />
              <span className="font-bold text-sm">₹{(fees / 1000).toFixed(0)}K</span>
            </div>
          </div>
        )}
      </div>

      {placement && (
        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-700 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-blue-500" />
            {placement.placementPercentage}% placed · Avg ₹{placement.averagePackage} LPA
          </span>
          <span className="text-slate-400 dark:text-slate-500">{result.college.naacGrade} NAAC</span>
        </div>
      )}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="card p-5 border-l-4 border-l-gray-200 dark:border-l-slate-700">
      <div className="skeleton h-4 w-24 mb-2 rounded" />
      <div className="skeleton h-5 w-3/4 mb-1 rounded" />
      <div className="skeleton h-4 w-1/2 mb-4 rounded" />
      <div className="grid grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i}>
            <div className="skeleton h-3 w-12 mb-1 rounded" />
            <div className="skeleton h-4 w-16 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

function PredictContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [results, setResults] = useState<PredictionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterProb, setFilterProb] = useState<string>("all");
  const [copied, setCopied] = useState(false);

  const percentile = parseFloat(searchParams.get("percentile") ?? "0");
  const category = (searchParams.get("category") ?? "Open") as Category;
  const district = searchParams.get("district") ?? "";
  const branch = searchParams.get("branch") as Branch | undefined;
  const round = (searchParams.get("round") ?? "Round1") as "Round1" | "Round2" | "Round3";
  const name = searchParams.get("name") ?? "";

  useEffect(() => {
    if (!percentile) {
      router.push("/");
      return;
    }
    setLoading(true);
    // Simulate brief load for UX
    setTimeout(() => {
      const predictions = predictColleges({
        percentile,
        category,
        preferredDistrict: district || undefined,
        preferredBranch: branch || undefined,
        round,
      });
      setResults(predictions);
      setLoading(false);
    }, 600);
  }, [searchParams]);

  const filtered = results.filter(
    (r) => filterProb === "all" || r.probability === filterProb
  );

  const counts = {
    safe: results.filter((r) => r.probability === "Safe").length,
    moderate: results.filter((r) => r.probability === "Moderate").length,
    ambitious: results.filter((r) => r.probability === "Ambitious").length,
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => router.push("/")}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="font-black text-slate-900 dark:text-white text-2xl">
            {name ? `Results for ${name}` : "Your College Predictions"}
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Percentile: <span className="font-bold text-blue-600">{percentile}</span>
            {" · "}Category: <span className="font-bold">{category}</span>
            {district && ` · ${district}`}
            {branch && ` · ${branch}`}
          </p>
        </div>
        <button
          onClick={handleShare}
          className="flex items-center gap-2 px-4 py-2 border border-gray-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
          {copied ? "Copied!" : "Share"}
        </button>
      </div>

      {/* Summary chips */}
      {!loading && (
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 px-4 py-2 rounded-xl text-center">
            <p className="text-2xl font-black text-emerald-600">{counts.safe}</p>
            <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">Safe ✅</p>
          </div>
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-2 rounded-xl text-center">
            <p className="text-2xl font-black text-amber-600">{counts.moderate}</p>
            <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">Moderate ⚠️</p>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-2 rounded-xl text-center">
            <p className="text-2xl font-black text-red-600">{counts.ambitious}</p>
            <p className="text-xs text-red-700 dark:text-red-400 font-medium">Ambitious 🎯</p>
          </div>
          <div className="flex-1 flex items-center justify-end gap-2">
            <Link
              href="/compare"
              className="text-sm text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1"
            >
              <Bookmark className="w-4 h-4" />
              Compare Saved
            </Link>
          </div>
        </div>
      )}

      {/* Ad slot */}
      <div className="mb-6">
        <AdSlot slot="predict-top" size="leaderboard" />
      </div>

      {/* Filter */}
      {!loading && results.length > 0 && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          <Filter className="w-4 h-4 text-slate-400" />
          {["all", "Safe", "Moderate", "Ambitious"].map((f) => (
            <button
              key={f}
              onClick={() => setFilterProb(f)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filterProb === f
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700"
              }`}
            >
              {f === "all" ? "All" : f}
              {f !== "all" && (
                <span className="ml-1 opacity-70">
                  ({f === "Safe" ? counts.safe : f === "Moderate" ? counts.moderate : counts.ambitious})
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Results */}
      <div className="space-y-3">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
          : filtered.length === 0
          ? (
            <div className="card p-12 text-center">
              <p className="text-4xl mb-4">🎯</p>
              <h3 className="font-bold text-slate-900 dark:text-white text-xl mb-2">
                No colleges found
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                {results.length === 0
                  ? "Your percentile may be below the ambitious range for most colleges. Try removing filters."
                  : "No results for this filter. Try a different probability level."}
              </p>
            </div>
          )
          : filtered.map((result, i) => (
            <ResultCard key={`${result.college.id}-${result.branch}`} result={result} index={i} />
          ))}
      </div>

      {/* Bottom Ad */}
      {!loading && filtered.length > 0 && (
        <div className="mt-8">
          <AdSlot slot="predict-bottom" size="leaderboard" />
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-8 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-sm text-amber-800 dark:text-amber-300">
        ⚠️ Predictions are based on previous year cutoff data (2022-2024). Actual cutoffs for 2025 
        may vary. Always verify with the official CET Cell website before making decisions.
      </div>
    </div>
  );
}

export default function PredictPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading...</div>}>
      <PredictContent />
    </Suspense>
  );
}
