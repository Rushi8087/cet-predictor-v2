"use client";
import { useState, useMemo } from "react";
import { Search, Filter, ChevronDown, ExternalLink } from "lucide-react";
import Link from "next/link";
import { getAllCutoffs, getAllColleges } from "@/lib/predictor";
import type { CutoffEntry } from "@/types";

export default function CutoffsPage() {
  const cutoffs = getAllCutoffs();
  const colleges = getAllColleges();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Open");
  const [yearFilter, setYearFilter] = useState<string>("2024");
  const [roundFilter, setRoundFilter] = useState<string>("Round1");
  const [collegeFilter, setCollegeFilter] = useState("");
  const [branchFilter, setBranchFilter] = useState("");

  const uniqueColleges = Array.from(new Set(cutoffs.map((c) => c.collegeName))).sort();
  const uniqueBranches = Array.from(new Set(cutoffs.map((c) => c.branch))).sort();
  const categories = ["Open", "OBC", "SC", "ST", "VJ", "NT1", "NT2", "NT3", "EWS", "TFWS"];

  const filtered = useMemo(() => {
    return cutoffs.filter((c) => {
      const q = query.toLowerCase();
      const matchQuery =
        !q ||
        c.collegeName.toLowerCase().includes(q) ||
        c.branch.toLowerCase().includes(q);
      const matchCategory = c.category === categoryFilter;
      const matchYear = !yearFilter || c.year === parseInt(yearFilter);
      const matchRound = !roundFilter || c.round === roundFilter;
      const matchCollege = !collegeFilter || c.collegeName === collegeFilter;
      const matchBranch = !branchFilter || c.branch === branchFilter;
      return matchQuery && matchCategory && matchYear && matchRound && matchCollege && matchBranch;
    });
  }, [cutoffs, query, categoryFilter, yearFilter, roundFilter, collegeFilter, branchFilter]);

  const getCollegeSlug = (collegeName: string) => {
    return colleges.find((c) => c.name.includes(collegeName.split(" ")[0]))?.slug ?? "";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white mb-2">
          MHT-CET Cutoff Data 2022–2024
        </h1>
        <p className="text-slate-500 dark:text-slate-400">
          CAP Round 1, 2 & 3 closing cutoffs for all Maharashtra engineering colleges
        </p>
      </div>

      {/* Filter bar */}
      <div className="card p-4 mb-6">
        <div className="flex flex-col gap-3">
          {/* Row 1 */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search college or branch..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="input pl-10"
              />
            </div>
            <div className="relative">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="select pr-8 w-full sm:w-36"
              >
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="select pr-8 w-full sm:w-32"
              >
                <option value="">All Years</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
                <option value="2022">2022</option>
              </select>
              <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select
                value={roundFilter}
                onChange={(e) => setRoundFilter(e.target.value)}
                className="select pr-8 w-full sm:w-36"
              >
                <option value="">All Rounds</option>
                <option value="Round1">CAP Round 1</option>
                <option value="Round2">CAP Round 2</option>
                <option value="Round3">CAP Round 3</option>
              </select>
              <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>
          {/* Row 2 */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <select
                value={collegeFilter}
                onChange={(e) => setCollegeFilter(e.target.value)}
                className="select pr-8 w-full"
              >
                <option value="">All Colleges</option>
                {uniqueColleges.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative flex-1">
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="select pr-8 w-full"
              >
                <option value="">All Branches</option>
                {uniqueBranches.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
            <button
              onClick={() => {
                setQuery("");
                setCategoryFilter("Open");
                setYearFilter("2024");
                setRoundFilter("Round1");
                setCollegeFilter("");
                setBranchFilter("");
              }}
              className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
        Showing <span className="font-bold text-slate-900 dark:text-white">{filtered.length}</span> records
        {categoryFilter && ` for ${categoryFilter} category`}
        {yearFilter && ` · ${yearFilter}`}
        {roundFilter && ` · ${roundFilter.replace("Round", "CAP Round ")}`}
      </p>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700">
                {["College", "Branch", "Category", "Year", "Round", "Cutoff Percentile"].map((h) => (
                  <th
                    key={h}
                    className={`py-3 px-4 text-slate-500 dark:text-slate-400 font-semibold text-xs uppercase tracking-wide ${
                      h === "College" ? "text-left" : "text-center"
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-slate-500">
                    No cutoff records match your filters
                  </td>
                </tr>
              ) : (
                filtered.map((c, i) => {
                  const slug = colleges.find((col) =>
                    col.id === c.collegeId
                  )?.slug;
                  return (
                    <tr
                      key={i}
                      className="border-b border-gray-50 dark:border-slate-800 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition-colors"
                    >
                      <td className="py-3 px-4">
                        {slug ? (
                          <Link
                            href={`/colleges/${slug}`}
                            className="font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                          >
                            {c.collegeName}
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        ) : (
                          <span className="font-semibold text-slate-900 dark:text-white">{c.collegeName}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-600 dark:text-slate-400">
                        {c.branch}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="bg-gray-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md text-xs font-medium">
                          {c.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center text-slate-600 dark:text-slate-400 font-medium">
                        {c.year}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-md text-xs font-medium">
                          {c.round.replace("Round", "R")}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="font-black text-slate-900 dark:text-white text-base">
                          {c.cutoffPercentile.toFixed(2)}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Note */}
      <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 text-sm text-blue-800 dark:text-blue-300">
        <strong>Note:</strong> These are closing percentile cutoffs from official CAP rounds. 
        The cutoff shown is the last rank/percentile at which admission was offered in that round. 
        Lower CAP round cutoffs may include AQ/HQ/EWS seats with different cutoffs.
      </div>
    </div>
  );
}
