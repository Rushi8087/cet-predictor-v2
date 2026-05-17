"use client";
import { useState } from "react";
import { BookOpen, Plus, Edit, Database, Copy, Check, ChevronDown, ChevronRight } from "lucide-react";

function CodeBlock({ code, lang = "json" }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative group">
      <pre className="bg-slate-900 text-slate-100 rounded-2xl p-5 text-sm overflow-x-auto leading-relaxed font-mono border border-slate-700">
        <code>{code}</code>
      </pre>
      <button
        onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
        className="absolute top-3 right-3 p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors opacity-0 group-hover:opacity-100"
      >
        {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
      </button>
    </div>
  );
}

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="card overflow-hidden mb-6">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors">
        <h2 className="font-black text-slate-900 dark:text-white text-xl">{title}</h2>
        {open ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
      </button>
      {open && <div className="px-6 pb-6 space-y-4 border-t border-gray-100 dark:border-slate-700 pt-5">{children}</div>}
    </div>
  );
}

const newCollegeTemplate = `{
  "id": "your-college-id",
  "slug": "your-college-url-slug",
  "name": "Full College Name Here",
  "shortName": "ABBR",
  "location": "City Name",
  "district": "District Name",
  "university": "Affiliated University Name",
  "type": "Government",
  "naacGrade": "A",
  "established": 1990,
  "website": "https://www.college-website.ac.in",
  "description": "Brief description of the college (2-3 sentences).",
  "facilities": ["Library", "Labs", "Hostel", "Canteen", "Placement Cell"],
  "branches": [
    { "name": "Computer Engineering", "seats": 60, "fees": 50000, "duration": 4 },
    { "name": "Information Technology", "seats": 60, "fees": 50000, "duration": 4 }
  ],
  "placements": [
    {
      "year": 2024,
      "placementPercentage": 85,
      "averagePackage": 8.5,
      "highestPackage": 28,
      "totalStudents": 120,
      "placedStudents": 102,
      "topRecruiters": [
        { "name": "TCS" },
        { "name": "Infosys" },
        { "name": "Wipro" },
        { "name": "Capgemini" }
      ]
    },
    {
      "year": 2023,
      "placementPercentage": 83,
      "averagePackage": 7.8,
      "highestPackage": 24,
      "totalStudents": 115,
      "placedStudents": 95,
      "topRecruiters": [
        { "name": "TCS" }, { "name": "Cognizant" }
      ]
    },
    {
      "year": 2022,
      "placementPercentage": 80,
      "averagePackage": 6.5,
      "highestPackage": 20,
      "totalStudents": 110,
      "placedStudents": 88,
      "topRecruiters": [
        { "name": "HCL" }, { "name": "Accenture" }
      ]
    }
  ],
  "ranking": [
    { "body": "NIRF", "rank": 150, "year": 2024 }
  ]
}`;

const newCutoffTemplate = `{ "collegeId": "your-college-id", "collegeName": "Short Name", "branch": "Computer Engineering", "category": "Open", "year": 2024, "round": "Round1", "cutoffPercentile": 96.50 },
{ "collegeId": "your-college-id", "collegeName": "Short Name", "branch": "Computer Engineering", "category": "Open", "year": 2024, "round": "Round2", "cutoffPercentile": 96.20 },
{ "collegeId": "your-college-id", "collegeName": "Short Name", "branch": "Computer Engineering", "category": "Open", "year": 2024, "round": "Round3", "cutoffPercentile": 95.90 },
{ "collegeId": "your-college-id", "collegeName": "Short Name", "branch": "Computer Engineering", "category": "OBC", "year": 2024, "round": "Round1", "cutoffPercentile": 94.80 },
{ "collegeId": "your-college-id", "collegeName": "Short Name", "branch": "Computer Engineering", "category": "SC",  "year": 2024, "round": "Round1", "cutoffPercentile": 90.00 },
{ "collegeId": "your-college-id", "collegeName": "Short Name", "branch": "Computer Engineering", "category": "ST",  "year": 2024, "round": "Round1", "cutoffPercentile": 85.00 },

{ "collegeId": "your-college-id", "collegeName": "Short Name", "branch": "Computer Engineering", "category": "Open", "year": 2023, "round": "Round1", "cutoffPercentile": 96.30 },
{ "collegeId": "your-college-id", "collegeName": "Short Name", "branch": "Computer Engineering", "category": "Open", "year": 2022, "round": "Round1", "cutoffPercentile": 96.00 }`;

const validBranches = `"Computer Engineering"
"Information Technology"
"Electronics & Telecommunication"
"Mechanical Engineering"
"Civil Engineering"
"Electrical Engineering"
"AIDS"
"AIML"
"Data Science"`;

const validCategories = `"Open" "OBC" "SC" "ST" "VJ" "NT1" "NT2" "NT3" "EWS" "TFWS"`;

export default function AdminPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center">
            <Database className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">Data Management Guide</h1>
            <p className="text-slate-500 dark:text-slate-400">How to add colleges, update cutoffs, and manage data</p>
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl p-5">
          <p className="text-blue-800 dark:text-blue-300 font-semibold mb-1">📁 Two files control all data:</p>
          <div className="font-mono text-sm space-y-1">
            <p className="text-blue-700 dark:text-blue-400">📄 frontend/data/<strong>colleges.json</strong> — college info, placements, branches, fees</p>
            <p className="text-blue-700 dark:text-blue-400">📄 frontend/data/<strong>cutoffs.json</strong> — all cutoff percentiles by year/round/category</p>
          </div>
          <p className="text-blue-700 dark:text-blue-400 text-sm mt-3">After editing either file, just <strong>save it</strong> — Next.js auto-reloads. No restart needed.</p>
        </div>
      </div>

      {/* ── Add New College ── */}
      <Section title="➕ How to Add a New College">
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
            <span className="text-2xl">⚠️</span>
            <div className="text-sm text-amber-800 dark:text-amber-300">
              <strong>Important:</strong> The <code className="bg-amber-200/50 dark:bg-amber-800/50 px-1 rounded">id</code> and <code className="bg-amber-200/50 dark:bg-amber-800/50 px-1 rounded">slug</code> must be unique across all colleges. The <code className="bg-amber-200/50 dark:bg-amber-800/50 px-1 rounded">id</code> is used in cutoffs.json to link cutoffs to colleges.
            </div>
          </div>

          <p className="font-semibold text-slate-700 dark:text-slate-300">Step 1: Open <code className="bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded text-sm">frontend/data/colleges.json</code></p>
          <p className="text-slate-600 dark:text-slate-400 text-sm">The file is a JSON array <code className="bg-gray-100 dark:bg-slate-700 px-1 rounded">[ ... ]</code>. Add your new college object before the last <code className="bg-gray-100 dark:bg-slate-700 px-1 rounded">]</code>. Make sure to add a comma after the previous entry.</p>

          <p className="font-semibold text-slate-700 dark:text-slate-300">Step 2: Copy this template and fill in your college's details:</p>
          <CodeBlock code={newCollegeTemplate} />

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4">
              <p className="font-bold text-slate-900 dark:text-white mb-2">College type values:</p>
              <ul className="space-y-1 text-slate-600 dark:text-slate-400 font-mono text-xs">
                <li>"Government"</li><li>"Aided"</li><li>"Unaided"</li>
              </ul>
            </div>
            <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4">
              <p className="font-bold text-slate-900 dark:text-white mb-2">NAAC grade values:</p>
              <ul className="space-y-1 text-slate-600 dark:text-slate-400 font-mono text-xs">
                <li>"A++" | "A+" | "A" | "B++" | "B+" | "B" | "C" | "NA"</li>
              </ul>
            </div>
          </div>

          <p className="font-semibold text-slate-700 dark:text-slate-300">Valid branch names (use exactly as shown):</p>
          <CodeBlock code={validBranches} lang="text" />
        </div>
      </Section>

      {/* ── Add Cutoffs ── */}
      <Section title="📊 How to Add Cutoffs for a New College">
        <div className="space-y-4">
          <p className="text-slate-600 dark:text-slate-400 text-sm">Open <code className="bg-gray-100 dark:bg-slate-700 px-2 py-0.5 rounded">frontend/data/cutoffs.json</code> and add rows inside the <code className="bg-gray-100 dark:bg-slate-700 px-1 rounded">[ ]</code> array. Each row = one cutoff record.</p>

          <p className="font-semibold text-slate-700 dark:text-slate-300">Template — paste and repeat for each branch + category + year + round:</p>
          <CodeBlock code={newCutoffTemplate} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4">
              <p className="font-bold text-slate-900 dark:text-white mb-2">Valid category values:</p>
              <p className="text-slate-600 dark:text-slate-400 font-mono text-xs leading-relaxed">{validCategories}</p>
            </div>
            <div className="bg-gray-50 dark:bg-slate-800 rounded-xl p-4">
              <p className="font-bold text-slate-900 dark:text-white mb-2">Valid round values:</p>
              <ul className="space-y-1 text-slate-600 dark:text-slate-400 font-mono text-xs">
                <li>"Round1" (CAP Round 1)</li>
                <li>"Round2" (CAP Round 2)</li>
                <li>"Round3" (CAP Round 3)</li>
              </ul>
            </div>
          </div>

          <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 text-sm text-emerald-800 dark:text-emerald-300">
            <strong>💡 Tip:</strong> Add at least Round1 for 2024, 2023, 2022 for each branch + Open category. Add OBC, SC, ST for accuracy. The predictor falls back to "Open" category cutoffs if specific category not found.
          </div>
        </div>
      </Section>

      {/* ── Update Existing Data ── */}
      <Section title="✏️ Update Existing College or Cutoff Data">
        <div className="space-y-4">
          <p className="text-slate-600 dark:text-slate-400 text-sm">All data is plain JSON — just open the file in VS Code and edit values directly.</p>

          <div className="space-y-3">
            {[
              { task: "Update placement stats", file: "colleges.json", how: "Find the college by id, then edit the placements array. Add a new 2025 object at the top." },
              { task: "Fix a wrong cutoff", file: "cutoffs.json", how: "Search (Ctrl+F) for the college name or id, find the right year/round/category row, change the cutoffPercentile number." },
              { task: "Update annual fees", file: "colleges.json", how: 'Find the college, go to the branches array, update the "fees" value (in INR per year).' },
              { task: "Add a new branch", file: "colleges.json", how: 'Find the college, add a new object to the branches array: { "name": "AIML", "seats": 60, "fees": 120000, "duration": 4 }. Then add cutoffs in cutoffs.json.' },
              { task: "Update NAAC grade", file: "colleges.json", how: 'Find the college, change the "naacGrade" field value.' },
              { task: "Add top recruiters", file: "colleges.json", how: 'Find the placement year object, add to the "topRecruiters" array: { "name": "Company Name" }.' },
            ].map(({ task, file, how }) => (
              <div key={task} className="flex gap-4 p-4 bg-gray-50 dark:bg-slate-800 rounded-xl">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-bold text-slate-900 dark:text-white">{task}</p>
                  <p className="text-blue-600 dark:text-blue-400 font-mono text-xs mb-1">📄 {file}</p>
                  <p className="text-slate-600 dark:text-slate-400">{how}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ── Checklist ── */}
      <Section title="✅ After Adding Data — Checklist" defaultOpen={false}>
        <div className="space-y-2">
          {[
            "Open http://localhost:3000/colleges — verify new college appears in the list",
            'Click on the college — check the detail page loads with correct info',
            "Go to http://localhost:3000/cutoffs — filter by the new college, verify cutoffs appear",
            "Go to http://localhost:3000/predict — enter a percentile that should match, verify college appears in results",
            "Use a JSON validator (jsonlint.com) if you see any errors — usually a missing comma",
            "Check browser console (F12) for any TypeScript errors",
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
              <div className="w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-blue-600 text-xs font-black">{i + 1}</span>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{item}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Common Errors ── */}
      <Section title="🔧 Common JSON Errors & Fixes" defaultOpen={false}>
        <div className="space-y-3">
          {[
            { error: "Unexpected token / SyntaxError", fix: 'Missing comma between two objects. Check before your new entry — add a "," after the previous closing "}" brace.' },
            { error: "College doesn't show in predictor results", fix: "Make sure the branch name in colleges.json EXACTLY matches the branch name in cutoffs.json — they're case sensitive." },
            { error: "College shows but no cutoff data", fix: 'The collegeId in cutoffs.json must exactly match the "id" field in colleges.json.' },
            { error: "TypeScript red squiggles in VS Code", fix: 'Usually a wrong value type — e.g. fees as a string "50000" instead of a number 50000, or naacGrade not matching the allowed values.' },
            { error: "JSON file appears blank after editing", fix: "You may have accidentally deleted content. Press Ctrl+Z to undo, or close without saving and try again." },
          ].map(({ error, fix }) => (
            <div key={error} className="p-4 bg-gray-50 dark:bg-slate-800 rounded-xl text-sm">
              <p className="font-bold text-red-600 dark:text-red-400 mb-1">❌ {error}</p>
              <p className="text-slate-600 dark:text-slate-400">✅ {fix}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Quick links */}
      <div className="grid grid-cols-3 gap-4 mt-8">
        {[
          { href: "/colleges", label: "View Colleges", icon: BookOpen },
          { href: "/cutoffs", label: "View Cutoffs", icon: Database },
          { href: "/predict", label: "Test Predictor", icon: Plus },
        ].map(({ href, label, icon: Icon }) => (
          <a key={href} href={href} className="card p-4 text-center hover:shadow-md transition-shadow group">
            <Icon className="w-6 h-6 text-blue-600 mx-auto mb-2 group-hover:scale-110 transition-transform" />
            <p className="font-bold text-slate-900 dark:text-white text-sm">{label}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
