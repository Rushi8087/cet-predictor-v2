"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap, Search, Upload, TrendingUp, BookOpen,
  MapPin, ChevronDown, CheckCircle, X, FileText, ArrowRight,
  Star, Users, BarChart3, Shield,
} from "lucide-react";
import Link from "next/link";
import type { Category, Branch, ExtractedPDFData } from "@/types";
import { DISTRICTS, BRANCHES, CATEGORIES } from "@/lib/predictor";

function ManualForm() {
  const router = useRouter();
  const [percentile, setPercentile] = useState("");
  const [category, setCategory] = useState<Category>("Open");
  const [district, setDistrict] = useState("");
  const [branch, setBranch] = useState<Branch | "">("");
  const [round, setRound] = useState<"Round1" | "Round2" | "Round3">("Round1");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = parseFloat(percentile);
    if (!percentile || isNaN(p) || p < 0 || p > 100) {
      setError("Please enter a valid percentile between 0 and 100.");
      return;
    }
    setError("");
    const params = new URLSearchParams({
      percentile: p.toString(),
      category,
      round,
      ...(district && { district }),
      ...(branch && { branch }),
    });
    router.push(`/predict?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">MHT-CET Percentile *</label>
          <input type="number" step="0.01" min="0" max="100" placeholder="e.g. 97.85" value={percentile} onChange={(e) => setPercentile(e.target.value)} className="input text-lg font-bold" required />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Category *</label>
          <div className="relative">
            <select value={category} onChange={(e) => setCategory(e.target.value as Category)} className="select pr-10 font-semibold">
              {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Preferred District <span className="text-slate-300 dark:text-slate-600 font-normal normal-case">(optional)</span></label>
          <div className="relative">
            <select value={district} onChange={(e) => setDistrict(e.target.value)} className="select pr-10">
              <option value="">All Districts</option>
              {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">Preferred Branch <span className="text-slate-300 dark:text-slate-600 font-normal normal-case">(optional)</span></label>
          <div className="relative">
            <select value={branch} onChange={(e) => setBranch(e.target.value as Branch | "")} className="select pr-10">
              <option value="">All Branches</option>
              {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* CAP Round Selector */}
      <div>
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1.5">CAP Round</label>
        <div className="flex gap-2">
          {(["Round1", "Round2", "Round3"] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRound(r)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors border ${
                round === r
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-gray-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 border-transparent hover:bg-gray-200 dark:hover:bg-slate-600"
              }`}
            >
              {r.replace("Round", "CAP R")}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 px-4 py-2.5 rounded-xl flex items-center gap-2"><X className="w-4 h-4 flex-shrink-0" />{error}</p>}
      <button type="submit" className="btn-primary w-full justify-center py-4 text-base">
        <Search className="w-5 h-5" /> Find My Colleges <ArrowRight className="w-5 h-5 ml-auto" />
      </button>
      <p className="text-center text-xs text-slate-400 dark:text-slate-500">Based on 2022–2024 CAP round closing cutoffs</p>
    </form>
  );
}
function PDFForm() {
  const router = useRouter();
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [extracted, setExtracted] = useState<ExtractedPDFData | null>(null);
  const [error, setError] = useState("");
  const [fallback, setFallback] = useState(false);

  const handleFile = async (f: File) => {
    if (f.type !== "application/pdf") { setError("Please upload a PDF file only."); return; }
    if (f.size > 5 * 1024 * 1024) { setError("File size must be under 5MB."); return; }
    setFile(f); setError(""); setLoading(true);
    try {
      const formData = new FormData();
      formData.append("pdf", f);
      const res = await fetch("http://localhost:5000/api/extract-pdf", { method: "POST", body: formData });
      const data = await res.json();
      if (data.success && data.data?.percentile) { setExtracted(data.data); }
      else { setFallback(true); setError("Couldn't read your PDF. Please enter details manually."); }
    } catch { setFallback(true); setError("Flask backend not running. Please enter details manually."); }
    finally { setLoading(false); }
  };

  if (fallback) return (
    <div className="text-center py-8 space-y-4">
      <div className="w-14 h-14 bg-amber-100 dark:bg-amber-900/30 rounded-2xl flex items-center justify-center mx-auto"><X className="w-7 h-7 text-amber-600" /></div>
      <div><p className="font-bold text-slate-900 dark:text-white">PDF extraction failed</p><p className="text-slate-500 text-sm mt-1">{error}</p></div>
      <button onClick={() => { setFallback(false); setFile(null); setError(""); }} className="btn-secondary py-2.5 px-6 text-sm">Try Again</button>
    </div>
  );

  if (extracted) return (
    <div className="space-y-4">
      <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4"><CheckCircle className="w-5 h-5 text-emerald-600" /><span className="font-bold text-emerald-800 dark:text-emerald-300">Extracted successfully!</span></div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          {extracted.name && <div><p className="text-slate-500 text-xs uppercase tracking-wide mb-0.5">Name</p><p className="font-bold text-slate-900 dark:text-white">{extracted.name}</p></div>}
          {extracted.rollNumber && <div><p className="text-slate-500 text-xs uppercase tracking-wide mb-0.5">Roll No</p><p className="font-bold text-slate-900 dark:text-white">{extracted.rollNumber}</p></div>}
          {extracted.percentile != null && <div><p className="text-slate-500 text-xs uppercase tracking-wide mb-0.5">Percentile</p><p className="font-black text-blue-600 text-2xl">{extracted.percentile}</p></div>}
          {extracted.category && <div><p className="text-slate-500 text-xs uppercase tracking-wide mb-0.5">Category</p><p className="font-bold text-slate-900 dark:text-white">{extracted.category}</p></div>}
        </div>
      </div>
      <div className="flex gap-3">
        <button onClick={() => { setExtracted(null); setFile(null); }} className="btn-secondary flex-1 py-3 text-sm justify-center">Re-upload</button>
        <button onClick={() => router.push(`/predict?percentile=${extracted.percentile}&category=${extracted.category ?? "Open"}${extracted.name ? `&name=${extracted.name}` : ""}`)} className="btn-primary flex-1 py-3 text-sm justify-center">Confirm & Predict <ArrowRight className="w-4 h-4" /></button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
        onClick={() => document.getElementById("pdf-input")?.click()}
        className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${dragging ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-gray-300 dark:border-slate-600 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-900/10"}`}
      >
        <input id="pdf-input" type="file" accept=".pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
        {loading ? (
          <div className="space-y-3"><div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" /><p className="text-slate-600 dark:text-slate-400 font-medium">Extracting your result...</p></div>
        ) : (
          <div className="space-y-3">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto">{file ? <FileText className="w-8 h-8 text-blue-600" /> : <Upload className="w-8 h-8 text-blue-600" />}</div>
            <div><p className="font-bold text-slate-900 dark:text-white text-base">{file ? file.name : "Drop your MHT-CET result PDF"}</p><p className="text-slate-500 text-sm mt-1">or click to browse · Max 5MB · PDF only</p></div>
          </div>
        )}
      </div>
      {error && !fallback && <p className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 px-4 py-3 rounded-xl">{error}</p>}
    </div>
  );
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"manual" | "pdf">("manual");

  return (
    <div className="min-h-screen">

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 min-h-[92vh] flex items-center">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
          <div className="absolute inset-0" style={{ backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 0)`, backgroundSize: "48px 48px" }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 py-20 w-full">
          <div className="grid lg:grid-cols-2 gap-16 xl:gap-24 items-center">

            {/* Left */}
            <div className="text-white">
              <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 text-sm font-semibold px-4 py-2 rounded-full mb-8">
                <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                2024 CAP Round Cutoff Data Available
              </div>

              <h1 className="text-5xl lg:text-6xl xl:text-7xl font-black leading-[1.05] mb-6">
                Find Your{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">Dream College</span>
                <br />with MHT-CET
              </h1>

              <p className="text-lg text-slate-300 leading-relaxed mb-10 max-w-lg">
                Enter your percentile and category — instantly see which Maharashtra engineering colleges you can get into, with <strong className="text-white">Safe ✅ Moderate ⚠️ Ambitious 🎯</strong> predictions.
              </p>

              <div className="flex flex-wrap gap-3 mb-12">
                {[
                  { icon: Shield, text: "Free & Instant" },
                  { icon: TrendingUp, text: "2024 Cutoff Data" },
                  { icon: BookOpen, text: "15+ Top Colleges" },
                  { icon: MapPin, text: "All Maharashtra" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-2 bg-white/10 border border-white/10 text-white text-sm font-medium px-4 py-2 rounded-full">
                    <Icon className="w-4 h-4 text-blue-400" />{text}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-6 pt-8 border-t border-white/10">
                {[{ value: "15+", label: "Colleges" }, { value: "119+", label: "Cutoff Records" }, { value: "3 Yrs", label: "2022–2024" }, { value: "Free", label: "Forever" }].map((s) => (
                  <div key={s.label}>
                    <p className="text-3xl font-black text-white">{s.value}</p>
                    <p className="text-slate-400 text-sm mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Card */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl shadow-black/40 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center"><GraduationCap className="w-5 h-5 text-white" /></div>
                  <div><h2 className="font-black text-white text-lg">College Predictor</h2><p className="text-blue-200 text-sm">Get instant personalized results</p></div>
                </div>
              </div>
              <div className="flex border-b border-gray-100 dark:border-slate-700">
                {[{ id: "manual", label: "Enter Manually", icon: Search }, { id: "pdf", label: "Upload PDF", icon: Upload }].map(({ id, label, icon: Icon }) => (
                  <button key={id} onClick={() => setActiveTab(id as "manual" | "pdf")} className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === id ? "border-blue-600 text-blue-600 bg-blue-50/50 dark:bg-blue-900/10" : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700"}`}>
                    <Icon className="w-4 h-4" />{label}
                  </button>
                ))}
              </div>
              <div className="p-6">{activeTab === "manual" ? <ManualForm /> : <PDFForm />}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-24 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-blue-600 font-bold text-sm uppercase tracking-widest mb-3">Simple Process</p>
            <h2 className="text-4xl font-black text-slate-900 dark:text-white">How CET Predictor Works</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-4 max-w-xl mx-auto text-lg">Get personalized college recommendations in under 30 seconds</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { step: 1, icon: Search, title: "Enter Your Percentile", desc: "Input your MHT-CET PCM percentile and reservation category. Optionally filter by preferred district or branch." },
              { step: 2, icon: BarChart3, title: "We Analyse Cutoffs", desc: "We compare your score against 3 years of official CAP round closing percentiles across all colleges and branches." },
              { step: 3, icon: GraduationCap, title: "Get Your List", desc: "See Safe, Moderate & Ambitious picks sorted by probability. Explore placements, fees, NAAC grades. Compare and shortlist." },
            ].map(({ step, icon: Icon, title, desc }) => (
              <div key={step} className="relative text-center group">
                <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:bg-blue-600 transition-all duration-300 shadow-lg">
                  <Icon className="w-9 h-9 text-blue-600 group-hover:text-white transition-colors" />
                </div>
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30">
                  <span className="text-white text-sm font-black">{step}</span>
                </div>
                <h3 className="font-black text-slate-900 dark:text-white text-xl mb-3">{title}</h3>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-24 bg-gray-50 dark:bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-blue-600 font-bold text-sm uppercase tracking-widest mb-3">Everything You Need</p>
            <h2 className="text-4xl font-black text-slate-900 dark:text-white">Built for MHT-CET Aspirants</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: TrendingUp, title: "Smart Predictions", desc: "Safe ✅ Moderate ⚠️ Ambitious 🎯 — know exactly which CAP round you're likely to get admission in." },
              { icon: BarChart3, title: "Placement Stats", desc: "Year-wise average package, highest package, placement %, and top recruiters with beautiful charts." },
              { icon: BookOpen, title: "3-Year Cutoffs", desc: "CAP Round 1, 2, 3 cutoffs for 2022, 2023, 2024 — filterable by college, branch, and category." },
              { icon: Users, title: "College Compare", desc: "Select 2–3 colleges for side-by-side comparison of fees, placements, NAAC grade, and cutoffs." },
              { icon: Upload, title: "PDF Auto-Fill", desc: "Upload your official MHT-CET result PDF and auto-extract your percentile, category, and roll number." },
              { icon: MapPin, title: "District Filter", desc: "Filter predictions by your preferred district — Pune, Mumbai, Nagpur, Nashik, and more." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-6 hover:shadow-lg transition-shadow duration-200 group">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
                  <Icon className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-black text-slate-900 dark:text-white text-lg mb-2">{title}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Quick Nav ── */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { href: "/colleges", icon: BookOpen, title: "Browse All Colleges", desc: "15 Maharashtra engineering colleges with full details", cta: "View Colleges" },
              { href: "/cutoffs", icon: BarChart3, title: "2024 Cutoff Data", desc: "Filter cutoffs by college, branch, category, and CAP round", cta: "View Cutoffs" },
              { href: "/compare", icon: Users, title: "Compare Colleges", desc: "Side-by-side comparison of fees, placements, and more", cta: "Compare Now" },
            ].map(({ href, icon: Icon, title, desc, cta }) => (
              <Link key={href} href={href} className="card p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-200 group block">
                <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
                  <Icon className="w-7 h-7 text-blue-600 group-hover:text-white transition-colors" />
                </div>
                <h3 className="font-black text-slate-900 dark:text-white text-lg mb-2">{title}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">{desc}</p>
                <span className="text-blue-600 font-bold text-sm flex items-center gap-1 group-hover:gap-2 transition-all">{cta} <ArrowRight className="w-4 h-4" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-700 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)`, backgroundSize: "40px 40px" }} />
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <div className="w-16 h-16 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-6"><Star className="w-8 h-8 text-white" /></div>
          <h2 className="text-4xl lg:text-5xl font-black text-white mb-4">Ready to Find Your College?</h2>
          <p className="text-blue-100 text-lg mb-10 max-w-xl mx-auto">Join thousands of MHT-CET aspirants who used CET Predictor to plan their admissions.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/predict" className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 font-black px-8 py-4 rounded-2xl hover:bg-blue-50 transition-colors shadow-xl text-base">
              <Search className="w-5 h-5" /> Start Predicting — It&apos;s Free
            </Link>
            <Link href="/cutoffs" className="inline-flex items-center justify-center gap-2 border-2 border-white/40 text-white font-bold px-8 py-4 rounded-2xl hover:bg-white/10 transition-colors text-base">
              <BarChart3 className="w-5 h-5" /> View 2024 Cutoffs
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
