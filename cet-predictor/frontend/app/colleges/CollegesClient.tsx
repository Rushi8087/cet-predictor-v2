"use client";
import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, MapPin, TrendingUp, Filter, Bookmark, ChevronDown } from "lucide-react";
import type { College } from "@/types";

const TYPE_COLORS = {
  Government: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400",
  Aided: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400",
  Unaided: "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400",
};

function CollegeCard({ college }: { college: College }) {
  const placement = college.placements[0];
  const minFees = Math.min(...college.branches.map((b) => b.fees));

  return (
    <Link
      href={`/colleges/${college.slug}`}
      className="card p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 block group"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center text-white font-black text-sm flex-shrink-0 shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform">
          {college.shortName.slice(0, 3)}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-slate-900 dark:text-white text-base leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
            {college.name}
          </h3>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${TYPE_COLORS[college.type]}`}>
              {college.type}
            </span>
            <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full font-medium">
              NAAC {college.naacGrade}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-sm mb-4">
        <MapPin className="w-3.5 h-3.5" />
        <span>{college.location} · {college.university}</span>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center mb-4">
        <div className="bg-gray-50 dark:bg-slate-700/50 rounded-xl p-3">
          <p className="text-lg font-black text-blue-600">{placement?.placementPercentage ?? "—"}%</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Placed</p>
        </div>
        <div className="bg-gray-50 dark:bg-slate-700/50 rounded-xl p-3">
          <p className="text-lg font-black text-emerald-600">₹{placement?.averagePackage ?? "—"}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Avg LPA</p>
        </div>
        <div className="bg-gray-50 dark:bg-slate-700/50 rounded-xl p-3">
          <p className="text-lg font-black text-purple-600">₹{(minFees / 1000).toFixed(0)}K</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Fees/yr</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {college.branches.slice(0, 3).map((b) => (
          <span key={b.name} className="text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-lg font-medium">
            {b.name.length > 15 ? b.name.slice(0, 13) + "…" : b.name}
          </span>
        ))}
        {college.branches.length > 3 && (
          <span className="text-xs text-slate-400 dark:text-slate-500 px-2 py-1">
            +{college.branches.length - 3} more
          </span>
        )}
      </div>
    </Link>
  );
}

export default function CollegesClient({ colleges }: { colleges: College[] }) {
  const [query, setQuery] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [sortBy, setSortBy] = useState<"placement" | "fees" | "naac">("placement");

  const districts = Array.from(new Set(colleges.map((c) => c.district))).sort();

  const filtered = useMemo(() => {
    return colleges
      .filter((c) => {
        const q = query.toLowerCase();
        const matchQuery =
          !q ||
          c.name.toLowerCase().includes(q) ||
          c.shortName.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q) ||
          c.branches.some((b) => b.name.toLowerCase().includes(q));
        const matchDistrict = !districtFilter || c.district === districtFilter;
        const matchType = !typeFilter || c.type === typeFilter;
        return matchQuery && matchDistrict && matchType;
      })
      .sort((a, b) => {
        if (sortBy === "placement") {
          return (b.placements[0]?.placementPercentage ?? 0) - (a.placements[0]?.placementPercentage ?? 0);
        }
        if (sortBy === "fees") {
          const fA = Math.min(...a.branches.map((br) => br.fees));
          const fB = Math.min(...b.branches.map((br) => br.fees));
          return fA - fB;
        }
        if (sortBy === "naac") {
          const grades = ["A++", "A+", "A", "B++", "B+", "B", "C", "NA"];
          return grades.indexOf(a.naacGrade) - grades.indexOf(b.naacGrade);
        }
        return 0;
      });
  }, [colleges, query, districtFilter, typeFilter, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2">
          Maharashtra Engineering Colleges
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          {colleges.length} colleges listed with placement stats, fees, and cutoff data
        </p>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search college, location, or branch..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="input pl-10"
            />
          </div>
          <div className="relative">
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="select pr-8 w-full sm:w-44"
            >
              <option value="">All Districts</option>
              {districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          <div className="relative">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="select pr-8 w-full sm:w-40"
            >
              <option value="">All Types</option>
              <option value="Government">Government</option>
              <option value="Aided">Aided</option>
              <option value="Unaided">Unaided</option>
            </select>
            <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "placement" | "fees" | "naac")}
              className="select pr-8 w-full sm:w-44"
            >
              <option value="placement">Sort: Placement %</option>
              <option value="fees">Sort: Fees (Low-High)</option>
              <option value="naac">Sort: NAAC Grade</option>
            </select>
            <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Showing <span className="font-bold text-slate-900 dark:text-white">{filtered.length}</span> colleges
        </p>
        <Link href="/compare" className="text-sm text-blue-600 dark:text-blue-400 font-semibold hover:underline flex items-center gap-1">
          <Bookmark className="w-4 h-4" />
          Compare Saved
        </Link>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-4xl mb-4">🔍</p>
          <h3 className="font-bold text-slate-900 dark:text-white text-xl mb-2">No colleges found</h3>
          <p className="text-slate-500 dark:text-slate-400">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((college) => (
            <CollegeCard key={college.id} college={college} />
          ))}
        </div>
      )}
    </div>
  );
}
