"""
CAP Round Cutoff PDF Parser
Converts official Maharashtra CAP Round cutoff PDF to colleges.json and cutoffs.json
Usage: python parse_cap_pdf.py <path_to_pdf> [round_number] [year]
Example: python parse_cap_pdf.py cap_round1_2024.pdf 1 2024
"""

import re
import json
import sys
import os
import pdfplumber
from io import BytesIO

# ── Category column mapping ────────────────────────────────────────────────────
# Maps PDF column headers to our internal category names
CATEGORY_MAP = {
    "GOPENS":   "Open",
    "GSCS":     "SC",
    "GSTS":     "ST",
    "GVJS":     "VJ",
    "GNT1S":    "NT1",
    "GNT2S":    "NT2",
    "GNT3S":    "NT3",
    "GOBCS":    "OBC",
    "GSEBCS":   "EWS",
    "LOPENS":   "Open",   # Ladies Open - mapped to Open
    "TFWS":     "TFWS",
    "PWDOPENS": "Open",   # Disabled - skip or map to Open
}

# Only extract these categories (skip ladies/pwd duplicates)
WANTED_CATEGORIES = {"GOPENS", "GSCS", "GSTS", "GVJS", "GNT1S", "GNT2S", "GNT3S", "GOBCS", "GSEBCS", "TFWS"}

# ── Branch name normalization ──────────────────────────────────────────────────
BRANCH_MAP = {
    "civil engineering": "Civil Engineering",
    "computer science and engineering": "Computer Engineering",
    "computer engineering": "Computer Engineering",
    "information technology": "Information Technology",
    "electrical engineering": "Electrical Engineering",
    "electronics and telecommunication engineering": "Electronics & Telecommunication",
    "electronics & telecommunication engineering": "Electronics & Telecommunication",
    "electronics engineering": "Electronics Engineering",
    "mechanical engineering": "Mechanical Engineering",
    "production engineering": "Production Engineering",
    "instrumentation engineering": "Instrumentation Engineering",
    "chemical engineering": "Chemical Engineering",
    "artificial intelligence and data science": "AIDS",
    "artificial intelligence & data science": "AIDS",
    "artificial intelligence and machine learning": "AIML",
    "artificial intelligence & machine learning": "AIML",
    "data engineering": "Data Engineering",
    "robotics and automation": "Robotics & Automation",
    "cyber security": "Cyber Security",
    "computer science and design": "CS & Design",
    "internet of things": "IoT",
}

def normalize_branch(raw: str) -> str:
    cleaned = raw.strip().lower()
    # Remove leading code like "0100219110 - "
    cleaned = re.sub(r'^\d+\s*[-–]\s*', '', cleaned)
    return BRANCH_MAP.get(cleaned, raw.strip().title())

def make_college_id(code: str, name: str) -> str:
    """Create a slug-style ID from college code and name."""
    # Use college code as base
    name_part = re.sub(r'[^a-z0-9]+', '-', name.lower())
    name_part = name_part.strip('-')[:30]
    return f"{code}-{name_part}"

def make_slug(college_id: str) -> str:
    return college_id.lower()

def extract_percentile_from_cell(cell: str):
    """Extract percentile from cell like '7872\n(97.3911937)' → 97.3911937"""
    if not cell:
        return None
    # Find number in parentheses
    match = re.search(r'\((\d{1,3}\.\d+)\)', str(cell))
    if match:
        val = float(match.group(1))
        if 0 <= val <= 100:
            return round(val, 7)
    return None

def parse_cap_pdf(pdf_path: str, round_number: int = 1, year: int = 2024):
    colleges = {}   # code -> college dict
    cutoffs = []

    round_label = f"Round{round_number}"

    print(f"Opening PDF: {pdf_path}")
    
    with pdfplumber.open(pdf_path) as pdf:
        print(f"Total pages: {len(pdf.pages)}")
        
        current_college_code = None
        current_college_name = None
        
        for page_num, page in enumerate(pdf.pages):
            text = page.extract_text() or ""
            lines = text.split('\n')
            
            for line in lines:
                line = line.strip()
                if not line:
                    continue
                
                # Detect college header: "01002 - Government College of Engineering, Amravati"
                college_match = re.match(r'^(\d{5})\s*[-–]\s*(.+)$', line)
                if college_match and len(college_match.group(1)) == 5:
                    current_college_code = college_match.group(1)
                    current_college_name = college_match.group(2).strip()
                    college_id = make_college_id(current_college_code, current_college_name)
                    
                    if college_id not in colleges:
                        # Guess district from name
                        district = guess_district(current_college_name)
                        colleges[college_id] = {
                            "id": college_id,
                            "slug": make_slug(college_id),
                            "name": current_college_name,
                            "shortName": make_short_name(current_college_name),
                            "location": district,
                            "district": district,
                            "university": "",
                            "type": guess_type(current_college_name),
                            "naacGrade": "",
                            "established": None,
                            "website": "",
                            "description": "",
                            "facilities": [],
                            "branches": [],
                            "placements": [],
                            "ranking": []
                        }
                    continue
            
            # Extract tables from page
            tables = page.extract_tables()
            
            # Re-scan for branch headers in raw text
            branch_sections = extract_branch_sections(text)
            
            for branch_raw, table_data in zip_branch_tables(text, tables):
                if not current_college_code:
                    continue
                    
                college_id = make_college_id(current_college_code, current_college_name)
                branch_name = normalize_branch(branch_raw)
                
                # Add branch to college if not already there
                college = colleges.get(college_id)
                if college:
                    existing_branches = [b["name"] for b in college["branches"]]
                    if branch_name not in existing_branches:
                        college["branches"].append({
                            "name": branch_name,
                            "seats": 60,
                            "fees": 0,
                            "duration": 4
                        })
                
                # Parse cutoff rows from table
                if not table_data or len(table_data) < 2:
                    continue
                
                # First row is headers
                headers = [str(h).strip().upper() if h else "" for h in table_data[0]]
                
                for row in table_data[1:]:
                    if not row:
                        continue
                    
                    # First cell is usually stage/round number
                    for col_idx, header in enumerate(headers):
                        if header not in WANTED_CATEGORIES:
                            continue
                        if col_idx >= len(row):
                            continue
                        
                        cell_val = row[col_idx]
                        percentile = extract_percentile_from_cell(cell_val)
                        
                        if percentile is None:
                            continue
                        
                        category = CATEGORY_MAP.get(header, header)
                        
                        cutoffs.append({
                            "collegeId": college_id,
                            "collegeName": current_college_name,
                            "branch": branch_name,
                            "category": category,
                            "year": year,
                            "round": round_label,
                            "cutoffPercentile": percentile
                        })
        
    colleges_list = list(colleges.values())
    print(f"\n✅ Parsed {len(colleges_list)} colleges")
    print(f"✅ Parsed {len(cutoffs)} cutoff entries")
    
    return colleges_list, cutoffs


def zip_branch_tables(page_text: str, tables: list):
    """
    Match branch names found in text with tables on same page.
    Returns list of (branch_name, table_data) pairs.
    """
    # Find branch code+name patterns
    branch_pattern = re.compile(r'(\d{10})\s*[-–]\s*([^\n]+)', re.MULTILINE)
    branches = branch_pattern.findall(page_text)
    
    results = []
    for i, table in enumerate(tables):
        if i < len(branches):
            results.append((branches[i][1], table))
        else:
            results.append(("Unknown", table))
    
    return results


def extract_branch_sections(text: str):
    pattern = re.compile(r'\d{10}\s*[-–]\s*([^\n]+)', re.MULTILINE)
    return pattern.findall(text)


def guess_district(name: str) -> str:
    name_lower = name.lower()
    districts = {
        "pune": "Pune", "mumbai": "Mumbai", "nagpur": "Nagpur",
        "nashik": "Nashik", "aurangabad": "Aurangabad", "amravati": "Amravati",
        "kolhapur": "Kolhapur", "solapur": "Solapur", "thane": "Thane",
        "nanded": "Nanded", "latur": "Latur", "osmanabad": "Osmanabad",
        "jalgaon": "Jalgaon", "akola": "Akola", "satara": "Satara",
        "sangli": "Sangli", "ratnagiri": "Ratnagiri", "sindhudurg": "Sindhudurg",
        "wardha": "Wardha", "yavatmal": "Yavatmal", "buldhana": "Buldhana",
        "washim": "Washim", "hingoli": "Hingoli", "parbhani": "Parbhani",
        "beed": "Beed", "nandurbar": "Nandurbar", "dhule": "Dhule",
        "ahmednagar": "Ahmednagar", "raigad": "Raigad",
    }
    for keyword, district in districts.items():
        if keyword in name_lower:
            return district
    return "Maharashtra"


def guess_type(name: str) -> str:
    name_lower = name.lower()
    if "government" in name_lower:
        return "Government"
    if "aided" in name_lower:
        return "Aided"
    return "Unaided"


def make_short_name(name: str) -> str:
    """Generate abbreviation from college name."""
    stop_words = {"of", "and", "the", "for", "in", "at", "college", "&"}
    words = name.split()
    abbr = "".join(w[0].upper() for w in words if w.lower() not in stop_words and w[0].isalpha())
    return abbr[:6] if len(abbr) > 6 else abbr


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python parse_cap_pdf.py <pdf_path> [round] [year]")
        print("Example: python parse_cap_pdf.py cap_round1_2024.pdf 1 2024")
        sys.exit(1)
    
    pdf_path = sys.argv[1]
    round_num = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    year = int(sys.argv[3]) if len(sys.argv) > 3 else 2024
    
    if not os.path.exists(pdf_path):
        print(f"Error: File not found: {pdf_path}")
        sys.exit(1)
    
    colleges, cutoffs = parse_cap_pdf(pdf_path, round_num, year)
    
    out_dir = os.path.dirname(pdf_path) or "."
    
    colleges_out = os.path.join(out_dir, f"colleges_cap_{year}_r{round_num}.json")
    cutoffs_out = os.path.join(out_dir, f"cutoffs_cap_{year}_r{round_num}.json")
    
    with open(colleges_out, "w", encoding="utf-8") as f:
        json.dump(colleges, f, indent=2, ensure_ascii=False)
    
    with open(cutoffs_out, "w", encoding="utf-8") as f:
        json.dump(cutoffs, f, indent=2, ensure_ascii=False)
    
    print(f"\n📁 Saved colleges → {colleges_out}")
    print(f"📁 Saved cutoffs  → {cutoffs_out}")
    print("\nNext steps:")
    print("1. Review the generated files")
    print("2. Merge with your existing colleges.json and cutoffs.json")
    print("3. Add placement data manually for top colleges")