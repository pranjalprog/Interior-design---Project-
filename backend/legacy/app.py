import json
import logging
import os
import re
import time
from collections import defaultdict, deque
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, abort, jsonify, request, send_from_directory

BASE = Path(__file__).resolve().parent
ROOT = BASE.parent
load_dotenv(BASE / ".env")

import mailer

app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024
log = logging.getLogger("etara")
logging.basicConfig(level=logging.INFO)

ALLOWED_EXT = {".html", ".css", ".js", ".json", ".svg", ".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4", ".webm", ".ico", ".woff", ".woff2", ".txt"}
BLOCKED_TOP = {"backend", "frames"}

LIMITS = {"name": 80, "phone": 20, "email": 120, "city": 80, "size": 80, "projectType": 40, "space": 40, "budget": 40, "timeline": 40, "message": 2000}
EMAIL_RE = re.compile(r"^[^\s@<>,;:\"']+@[^\s@<>,;:\"']+\.[^\s@<>,;:\"']{2,}$")
PHONE_RE = re.compile(r"^[+]?[0-9\s-]{10,15}$")

HITS = defaultdict(deque)
MAX_HITS = 6
WINDOW = 3600


def clean(value, limit):
    text = value if isinstance(value, str) else ""
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", "", text).strip()
    return text[:limit]


def limited(ip):
    now = time.time()
    q = HITS[ip]
    while q and now - q[0] > WINDOW:
        q.popleft()
    if len(q) >= MAX_HITS:
        return True
    q.append(now)
    return False


def validate(raw):
    data = {k: clean(raw.get(k), n) for k, n in LIMITS.items()}
    data["includeMaterials"] = raw.get("includeMaterials") is True
    errors = {}
    if len(data["name"]) < 2:
        errors["name"] = "Please enter your name."
    if not PHONE_RE.match(data["phone"]):
        errors["phone"] = "Enter a valid phone number (10 to 15 digits)."
    if not EMAIL_RE.match(data["email"]):
        errors["email"] = "Please enter a valid email address."
    return data, errors


def save_lead(data):
    record = dict(data, receivedAt=datetime.now(timezone.utc).isoformat())
    with open(BASE / "inquiries.jsonl", "a", encoding="utf-8") as f:
        f.write(json.dumps(record, ensure_ascii=False) + "\n")


@app.after_request
def headers(resp):
    resp.headers.setdefault("X-Content-Type-Options", "nosniff")
    resp.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    resp.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    origins = os.getenv("CORS_ORIGINS", "").strip()
    if origins and request.path.startswith("/api/"):
        origin = request.headers.get("Origin", "")
        if origins == "*" or origin in [o.strip() for o in origins.split(",")]:
            resp.headers["Access-Control-Allow-Origin"] = origin or "*"
            resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
            resp.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
            resp.headers["Vary"] = "Origin"
    return resp


@app.route("/api/inquiries", methods=["POST", "OPTIONS"])
def inquiries():
    if request.method == "OPTIONS":
        return ("", 204)
    raw = request.get_json(silent=True)
    if not isinstance(raw, dict):
        return jsonify(ok=False, error="Invalid request."), 400
    if clean(raw.get("website"), 200):
        return jsonify(ok=True, confirmation=False)
    ip = request.headers.get("X-Forwarded-For", request.remote_addr or "").split(",")[0].strip()
    if limited(ip):
        return jsonify(ok=False, error="Too many requests. Please try again later."), 429
    data, errors = validate(raw)
    if errors:
        return jsonify(ok=False, error="Please check the highlighted fields.", fields=errors), 422

    save_lead(data)
    studio = mailer.studio_info()
    sender = mailer.sender_address()
    confirmation = False
    try:
        subject, text, html = mailer.client_email(data, studio)
        mailer.deliver(mailer.build(subject, text, html, sender, data["email"], reply_to=studio["email"] or None))
        confirmation = True
    except Exception:
        log.exception("Could not send confirmation email to the client")
    if studio["email"]:
        try:
            subject, text, html = mailer.studio_email(data, studio)
            mailer.deliver(mailer.build(subject, text, html, sender, studio["email"], reply_to=data["email"]))
        except Exception:
            log.exception("Could not send notification email to the studio")
    return jsonify(ok=True, confirmation=confirmation)


@app.route("/", defaults={"path": "index.html"})
@app.route("/<path:path>")
def site(path):
    p = Path(path)
    if any(part.startswith(".") for part in p.parts) or (p.parts and p.parts[0] in BLOCKED_TOP) or p.suffix.lower() not in ALLOWED_EXT:
        abort(404)
    resp = send_from_directory(ROOT, path)
    if p.suffix.lower() in {".html", ".json"}:
        resp.headers["Cache-Control"] = "no-cache"
    else:
        resp.headers["Cache-Control"] = "public, max-age=604800"
    return resp


@app.errorhandler(404)
def not_found(_):
    if request.path.startswith("/api/"):
        return jsonify(ok=False, error="Not found."), 404
    return "Page not found", 404


if __name__ == "__main__":
    app.run(host="0.0.0.0" if os.getenv("HOST_ALL") == "1" else "127.0.0.1", port=int(os.getenv("PORT", "5000")), debug=os.getenv("FLASK_DEBUG") == "1")
