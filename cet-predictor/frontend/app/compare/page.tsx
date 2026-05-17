"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, X, Plus, Check, TrendingUp, DollarSign, Award, MapPin } from "lucide-react";
import { getAllColleges } from "@/lib/predictor";
import type { College } from "@/types";

function CollegeSelector({
  onSelect,
  excludeIds,
}: {
  onSelect: (college: College) => void;
  excludeIds: string[];
}) {
  const colleges = getAllColleges().filter((c) => !excludeIds.includes(c.id));
  const [search, setSearch] = useState("");
  const filtered = colleges.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.shortName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="card p-4">
      <input
        type="text"
        placeholder="Search college..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="input mb-3"
        autoFocus
      />
      <div className="space-y-1 max-h-64 overflow-y-auto">
        {filtered.map((c) => (
          <button
            key={c.id}
            onClick={() => onSelect(c)}
            className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors text-sm"
          >
            <span className="font-semibold text-slate-900 dark:text-white">{c.shortName}</span>
            <span className="text-slate-500 dark:text-slate-400 ml-2">— {c.name}</span>
          </button>
        ))}
        {filtered.length === 0 && (
          <p className="text-slate-400 dark:text-slate-500 text-sm text-center py-4">No results</p>
        )}
      </div>
    </div>
  );
}

const ROWS = [
  { label: "Type", key: (c: College) => c.type },
  { label: "NAAC Grade", key: (c: College) => c.naacGrade },
  { label: "University", key: (c: College) => c.university },
  { label: "Location", key: (c: College) => c.location },
  { label: "Established", key: (c: College) => c.established.toString() },
  { label: "Branches", key: (c: College) => c.branches.length.toString() },
  { label: "Min Annual Fees", key: (c: College) => `₹${Math.min(...c.branches.map((b) => b.fees)).toLocaleString()}` },
  { label: "2024 Placement %", key: (c: College) => `${c.placements[0]?.placementPercentage ?? "—"}%` },
  { label: "Avg Package (2024)", key: (c: College) => `₹${c.placements[0]?.averagePackage ?? "—"} LPA` },
  { label: "Highest Package (2024)", key: (c: College) => `₹${c.placements[0]?.highestPackage ?? "—"} LPA` },
  { label: "Top Recruiters", key: (c: College) => c.placements[0]?.topRecruiters.slice(0, 3).map((r) => r.name).join(", ") ?? "—" },
  { label: "Facilities", key: (c: College) => c.facilities.join(", ") },
];

export default function ComparePage() {
  const [selected, setSelected] = useState<College[]>([]);
  const [picking, setPicking] = useState<number | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    const savedIds: string[] = JSON.parse(localStorage.getItem("compareList") || "[]");
    if (savedIds.length > 0) {
      const colleges = getAllColleges().filter((c) => savedIds.includes(c.id));
      setSelected(colleges);
    }
  }, []);

  const removeCollege = (id: string) => {
    const updated = selected.filter((c) => c.id !== id);
    setSelected(updated);
    localStorage.setItem("compareList", JSON.stringify(updated.map((c) => c.id)));
  };

  const addCollege = (college: College) => {
    const updated = [...selected, college];
    setSelected(updated);
    localStorage.setItem("compareList", JSON.stringify(updated.map((c) => c.id)));
    setPicking(null);
  };

  const slots = [0, 1, 2];

  // Best value highlighting
  const getBest = (rowKey: (c: College) => string) => {
    if (selected.length < 2) return null;
    // For numeric-ish values, try to find max
    try {
      const vals = selected.map((c) => parseFloat(rowKey(c).replace(/[^0-9.]/g, "")));
      if (vals.some(isNaN)) return null;
      const max = Math.max(...vals);
      return selected.findIndex((c) => parseFloat(rowKey(c).replace(/[^0-9.]/g, "")) === max);
    } catch {
      return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Link href="/colleges" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="font-black text-slate-900 dark:text-white text-2xl">Compare Colleges</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Select up to 3 colleges to compare side-by-side
          </p>
        </div>
      </div>

      {/* College selector row */}
      <div className="grid grid-cols-3 gap-4 mb-2">
        {slots.map((i) => {
          const college = selected[i];
          return (
            <div key={i}>
              {college ? (
                <div className="card p-4 relative">
                  <button
                    onClick={() => removeCollege(college.id)}
                    className="absolute top-3 right-3 p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center text-white font-black text-sm mb-2">
                    {college.shortName.slice(0, 3)}
                  </div>
                  <p className="font-bold text-slate-900 dark:text-white text-sm leading-tight">
                    {college.shortName}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {college.location}
                  </p>
                </div>
              ) : picking === i ? (
                <CollegeSelector
                  onSelect={addCollege}
                  excludeIds={selected.map((c) => c.id)}
                />
              ) : (
                <button
                  onClick={() => setPicking(i)}
                  className="w-full card p-4 border-dashed border-2 border-gray-300 dark:border-slate-600 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-all text-center group"
                >
                  <Plus className="w-8 h-8 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 mx-auto mb-1 transition-colors" />
                  <p className="text-sm text-slate-400 dark:text-slate-500 group-hover:text-blue-500 font-medium transition-colors">
                    Add College
                  </p>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Comparison table */}
      {selected.length >= 2 && (
        <div className="card overflow-hidden mt-6 animate-fade-in">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700">
                  <th className="text-left py-3 px-4 text-slate-500 dark:text-slate-400 font-semibold w-40">
                    Criteria
                  </th>
                  {selected.map((c) => (
                    <th key={c.id} className="py-3 px-4 text-center font-bold text-slate-900 dark:text-white">
                      {c.shortName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row, ri) => {
                  const bestIdx = getBest(row.key);
                  return (
                    <tr
                      key={row.label}
                      className={`border-b border-gray-50 dark:border-slate-800 ${
                        ri % 2 === 0 ? "" : "bg-gray-50/50 dark:bg-slate-800/30"
                      }`}
                    >
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400 font-medium text-xs uppercase tracking-wide">
                        {row.label}
                      </td>
                      {selected.map((c, ci) => (
                        <td
                          key={c.id}
                          className={`py-3 px-4 text-center font-medium transition-colors ${
                            bestIdx === ci
                              ? "text-emerald-600 dark:text-emerald-400 font-bold"
                              : "text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          <span className="flex items-center justify-center gap-1">
                            {bestIdx === ci && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                            {row.key(c)}
                          </span>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected.length < 2 && (
        <div className="card p-12 text-center mt-4">
          <p className="text-4xl mb-4">⚖️</p>
          <h3 className="font-bold text-slate-900 dark:text-white text-xl mb-2">
            Add at least 2 colleges to compare
          </h3>
          <p className="text-slate-500 dark:text-slate-400">
            Click the + slots above or{" "}
            <Link href="/colleges" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
              browse colleges
            </Link>{" "}
            and bookmark them.
          </p>
        </div>
      )}
    </div>
  );
}
