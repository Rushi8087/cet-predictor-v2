"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  TrendingUp,
  DollarSign,
  Award,
  Users,
  Building,
  ChevronDown,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { College, CutoffEntry } from "@/types";
import AdSlot from "@/components/shared/AdSlot";

const COLORS = ["#2563eb", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4"];

function StatCard({
  icon: Icon,
  label,
  value,
  color = "blue",
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color?: string;
}) {
  const colorMap: Record<string, string> = {
    blue: "bg-blue-50 dark:bg-blue-900/20 text-blue-600",
    emerald: "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600",
    amber: "bg-amber-50 dark:bg-amber-900/20 text-amber-600",
    purple: "bg-purple-50 dark:bg-purple-900/20 text-purple-600",
  };
  return (
    <div className="card p-5 text-center">
      <div className={`w-12 h-12 ${colorMap[color]} rounded-xl flex items-center justify-center mx-auto mb-3`}>
        <Icon className="w-6 h-6" />
      </div>
      <p className="text-2xl font-black text-slate-900 dark:text-white">{value}</p>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{label}</p>
    </div>
  );
}

export default function CollegeDetailClient({
  college,
  cutoffs,
}: {
  college: College;
  cutoffs: CutoffEntry[];
}) {
  const [activeTab, setActiveTab] = useState<"overview" | "placements" | "cutoffs">("overview");
  const [saved, setSaved] = useState(() => {
    if (typeof window === "undefined") return false;
    const list: string[] = JSON.parse(localStorage.getItem("compareList") || "[]");
    return list.includes(college.id);
  });
  const [cutoffCategory, setCutoffCategory] = useState("Open");
  const [cutoffBranch, setCutoffBranch] = useState(college.branches[0]?.name ?? "");

  const toggleSave = () => {
    const list: string[] = JSON.parse(localStorage.getItem("compareList") || "[]");
    const updated = saved
      ? list.filter((id) => id !== college.id)
      : [...list, college.id].slice(0, 3);
    localStorage.setItem("compareList", JSON.stringify(updated));
    setSaved(!saved);
  };

  const placement = college.placements[0];

  // Placement bar chart data
  const placementBarData = college.placements
    .slice()
    .reverse()
    .map((p) => ({
      year: p.year,
      "Avg Package (LPA)": p.averagePackage,
      "Highest Package (LPA)": p.highestPackage,
      "Placement %": p.placementPercentage,
    }));

  // Recruiter pie chart (mock per-recruiter data)
  const recruiterData = (placement?.topRecruiters ?? []).slice(0, 6).map((r) => ({
    name: r.name,
    value: Math.round(100 / (placement?.topRecruiters?.length || 1)),
  }));

  // Filtered cutoffs
  const filteredCutoffs = cutoffs.filter(
    (c) => c.category === cutoffCategory && c.branch === cutoffBranch
  );

  const branches = Array.from(new Set(cutoffs.map((c) => c.branch)));
  const categories = Array.from(new Set(cutoffs.map((c) => c.category)));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-6">
        <Link href="/colleges" className="hover:text-blue-600 flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" /> Colleges
        </Link>
        <span>/</span>
        <span className="text-slate-900 dark:text-white font-medium">{college.shortName}</span>
      </div>

      {/* Hero card */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-xl shadow-blue-500/30 flex-shrink-0">
            {college.shortName.slice(0, 3)}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h1 className="font-black text-slate-900 dark:text-white text-2xl">
                {college.name}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                college.type === "Government"
                  ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400"
                  : college.type === "Aided"
                  ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400"
                  : "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400"
              }`}>
                {college.type}
              </span>
              <span className="text-xs font-bold bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2.5 py-1 rounded-full">
                NAAC {college.naacGrade}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Building className="w-3.5 h-3.5" /> Est. {college.established}
              </span>
            </div>
            <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-sm mb-3">
              <MapPin className="w-4 h-4" />
              {college.location} · {college.university}
            </div>
            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
              {college.description}
            </p>
          </div>
          <div className="flex flex-row sm:flex-col gap-2 flex-shrink-0">
            <button
              onClick={toggleSave}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${
                saved
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "border-gray-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-blue-300"
              }`}
            >
              {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              {saved ? "Saved" : "Compare"}
            </button>
            <a
              href={college.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:border-blue-300 transition-all"
            >
              <ExternalLink className="w-4 h-4" /> Website
            </a>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatCard icon={TrendingUp} label="Placement %" value={`${placement?.placementPercentage ?? "—"}%`} color="blue" />
        <StatCard icon={DollarSign} label="Avg Package" value={`₹${placement?.averagePackage ?? "—"} LPA`} color="emerald" />
        <StatCard icon={Award} label="Highest Pkg" value={`₹${placement?.highestPackage ?? "—"} LPA`} color="amber" />
        <StatCard icon={Users} label="Branches" value={college.branches.length} color="purple" />
      </div>

      {/* Ad slot */}
      <div className="mb-6">
        <AdSlot slot="college-detail-mid" size="leaderboard" />
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 dark:bg-slate-800 rounded-xl p-1 mb-6">
        {[
          { id: "overview", label: "Overview" },
          { id: "placements", label: "Placements" },
          { id: "cutoffs", label: "Cutoffs" },
        ].map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as typeof activeTab)}
            className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              activeTab === id
                ? "bg-white dark:bg-slate-700 text-blue-600 shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Overview Tab ── */}
      {activeTab === "overview" && (
        <div className="space-y-6 animate-fade-in">
          {/* Branches */}
          <div className="card p-6">
            <h2 className="font-bold text-slate-900 dark:text-white text-lg mb-4">Available Branches & Fees</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-slate-700">
                    <th className="text-left py-2 px-3 text-slate-500 dark:text-slate-400 font-semibold">Branch</th>
                    <th className="text-center py-2 px-3 text-slate-500 dark:text-slate-400 font-semibold">Seats</th>
                    <th className="text-right py-2 px-3 text-slate-500 dark:text-slate-400 font-semibold">Annual Fees</th>
                  </tr>
                </thead>
                <tbody>
                  {college.branches.map((b) => (
                    <tr key={b.name} className="border-b border-gray-50 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-700/30">
                      <td className="py-3 px-3 font-medium text-slate-900 dark:text-white">{b.name}</td>
                      <td className="py-3 px-3 text-center text-slate-600 dark:text-slate-400">{b.seats}</td>
                      <td className="py-3 px-3 text-right font-bold text-slate-900 dark:text-white">₹{b.fees.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Facilities */}
          <div className="card p-6">
            <h2 className="font-bold text-slate-900 dark:text-white text-lg mb-4">Facilities</h2>
            <div className="flex flex-wrap gap-2">
              {college.facilities.map((f) => (
                <span key={f} className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-sm px-3 py-1.5 rounded-xl font-medium">
                  {f}
                </span>
              ))}
            </div>
          </div>

          {/* Rankings */}
          {college.ranking && college.ranking.length > 0 && (
            <div className="card p-6">
              <h2 className="font-bold text-slate-900 dark:text-white text-lg mb-4">Rankings</h2>
              <div className="flex flex-wrap gap-4">
                {college.ranking.map((r) => (
                  <div key={r.body} className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl px-5 py-4 text-center">
                    <p className="text-3xl font-black text-amber-600">#{r.rank}</p>
                    <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">{r.body}</p>
                    <p className="text-xs text-amber-600/70 dark:text-amber-400/70">{r.year}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Placements Tab ── */}
      {activeTab === "placements" && (
        <div className="space-y-6 animate-fade-in">
          {/* Package trend chart */}
          <div className="card p-6">
            <h2 className="font-bold text-slate-900 dark:text-white text-lg mb-6">Package Trend (LPA)</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={placementBarData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                  }}
                />
                <Legend />
                <Bar dataKey="Avg Package (LPA)" fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Highest Package (LPA)" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Placement % trend */}
          <div className="card p-6">
            <h2 className="font-bold text-slate-900 dark:text-white text-lg mb-6">Placement Percentage by Year</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={placementBarData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="Placement %" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Top recruiters */}
          <div className="card p-6">
            <h2 className="font-bold text-slate-900 dark:text-white text-lg mb-4">Top Recruiters (2024)</h2>
            <div className="flex flex-row flex-wrap gap-4 items-center">
              <div style={{ width: 200, height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={recruiterData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {recruiterData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 flex flex-wrap gap-2">
                {(placement?.topRecruiters ?? []).map((r, i) => (
                  <div
                    key={r.name}
                    className="flex items-center gap-2 bg-gray-50 dark:bg-slate-700/50 px-3 py-2 rounded-xl"
                  >
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ background: COLORS[i % COLORS.length] }}
                    />
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {r.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Year-wise table */}
          <div className="card p-6">
            <h2 className="font-bold text-slate-900 dark:text-white text-lg mb-4">Year-wise Placement Summary</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-slate-700">
                    {["Year", "Placed", "Total", "%", "Avg Pkg", "Highest Pkg"].map((h) => (
                      <th key={h} className="py-2 px-3 text-slate-500 dark:text-slate-400 font-semibold text-right first:text-left">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {college.placements.map((p) => (
                    <tr key={p.year} className="border-b border-gray-50 dark:border-slate-800">
                      <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{p.year}</td>
                      <td className="py-3 px-3 text-right text-slate-600 dark:text-slate-400">{p.placedStudents}</td>
                      <td className="py-3 px-3 text-right text-slate-600 dark:text-slate-400">{p.totalStudents}</td>
                      <td className="py-3 px-3 text-right font-bold text-emerald-600">{p.placementPercentage}%</td>
                      <td className="py-3 px-3 text-right font-bold text-blue-600">₹{p.averagePackage} LPA</td>
                      <td className="py-3 px-3 text-right font-bold text-purple-600">₹{p.highestPackage} LPA</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── Cutoffs Tab ── */}
      {activeTab === "cutoffs" && (
        <div className="space-y-6 animate-fade-in">
          <div className="card p-6">
            <h2 className="font-bold text-slate-900 dark:text-white text-lg mb-4">Previous Year Cutoffs</h2>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative">
                <select
                  value={cutoffBranch}
                  onChange={(e) => setCutoffBranch(e.target.value)}
                  className="select pr-8 w-full sm:w-64"
                >
                  {branches.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
              <div className="relative">
                <select
                  value={cutoffCategory}
                  onChange={(e) => setCutoffCategory(e.target.value)}
                  className="select pr-8 w-full sm:w-36"
                >
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {filteredCutoffs.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 text-center py-6">
                No cutoff data available for this combination
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-slate-700">
                      <th className="text-left py-2 px-3 text-slate-500 dark:text-slate-400 font-semibold">Year</th>
                      <th className="text-center py-2 px-3 text-slate-500 dark:text-slate-400 font-semibold">CAP Round 1</th>
                      <th className="text-center py-2 px-3 text-slate-500 dark:text-slate-400 font-semibold">CAP Round 2</th>
                      <th className="text-center py-2 px-3 text-slate-500 dark:text-slate-400 font-semibold">CAP Round 3</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[2024, 2023, 2022].map((year) => {
                      const r1 = filteredCutoffs.find((c) => c.year === year && c.round === "Round1");
                      const r2 = filteredCutoffs.find((c) => c.year === year && c.round === "Round2");
                      const r3 = filteredCutoffs.find((c) => c.year === year && c.round === "Round3");
                      if (!r1 && !r2 && !r3) return null;
                      return (
                        <tr key={year} className="border-b border-gray-50 dark:border-slate-800">
                          <td className="py-3 px-3 font-bold text-slate-900 dark:text-white">{year}</td>
                          <td className="py-3 px-3 text-center font-semibold text-blue-600">{r1?.cutoffPercentile.toFixed(2) ?? "—"}</td>
                          <td className="py-3 px-3 text-center font-semibold text-blue-500">{r2?.cutoffPercentile.toFixed(2) ?? "—"}</td>
                          <td className="py-3 px-3 text-center font-semibold text-blue-400">{r3?.cutoffPercentile.toFixed(2) ?? "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom ad */}
      <div className="mt-8">
        <AdSlot slot="college-detail-bottom" size="rectangle" className="mx-auto" />
      </div>
    </div>
  );
}
