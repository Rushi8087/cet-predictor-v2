"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, GraduationCap, Moon, Sun, BarChart3, BookOpen, Users, Home, TrendingUp } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/predict", label: "Predictor", icon: TrendingUp },
  { href: "/colleges", label: "Colleges", icon: BookOpen },
  { href: "/cutoffs", label: "Cutoffs", icon: BarChart3 },
  { href: "/compare", label: "Compare", icon: Users },
];

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Detect if we're on dark hero pages
  const isDarkHero = pathname === "/";

  useEffect(() => {
    try {
      const stored = localStorage.getItem("theme");
      if (stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
        setDark(true);
        document.documentElement.classList.add("dark");
      }
    } catch {}
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleDark = () => {
    const newDark = !dark;
    setDark(newDark);
    document.documentElement.classList.toggle("dark", newDark);
    try { localStorage.setItem("theme", newDark ? "dark" : "light"); } catch {}
  };

  // On dark hero pages, navbar starts transparent and becomes solid on scroll
  const navBg = isDarkHero
    ? scrolled
      ? "bg-slate-900/95 backdrop-blur-md border-b border-white/10 shadow-lg"
      : "bg-transparent"
    : "bg-white dark:bg-slate-900 border-b border-gray-100 dark:border-slate-800 shadow-sm";

  const linkColor = isDarkHero && !scrolled
    ? "text-white/80 hover:text-white hover:bg-white/10"
    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800";

  const activeLinkColor = isDarkHero && !scrolled
    ? "bg-white/15 text-white"
    : "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400";

  const logoColor = isDarkHero && !scrolled ? "text-white" : "text-slate-900 dark:text-white";
  const iconBtnColor = isDarkHero && !scrolled ? "text-white/70 hover:text-white hover:bg-white/10" : "text-slate-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800";

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBg}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className={`font-black text-xl transition-colors ${logoColor}`}>
              CET<span className="text-blue-400">Predictor</span>
            </span>
          </Link>

          {/* Desktop Nav — centered */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
                  pathname === link.href ? activeLinkColor : linkColor
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleDark}
              className={`p-2 rounded-xl transition-colors ${iconBtnColor}`}
              aria-label="Toggle dark mode"
            >
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <Link
              href="/predict"
              className="hidden md:flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2 rounded-xl text-sm transition-colors shadow-lg shadow-blue-600/30"
            >
              <TrendingUp className="w-4 h-4" />
              Predict Now
            </Link>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className={`md:hidden p-2 rounded-xl transition-colors ${iconBtnColor}`}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 py-3 pb-5 space-y-1 animate-fade-in">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    pathname === link.href
                      ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600"
                      : "text-slate-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-2 px-1">
              <Link href="/predict" onClick={() => setMenuOpen(false)} className="btn-primary w-full justify-center py-3 text-sm">
                <TrendingUp className="w-4 h-4" /> Predict Now
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
