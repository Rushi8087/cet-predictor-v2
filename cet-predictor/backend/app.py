import os
import re
import json
import sqlite3
from io import BytesIO
from datetime import datetime
from functools import wraps
from typing import Optional

from flask import Flask, request, jsonify, g
from flask_cors import CORS
import pdfplumber
import pytesseract
from pdf2image import convert_from_bytes

# Set Tesseract path (Windows)
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
# ─── App Setup ────────────────────────────────────────────────────────────────

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": ["http://localhost:3000", "https://cetpredictor.in"]}})

app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # 5MB
app.config["DATABASE"] = os.path.join(os.path.dirname(__file__), "cet.db")
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-change-in-prod")


@app.route("/api/debug-pdf", methods=["POST"])
def debug_pdf():
    if "pdf" not in request.files:
        return jsonify({"error": "No PDF"}), 400
    
    pdf_bytes = request.files["pdf"].read()
    full_text = ""
    ocr_error = None

    # Test pdfplumber
    with pdfplumber.open(BytesIO(pdf_bytes)) as pdf:
        for page in pdf.pages:
            full_text += page.extract_text() or ""

    plumber_text = full_text.strip()

    # Test OCR
    try:
        from pdf2image import convert_from_bytes
        import pytesseract
        images = convert_from_bytes(pdf_bytes, dpi=300)
        ocr_text = ""
        for image in images:
            ocr_text += pytesseract.image_to_string(image)
    except Exception as e:
        ocr_error = str(e)
        ocr_text = ""

    return jsonify({
        "plumber_text": plumber_text[:500] if plumber_text else "EMPTY",
        "ocr_text": ocr_text[:500] if ocr_text else "EMPTY",
        "ocr_error": ocr_error,
        "image_count": len(images) if not ocr_error else 0
    })
# ─── Database ─────────────────────────────────────────────────────────────────

def get_db():
    """Get database connection (one per request)."""
    if "db" not in g:
        g.db = sqlite3.connect(
            app.config["DATABASE"],
            detect_types=sqlite3.PARSE_DECLTYPES,
        )
        g.db.row_factory = sqlite3.Row
    return g.db


@app.teardown_appcontext
def close_db(error):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    """Initialize database tables."""
    db = get_db()
    db.executescript("""
        CREATE TABLE IF NOT EXISTS extractions (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at  TEXT    NOT NULL,
            success     INTEGER NOT NULL,
            name        TEXT,
            roll_number TEXT,
            percentile  REAL,
            category    TEXT,
            score       REAL,
            app_number  TEXT,
            error_msg   TEXT
        );

        CREATE TABLE IF NOT EXISTS predictions (
            id          INTEGER PRIMARY KEY AUTOINCREMENT,
            created_at  TEXT    NOT NULL,
            percentile  REAL    NOT NULL,
            category    TEXT    NOT NULL,
            district    TEXT,
            branch      TEXT,
            result_count INTEGER
        );
    """)
    db.commit()


# ─── PDF Extraction ────────────────────────────────────────────────────────────

CATEGORY_PATTERNS = [
    (r'\b(OPEN|GENERAL)\b', 'Open'),
    (r'\bOBC\b', 'OBC'),
    (r'\bSC\b', 'SC'),
    (r'\bST\b', 'ST'),
    (r'\bVJ\b', 'VJ'),
    (r'\bNT[-\s]?1\b', 'NT1'),
    (r'\bNT[-\s]?2\b', 'NT2'),
    (r'\bNT[-\s]?3\b', 'NT3'),
    (r'\bEWS\b', 'EWS'),
    (r'\bTFWS\b', 'TFWS'),
]

VALID_CATEGORIES = {'Open', 'OBC', 'SC', 'ST', 'VJ', 'NT1', 'NT2', 'NT3', 'EWS', 'TFWS'}


def extract_percentile(text: str) -> Optional[float]:
    """Extract MHT-CET percentile from PDF text."""
    patterns = [
        r'percentile\s*[:\-]?\s*(\d{1,3}(?:\.\d{1,8})?)',
        r'(?:total\s+)?percentile\s+score\s*[:\-]?\s*(\d{1,3}(?:\.\d{1,8})?)',
        r'(\d{2,3}\.\d{2,8})\s*percentile',
        r'pcm\s+percentile\s*[:\-]?\s*(\d{1,3}(?:\.\d{1,8})?)',
        r'physics\s+chemistry\s+mathematics?\s+percentile\s*[:\-]?\s*(\d{1,3}(?:\.\d{1,8})?)',
    ]
    text_lower = text.lower()
    for pattern in patterns:
        match = re.search(pattern, text_lower)
        if match:
            val = float(match.group(1))
            if 0 <= val <= 100:
                return round(val, 6)
    return None


def extract_name(text: str) -> Optional[str]:
    """Extract candidate name from PDF text."""
    patterns = [
        r"candidate['\s]+s?\s+name\s*[:\-]?\s*([A-Z][A-Za-z\s]+?)(?:\n|roll|application|dob|date)",
        r"name\s+of\s+(?:the\s+)?candidate\s*[:\-]?\s*([A-Z][A-Za-z\s]+?)(?:\n|roll|DOB)",
        r"student\s+name\s*[:\-]?\s*([A-Z][A-Za-z\s]+?)(?:\n|roll)",
    ]
    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            name = match.group(1).strip()
            # Validate it looks like a real name
            words = name.split()
            if 2 <= len(words) <= 5 and all(w[0].isupper() or w[0].isalpha() for w in words if w):
                return name.title()
    return None


def extract_roll_number(text: str) -> Optional[str]:
    """Extract MHT-CET roll / seat number."""
    patterns = [
        r'(?:roll|seat)\s*(?:no|number)\.?\s*[:\-]?\s*([A-Z0-9]{8,15})',
        r'application\s+no\.?\s*[:\-]?\s*(\d{8,15})',
        r'(?:MHT[-\s]?CET|CET)\s+(?:roll|seat)\s+(?:no|number)\.?\s*[:\-]?\s*([A-Z0-9]{6,15})',
    ]
    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return match.group(1).strip()
    return None


def extract_application_number(text: str) -> Optional[str]:
    """Extract application number."""
    patterns = [
        r'application\s+(?:number|no)\.?\s*[:\-]?\s*(\d{10,14})',
        r'app\.?\s+no\.?\s*[:\-]?\s*(\d{10,14})',
    ]
    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            return match.group(1).strip()
    return None


def extract_category(text: str) -> Optional[str]:
    """Extract caste category from PDF text."""
    text_upper = text.upper()
    for pattern, category in CATEGORY_PATTERNS:
        if re.search(pattern, text_upper):
            return category
    return None


def extract_score(text: str) -> Optional[float]:
    """Extract raw CET score."""
    patterns = [
        r'(?:total\s+)?marks?\s+(?:obtained|scored)?\s*[:\-]?\s*(\d{1,3}(?:\.\d{1,2})?)',
        r'score\s*[:\-]?\s*(\d{1,3}(?:\.\d{1,2})?)',
        r'pcm\s+marks?\s*[:\-]?\s*(\d{1,3}(?:\.\d{1,2})?)',
    ]
    text_lower = text.lower()
    for pattern in patterns:
        match = re.search(pattern, text_lower)
        if match:
            val = float(match.group(1))
            if 0 <= val <= 200:
                return val
    return None


def extract_pdf_data(pdf_bytes: bytes) -> dict:
    try:
        full_text = ""

        # Step 1: Try pdfplumber (works for text-based PDFs)
        with pdfplumber.open(BytesIO(pdf_bytes)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text() or ""
                full_text += page_text + "\n"

        # Step 2: If no text found, fall back to OCR
        if not full_text.strip():
            app.logger.info("pdfplumber found no text, trying OCR...")
            try:
                from PIL import Image, ImageFilter, ImageEnhance

                images = convert_from_bytes(pdf_bytes, dpi=400)
                for image in images:
                    # Preprocess: grayscale + contrast + sharpen
                    gray = image.convert('L')
                    enhancer = ImageEnhance.Contrast(gray)
                    enhanced = enhancer.enhance(2.0)
                    sharpened = enhanced.filter(ImageFilter.SHARPEN)

                    # Try multiple OCR configs, keep best result
                    configs = [
                        '--psm 6',
                        '--psm 4',
                        '--psm 3',
                    ]
                    best_text = ""
                    for config in configs:
                        t = pytesseract.image_to_string(sharpened, config=config)
                        if len(t) > len(best_text):
                            best_text = t

                    full_text += best_text + "\n"

                app.logger.info(f"OCR extracted text sample: {full_text[:300]}")

            except Exception as ocr_err:
                app.logger.error(f"OCR failed: {ocr_err}")
                return {
                    "success": False,
                    "data": None,
                    "error": "PDF is image-based and OCR failed. Please enter details manually.",
                }

        if not full_text.strip():
            return {
                "success": False,
                "data": None,
                "error": "Could not extract any text from PDF.",
            }

        # Step 3: Detect if this looks like an MHT-CET result
        cet_keywords = ["mht", "cet", "cetcell", "percentile", "maharashtra", "engineering"]
        text_lower = full_text.lower()
        if not any(kw in text_lower for kw in cet_keywords):
            return {
                "success": False,
                "data": None,
                "error": "This does not appear to be an MHT-CET result PDF.",
            }

        percentile = extract_percentile(full_text)
        name = extract_name(full_text)
        roll_number = extract_roll_number(full_text)
        category = extract_category(full_text)
        score = extract_score(full_text)
        app_number = extract_application_number(full_text)

        if percentile is None:
            return {
                "success": False,
                "data": None,
                "error": "Could not extract percentile from PDF. Please enter manually.",
            }

        return {
            "success": True,
            "data": {
                "name": name,
                "rollNumber": roll_number,
                "percentile": percentile,
                "category": category or "Open",
                "score": score,
                "applicationNumber": app_number,
            },
            "error": None,
        }

    except Exception as e:
        app.logger.error(f"PDF extraction error: {e}")
        return {
            "success": False,
            "data": None,
            "error": f"Failed to process PDF: {str(e)}",
        }
def extract_percentile(text: str) -> Optional[float]:
    patterns = [
        r'percentile\s*[:\-]?\s*(\d{1,3}(?:\.\d{1,8})?)',
        r'(?:total\s+)?percentile\s+score\s*[:\-]?\s*(\d{1,3}(?:\.\d{1,8})?)',
        r'(\d{2,3}\.\d{2,8})\s*percentile',
        r'pcm\s+percentile\s*[:\-]?\s*(\d{1,3}(?:\.\d{1,8})?)',
        r'physics\s+chemistry\s+mathematics?\s+percentile\s*[:\-]?\s*(\d{1,3}(?:\.\d{1,8})?)',
        # OCR-friendly patterns
        r'\b([5-9]\d\.\d{4,8})\b',
        r'\btotal\b.*?(\d{2,3}\.\d{4,8})',
    ]
    text_lower = text.lower()
    for pattern in patterns:
        match = re.search(pattern, text_lower)
        if match:
            val = float(match.group(1))
            if 0 <= val <= 100:
                return round(val, 6)
    return None
# ─── Helpers ──────────────────────────────────────────────────────────────────

def require_json(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if not request.is_json:
            return jsonify({"error": "Content-Type must be application/json"}), 415
        return f(*args, **kwargs)
    return decorated


def log_extraction(result: dict):
    """Log extraction attempt to DB."""
    try:
        db = get_db()
        data = result.get("data") or {}
        db.execute(
            """INSERT INTO extractions 
               (created_at, success, name, roll_number, percentile, category, score, app_number, error_msg)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                datetime.utcnow().isoformat(),
                1 if result["success"] else 0,
                data.get("name"),
                data.get("rollNumber"),
                data.get("percentile"),
                data.get("category"),
                data.get("score"),
                data.get("applicationNumber"),
                result.get("error"),
            ),
        )
        db.commit()
    except Exception as e:
        app.logger.warning(f"Failed to log extraction: {e}")


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health():
    """Health check."""
    return jsonify({"status": "ok", "service": "CET Predictor API", "version": "1.0.0"})


@app.route("/api/extract-pdf", methods=["POST"])
def extract_pdf():
    """
    POST /api/extract-pdf
    Accepts multipart/form-data with a PDF file in the 'pdf' field.
    Returns extracted student details.
    """
    if "pdf" not in request.files:
        return jsonify({"success": False, "error": "No PDF file provided"}), 400

    file = request.files["pdf"]

    if file.filename == "":
        return jsonify({"success": False, "error": "No file selected"}), 400

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({"success": False, "error": "Only PDF files are accepted"}), 400

    pdf_bytes = file.read()

    if len(pdf_bytes) > 5 * 1024 * 1024:
        return jsonify({"success": False, "error": "File size exceeds 5MB limit"}), 413

    result = extract_pdf_data(pdf_bytes)
    log_extraction(result)

    status_code = 200 if result["success"] else 422
    return jsonify(result), status_code


@app.route("/api/predict", methods=["POST"])
@require_json
def predict():
    """
    POST /api/predict
    Body: { percentile, category, district?, branch? }
    Returns prediction results (mirrors frontend logic server-side).
    """
    body = request.get_json()
    percentile = body.get("percentile")
    category = body.get("category", "Open")
    district = body.get("district", "")
    branch = body.get("branch", "")

    # Validate
    if percentile is None:
        return jsonify({"error": "percentile is required"}), 400
    try:
        percentile = float(percentile)
        if not (0 <= percentile <= 100):
            raise ValueError
    except (TypeError, ValueError):
        return jsonify({"error": "percentile must be a number between 0 and 100"}), 400

    if category not in VALID_CATEGORIES:
        return jsonify({"error": f"Invalid category. Must be one of: {', '.join(VALID_CATEGORIES)}"}), 400

    # Log prediction
    try:
        db = get_db()
        db.execute(
            "INSERT INTO predictions (created_at, percentile, category, district, branch, result_count) VALUES (?, ?, ?, ?, ?, ?)",
            (datetime.utcnow().isoformat(), percentile, category, district, branch, 0),
        )
        db.commit()
    except Exception:
        pass

    # Load data files
    data_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "data")
    try:
        with open(os.path.join(data_dir, "colleges.json")) as f:
            colleges = json.load(f)
        with open(os.path.join(data_dir, "cutoffs.json")) as f:
            cutoffs = json.load(f)
    except FileNotFoundError:
        return jsonify({"error": "Data files not found"}), 500

    results = []
    for college in colleges:
        if district and college["district"].lower() != district.lower():
            continue
        for branch_info in college["branches"]:
            if branch and branch_info["name"] != branch:
                continue

            cutoff_2024 = next(
                (c for c in cutoffs
                 if c["collegeId"] == college["id"]
                 and c["branch"] == branch_info["name"]
                 and c["category"] == category
                 and c["year"] == 2024
                 and c["round"] == "Round1"),
                None,
            )
            if not cutoff_2024:
                # Fallback to Open
                cutoff_2024 = next(
                    (c for c in cutoffs
                     if c["collegeId"] == college["id"]
                     and c["branch"] == branch_info["name"]
                     and c["category"] == "Open"
                     and c["year"] == 2024
                     and c["round"] == "Round1"),
                    None,
                )
            if not cutoff_2024:
                continue

            gap = percentile - cutoff_2024["cutoffPercentile"]
            if gap >= 0:
                probability = "Safe"
            elif gap >= -3:
                probability = "Moderate"
            elif gap >= -6:
                probability = "Ambitious"
            else:
                continue

            results.append({
                "collegeId": college["id"],
                "collegeName": college["name"],
                "collegeShortName": college["shortName"],
                "branch": branch_info["name"],
                "probability": probability,
                "cutoff2024": cutoff_2024["cutoffPercentile"],
                "gap": round(gap, 4),
                "location": college["location"],
                "naacGrade": college["naacGrade"],
                "type": college["type"],
                "avgPackage": college["placements"][0]["averagePackage"] if college["placements"] else None,
                "placementPct": college["placements"][0]["placementPercentage"] if college["placements"] else None,
                "fees": branch_info["fees"],
                "slug": college["slug"],
            })

    # Sort Safe > Moderate > Ambitious, then by gap desc
    order = {"Safe": 0, "Moderate": 1, "Ambitious": 2}
    # Sort by cutoff descending (highest cutoff = most prestigious first)
    results.sort(key=lambda r: (order[r["probability"]], -r["cutoff2024"]))

    return jsonify({
        "success": True,
        "percentile": percentile,
        "category": category,
        "count": len(results),
        "results": results,
    })


@app.route("/api/colleges", methods=["GET"])
def get_colleges():
    """GET /api/colleges — Return all colleges."""
    data_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "data")
    try:
        with open(os.path.join(data_dir, "colleges.json")) as f:
            colleges = json.load(f)
        return jsonify({"success": True, "colleges": colleges})
    except FileNotFoundError:
        return jsonify({"error": "Data not found"}), 500


@app.route("/api/colleges/<slug>", methods=["GET"])
def get_college(slug: str):
    """GET /api/colleges/:slug — Return single college."""
    data_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "data")
    try:
        with open(os.path.join(data_dir, "colleges.json")) as f:
            colleges = json.load(f)
        college = next((c for c in colleges if c["slug"] == slug), None)
        if not college:
            return jsonify({"error": "College not found"}), 404
        return jsonify({"success": True, "college": college})
    except FileNotFoundError:
        return jsonify({"error": "Data not found"}), 500


@app.route("/api/cutoffs", methods=["GET"])
def get_cutoffs():
    """
    GET /api/cutoffs
    Query params: collegeId, branch, category, year, round
    """
    data_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "data")
    try:
        with open(os.path.join(data_dir, "cutoffs.json")) as f:
            cutoffs = json.load(f)
    except FileNotFoundError:
        return jsonify({"error": "Data not found"}), 500

    college_id = request.args.get("collegeId")
    branch = request.args.get("branch")
    category = request.args.get("category")
    year = request.args.get("year")
    round_ = request.args.get("round")

    if college_id:
        cutoffs = [c for c in cutoffs if c["collegeId"] == college_id]
    if branch:
        cutoffs = [c for c in cutoffs if c["branch"] == branch]
    if category:
        cutoffs = [c for c in cutoffs if c["category"] == category]
    if year:
        cutoffs = [c for c in cutoffs if str(c["year"]) == year]
    if round_:
        cutoffs = [c for c in cutoffs if c["round"] == round_]

    return jsonify({"success": True, "count": len(cutoffs), "cutoffs": cutoffs})


@app.route("/api/stats", methods=["GET"])
def get_stats():
    """GET /api/stats — Return aggregate stats from DB."""
    try:
        db = get_db()
        total_extractions = db.execute("SELECT COUNT(*) FROM extractions").fetchone()[0]
        successful = db.execute("SELECT COUNT(*) FROM extractions WHERE success=1").fetchone()[0]
        total_predictions = db.execute("SELECT COUNT(*) FROM predictions").fetchone()[0]

        return jsonify({
            "success": True,
            "stats": {
                "totalExtractions": total_extractions,
                "successfulExtractions": successful,
                "extractionSuccessRate": round(successful / total_extractions * 100, 1) if total_extractions else 0,
                "totalPredictions": total_predictions,
            },
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ─── Error Handlers ───────────────────────────────────────────────────────────

@app.errorhandler(413)
def too_large(e):
    return jsonify({"success": False, "error": "File too large. Max 5MB allowed."}), 413


@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "Route not found"}), 404


@app.errorhandler(405)
def method_not_allowed(e):
    return jsonify({"error": "Method not allowed"}), 405


@app.errorhandler(500)
def server_error(e):
    return jsonify({"error": "Internal server error"}), 500


# ─── Startup ──────────────────────────────────────────────────────────────────

with app.app_context():
    init_db()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_ENV", "development") == "development"
    print(f"🚀 CET Predictor Flask API running on http://localhost:{port}")
    app.run(host="0.0.0.0", port=port, debug=debug)
