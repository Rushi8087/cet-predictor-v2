import Link from "next/link";
import { GraduationCap, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-slate-900 dark:text-white">
                CET<span className="text-blue-600">Predictor</span>
              </span>
            </Link>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-sm">
              Free MHT-CET college predictor for Maharashtra engineering aspirants. 
              Get instant college recommendations based on your percentile and category.
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-4">
              ⚠️ Predictions are based on previous year cutoffs. Actual admissions may vary.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4 text-sm uppercase tracking-wide">
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              {[
                { href: "/predict", label: "College Predictor" },
                { href: "/colleges", label: "All Colleges" },
                { href: "/cutoffs", label: "Cutoff Data" },
                { href: "/compare", label: "Compare Colleges" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4 text-sm uppercase tracking-wide">
              Resources
            </h3>
            <ul className="space-y-2.5">
              {[
                { href: "https://cetcell.mahacet.org", label: "CET Cell Official", external: true },
                { href: "https://fe2024.mahacet.org", label: "CAP Rounds Portal", external: true },
                { href: "/cutoffs", label: "2024 Cutoffs" },
                { href: "/colleges", label: "College Rankings" },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "noopener noreferrer" : undefined}
                    className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm transition-colors"
                  >
                    {link.label} {link.external && "↗"}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-100 dark:border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-slate-400 dark:text-slate-500 text-sm flex items-center gap-1.5">
            Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> for MHT-CET aspirants · 2024
          </p>
          <p className="text-slate-400 dark:text-slate-500 text-xs">
            Data sourced from official CAP counselling records
          </p>
        </div>
      </div>
    </footer>
  );
}
