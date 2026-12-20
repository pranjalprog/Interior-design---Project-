"""
Studio Etara backend  (Flask + SQLite, no other services needed)

What it does
  1. POST /api/inquiries   <- the website forms send every enquiry here
       - saves it with a reference number (ETR-2026-0001)
       - emails the studio, sends a WhatsApp message to the studio,
         and emails a confirmation to the client
  2. /admin                <- password-protected admin panel
       - dashboard, enquiries list + search, order tracking (status + notes + timeline)
       - activity history of everything that happened
       - settings (studio email / WhatsApp / SMTP / password) with test buttons
       - CSV export

Run locally :  pip install -r requirements.txt  &&  python app.py
Deploy      :  see README-BACKEND.md
"""
import csv
import hmac
import io
import json
import os
import re
import secrets
import smtplib
import sqlite3
import ssl
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from functools import wraps

from flask import (Flask, Response, abort, flash, g, jsonify, redirect, render_template,
                   request, session, url_for)
from markupsafe import Markup, escape
from werkzeug.middleware.proxy_fix import ProxyFix
from werkzeug.security import check_password_hash, generate_password_hash

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
try:                                                   # optional: read backend/.env if python-dotenv is installed
    from dotenv import load_dotenv
    load_dotenv(os.path.join(BASE_DIR, ".env"))
except ImportError:
    pass
DATA_DIR = os.environ.get("DATA_DIR", os.path.join(BASE_DIR, "data"))
DB_PATH = os.environ.get("DB_PATH", os.path.join(DATA_DIR, "etara.db"))
DRY_RUN = "1" in (os.environ.get("ETARA_DRY_RUN", ""), os.environ.get("MAIL_DRY_RUN", ""))   # log notifications instead of sending
SYNC_NOTIFY = os.environ.get("ETARA_SYNC_NOTIFY", "") == "1"  # used by tests
os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)

STATUSES = ["New", "Contacted", "Meeting", "Proposal sent", "Confirmed", "In progress", "Completed", "On hold", "Lost"]
STATUS_CLASS = {"New": "new", "Contacted": "info", "Meeting": "info", "Proposal sent": "info", "Confirmed": "ok",
                "In progress": "ok", "Completed": "done", "On hold": "warn", "Lost": "bad"}

# setting key -> (default, is_secret)
SETTINGS = {
    "studio_name": ("Studio Etara", False),
    "site_url": ("", False),                       # public website, used in emails
    "admin_url": ("", False),                      # this backend's public url, used in WhatsApp/email links
    "allowed_origins": ("*", False),               # which websites may post enquiries (comma separated, or *)
    "timezone_offset": ("5.5", False),             # hours from UTC for showing times (India = 5.5)
    "default_country_code": ("91", False),
    "studio_email": ("etarastudio@gmail.com, pranjaljain19022005@gmail.com", False),   # comma separated = several people
    "notify_email": ("1", False),
    "send_client_confirmation": ("1", False),
    "smtp_host": ("", False), "smtp_port": ("587", False), "smtp_user": ("", False),
    "smtp_pass": ("", True), "smtp_from": ("", False), "smtp_security": ("starttls", False),
    "notify_whatsapp": ("1", False),
    "whatsapp_provider": ("none", False),          # none | callmebot | cloud | twilio
    "whatsapp_to": ("917023011751", False),        # studio number with country code, e.g. 919876543210
    "callmebot_apikey": ("", True),
    "cloud_token": ("", True), "cloud_phone_id": ("", False), "cloud_template": ("", False), "cloud_lang": ("en", False),
    "twilio_sid": ("", False), "twilio_token": ("", True), "twilio_from": ("", False),
}

# the first backend in this project used these .env names. They still work.
LEGACY_ENV = {"smtp_host": "SMTP_HOST", "smtp_port": "SMTP_PORT", "smtp_security": "SMTP_SECURITY", "smtp_user": "SMTP_USER",
              "smtp_pass": "SMTP_PASSWORD", "smtp_from": "MAIL_FROM", "studio_email": "STUDIO_EMAIL", "studio_name": "MAIL_FROM_NAME",
              "allowed_origins": "CORS_ORIGINS"}

app = Flask(__name__, static_url_path="/admin-static")
if os.environ.get("TRUST_PROXY", "1") == "1":
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)


def _secret_key():
    env = os.environ.get("SECRET_KEY")
    if env:
        return env
    path = os.path.join(os.path.dirname(DB_PATH), "secret.key")
    if not os.path.exists(path):
        with open(path, "w") as f:
            f.write(secrets.token_hex(32))
    return open(path).read().strip()


app.secret_key = _secret_key()
app.config.update(SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Lax",
                  SESSION_COOKIE_SECURE=os.environ.get("COOKIE_SECURE", "") == "1",
                  PERMANENT_SESSION_LIFETIME=timedelta(hours=12), MAX_CONTENT_LENGTH=64 * 1024)

# ------------------------------------------------------------------ database
SCHEMA = """
CREATE TABLE IF NOT EXISTS enquiries(
  id INTEGER PRIMARY KEY AUTOINCREMENT, ref TEXT UNIQUE, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  name TEXT, phone TEXT, email TEXT, city TEXT, space TEXT, budget TEXT,
  status TEXT NOT NULL DEFAULT 'New', source TEXT, ip TEXT, payload TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS events(
  id INTEGER PRIMARY KEY AUTOINCREMENT, enquiry_id INTEGER, ts TEXT NOT NULL, kind TEXT NOT NULL,
  detail TEXT, actor TEXT NOT NULL DEFAULT 'system');
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE INDEX IF NOT EXISTS ix_events_enq ON events(enquiry_id);
CREATE INDEX IF NOT EXISTS ix_enq_status ON enquiries(status);
"""


def connect():
    c = sqlite3.connect(DB_PATH, timeout=15)
    c.row_factory = sqlite3.Row
    c.execute("PRAGMA foreign_keys=ON")
    return c


def db():
    if "db" not in g:
        g.db = connect()
    return g.db


@app.teardown_appcontext
def close_db(_exc):
    c = g.pop("db", None)
    if c is not None:
        c.close()


def init_db():
    c = connect()
    c.executescript(SCHEMA)
    c.commit()
    # first admin password from the environment (recommended on a server)
    if os.environ.get("ADMIN_PASSWORD") and not get_setting("admin_hash", c):
        set_setting("admin_hash", generate_password_hash(os.environ["ADMIN_PASSWORD"]), c)
    c.close()


def now():
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")


def get_setting(key, conn=None):
    c = conn or db()
    row = c.execute("SELECT value FROM settings WHERE key=?", (key,)).fetchone()
    if row is not None and row["value"] is not None:
        return row["value"]
    for name in ("ETARA_" + key.upper(), LEGACY_ENV.get(key)):      # new names first, then the names the old backend used
        if name and os.environ.get(name):
            return os.environ[name]
    return SETTINGS.get(key, ("", False))[0]


def set_setting(key, value, conn=None):
    c = conn or db()
    c.execute("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", (key, value))
    c.commit()


def all_settings(conn=None):
    return {k: get_setting(k, conn) for k in SETTINGS}


def log_event(conn, enquiry_id, kind, detail="", actor="system"):
    conn.execute("INSERT INTO events(enquiry_id,ts,kind,detail,actor) VALUES(?,?,?,?,?)", (enquiry_id, now(), kind, detail[:1500], actor))
    conn.commit()


# ------------------------------------------------------------------ helpers
FIELDS = [("title", "Title"), ("space", "Space"), ("projectType", "Project type"), ("needs", "Needs"), ("city", "City"), ("area", "Area (sq ft)"),
          ("size", "Size"), ("rooms", "Rooms"), ("stage", "Project stage"), ("budget", "Budget"), ("start", "Start"),
          ("timeline", "Timeline"), ("styles", "Style"), ("includeMaterials", "Materials & furnishings"),
          ("notes", "Notes"), ("message", "Message"), ("reference", "Reference link"), ("via", "Best way to reach"), ("time", "Best time")]
LIMITS = {"notes": 2000, "message": 2000, "reference": 400, "name": 80, "email": 120, "phone": 20}
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
PHONE_RE = re.compile(r"^[+]?[0-9\s-]{10,15}$")


def clean_payload(raw):
    out = {}
    if not isinstance(raw, dict):
        return out
    for key in ["name", "phone", "email"] + [k for k, _ in FIELDS]:
        v = raw.get(key)
        if v is None:
            continue
        if isinstance(v, bool) or key == "includeMaterials":
            out[key] = bool(v)
        elif isinstance(v, list):
            out[key] = [str(x).strip()[:80] for x in v[:20] if str(x).strip()]
        else:
            out[key] = str(v).strip()[:LIMITS.get(key, 120)]
    return out


def describe(payload):
    rows = []
    for key, label in FIELDS:
        v = payload.get(key)
        if v in (None, "", []):
            continue
        if isinstance(v, list):
            v = ", ".join(v)
        elif isinstance(v, bool):
            v = "Yes" if v else "No"
        rows.append((label, str(v)))
    return rows


def client_ip():
    return (request.headers.get("X-Forwarded-For", "").split(",")[0].strip() or request.remote_addr or "")[:64]


_hits = {}
_fails = {}


def too_many(bucket, key, limit, window):
    t = time.time()
    arr = [x for x in bucket.get(key, []) if t - x < window]
    bucket[key] = arr
    return len(arr) >= limit


def hit(bucket, key):
    bucket.setdefault(key, []).append(time.time())


def wa_digits(phone, conn=None):
    d = re.sub(r"\D", "", phone or "")
    cc = re.sub(r"\D", "", get_setting("default_country_code", conn) or "")
    if len(d) == 10 and cc:
        d = cc + d
    return d


@app.template_filter("local")
def local_time(ts):
    try:
        dt = datetime.strptime(ts, "%Y-%m-%d %H:%M:%S").replace(tzinfo=timezone.utc)
        off = float(get_setting("timezone_offset") or 0)
        return (dt + timedelta(hours=off)).strftime("%d %b %Y, %I:%M %p").lstrip("0")
    except Exception:
        return ts or ""


@app.template_filter("wa")
def wa_filter(phone):
    return wa_digits(phone)


@app.template_filter("safe_url")
def safe_url(u):
    return u if isinstance(u, str) and re.match(r"^https?://", u, re.I) else ""


app.jinja_env.globals.update(STATUSES=STATUSES, STATUS_CLASS=STATUS_CLASS)


# ------------------------------------------------------------------ notifications
class Skipped(Exception):
    pass


def send_email(conn, to, subject, text, html=None, reply_to=None):
    s = all_settings(conn)
    if DRY_RUN:
        raise Skipped("dry-run: would email %s" % to)
    if not (s["smtp_host"] and s["smtp_user"] and s["smtp_pass"]):
        raise Skipped("SMTP is not set up (Settings > Email)")
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = s["smtp_from"] or s["smtp_user"]
    msg["To"] = to
    if reply_to:
        msg["Reply-To"] = reply_to
    msg.set_content(text, charset="utf-8", cte="quoted-printable")      # keeps rupee signs / accents safe on every server
    if html:
        msg.add_alternative(html, subtype="html", charset="utf-8", cte="quoted-printable")
    port = int(s["smtp_port"] or 587)
    ctx = ssl.create_default_context()
    if s["smtp_security"] == "ssl":
        with smtplib.SMTP_SSL(s["smtp_host"], port, timeout=20, context=ctx) as srv:
            srv.login(s["smtp_user"], s["smtp_pass"])
            srv.send_message(msg)
    else:
        with smtplib.SMTP(s["smtp_host"], port, timeout=20) as srv:
            if s["smtp_security"] == "starttls":
                srv.starttls(context=ctx)
            srv.login(s["smtp_user"], s["smtp_pass"])
            srv.send_message(msg)


def _http(url, data=None, headers=None, method=None, timeout=20):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        raise RuntimeError("HTTP %s: %s" % (e.code, e.read().decode("utf-8", "replace")[:300]))


def send_whatsapp(conn, text, summary_line):
    s = all_settings(conn)
    prov = s["whatsapp_provider"]
    to = re.sub(r"\D", "", s["whatsapp_to"] or "")
    if prov == "none" or not to:
        raise Skipped("WhatsApp is not set up (Settings > WhatsApp)")
    if DRY_RUN:
        raise Skipped("dry-run: would WhatsApp %s via %s" % (to, prov))
    if prov == "callmebot":
        if not s["callmebot_apikey"]:
            raise Skipped("CallMeBot API key missing")
        q = urllib.parse.urlencode({"phone": to, "text": text, "apikey": s["callmebot_apikey"]})
        _http("https://api.callmebot.com/whatsapp.php?" + q)
    elif prov == "cloud":
        if not (s["cloud_token"] and s["cloud_phone_id"]):
            raise Skipped("WhatsApp Cloud API token / phone number ID missing")
        if s["cloud_template"]:
            body = {"messaging_product": "whatsapp", "to": to, "type": "template",
                    "template": {"name": s["cloud_template"], "language": {"code": s["cloud_lang"] or "en"},
                                 "components": [{"type": "body", "parameters": [{"type": "text", "text": summary_line[:900]}]}]}}
        else:
            body = {"messaging_product": "whatsapp", "to": to, "type": "text", "text": {"body": text[:3800]}}
        _http("https://graph.facebook.com/v20.0/%s/messages" % s["cloud_phone_id"], json.dumps(body).encode(),
              {"Authorization": "Bearer " + s["cloud_token"], "Content-Type": "application/json"}, "POST")
    elif prov == "twilio":
        if not (s["twilio_sid"] and s["twilio_token"] and s["twilio_from"]):
            raise Skipped("Twilio details missing")
        import base64
        form = urllib.parse.urlencode({"From": "whatsapp:+" + re.sub(r"\D", "", s["twilio_from"]), "To": "whatsapp:+" + to, "Body": text[:1500]}).encode()
        auth = base64.b64encode(("%s:%s" % (s["twilio_sid"], s["twilio_token"])).encode()).decode()
        _http("https://api.twilio.com/2010-04-01/Accounts/%s/Messages.json" % s["twilio_sid"], form,
              {"Authorization": "Basic " + auth, "Content-Type": "application/x-www-form-urlencoded"}, "POST")
    else:
        raise Skipped("Unknown WhatsApp provider")


def build_messages(conn, enq):
    p = json.loads(enq["payload"])
    rows = describe(p)
    s = all_settings(conn)
    studio = s["studio_name"] or "Studio Etara"
    link = ""
    if s["admin_url"]:
        link = s["admin_url"].rstrip("/") + "/admin/enquiries/%d" % enq["id"]
    lines = ["Name: %s" % enq["name"], "Phone: %s" % enq["phone"], "Email: %s" % enq["email"]] + ["%s: %s" % r for r in rows]
    wa = "NEW ENQUIRY %s\n%s%s" % (enq["ref"], "\n".join(lines), ("\n\nOpen: " + link) if link else "")
    summary = " | ".join(["%s %s" % (enq["ref"], enq["name"]), "Ph %s" % enq["phone"]] + ["%s %s" % r for r in rows[:5]])
    studio_text = "New enquiry %s\n\n%s\n%s" % (enq["ref"], "\n".join(lines), ("\nOpen in admin: " + link) if link else "")
    tr = "".join('<tr><td style="padding:6px 14px 6px 0;color:#777">%s</td><td style="padding:6px 0"><b>%s</b></td></tr>' % (escape(k), escape(v))
                 for k, v in [("Name", enq["name"]), ("Phone", enq["phone"]), ("Email", enq["email"])] + rows)
    studio_html = ('<div style="font-family:Arial,sans-serif;font-size:14px;color:#222"><h2 style="margin:0 0 4px">New enquiry %s</h2>'
                   '<p style="margin:0 0 14px;color:#777">Received via the website</p><table>%s</table>%s</div>') % (
        escape(enq["ref"]), tr, ('<p><a href="%s">Open in admin panel</a></p>' % escape(link)) if link else "")
    first = (enq["name"] or "").split(" ")[0]
    client_text = ("Hi %s,\n\nThank you for contacting %s. Your project brief has been placed successfully and our team will "
                   "get in touch with you shortly.\n\nYour reference: %s\n\nYour details\nPhone: %s\n%s\n\nWarm regards,\n%s") % (
        first, studio, enq["ref"], enq["phone"], "\n".join("%s: %s" % r for r in rows), studio)
    ctr = "".join('<tr><td style="padding:5px 14px 5px 0;color:#777">%s</td><td>%s</td></tr>' % (escape(k), escape(v)) for k, v in rows)
    client_html = ('<div style="font-family:Arial,sans-serif;font-size:14px;color:#2a2523;max-width:560px;background:#f3eee7;padding:28px 30px;border-top:4px solid #8a4a3a"><h2 style="font-family:Georgia,serif;font-weight:400;font-size:28px;margin:0 0 12px">Thank you, <i style="color:#8a4a3a">%s.</i></h2>'
                   '<p>Your project brief has been placed successfully and our team will get in touch with you shortly.</p>'
                   '<p style="padding:10px 14px;background:#f3eee7;display:inline-block">Your reference: <b>%s</b></p>'
                   '<table>%s</table><p style="color:#777">Warm regards,<br>%s</p></div>') % (escape(first), escape(enq["ref"]), ctr, escape(studio))
    return {"wa": wa, "summary": summary, "studio_text": studio_text, "studio_html": studio_html,
            "client_text": client_text, "client_html": client_html, "studio": studio}


def notify_new(enquiry_id, only=None):
    """Runs in the background. Every step is written to the enquiry's history."""
    conn = connect()
    try:
        enq = conn.execute("SELECT * FROM enquiries WHERE id=?", (enquiry_id,)).fetchone()
        if not enq:
            return
        s = all_settings(conn)
        m = build_messages(conn, enq)

        def step(kind, enabled, fn, why="turned off in Settings"):
            if only and kind not in only:
                return
            if not enabled:
                log_event(conn, enquiry_id, kind, "skipped: " + why)
                return
            try:
                fn()
                log_event(conn, enquiry_id, kind, "sent")
            except Skipped as e:
                log_event(conn, enquiry_id, kind, "skipped: %s" % e)
            except Exception as e:  # network / auth problems must never break the form
                log_event(conn, enquiry_id, kind, "failed: %s" % str(e)[:300])

        step("email_studio", s["notify_email"] == "1" and bool(s["studio_email"]),
             lambda: send_email(conn, s["studio_email"], "New enquiry %s · %s" % (enq["ref"], enq["name"]), m["studio_text"], m["studio_html"], reply_to=enq["email"]),
             "turned off in Settings" if s["notify_email"] != "1" else "studio email address is not set (Settings > Email)")
        step("whatsapp", s["notify_whatsapp"] == "1", lambda: send_whatsapp(conn, m["wa"], m["summary"]))
        step("email_client", s["send_client_confirmation"] == "1" and bool(enq["email"]),
             lambda: send_email(conn, enq["email"], "Your project brief with %s (%s)" % (m["studio"], enq["ref"]), m["client_text"], m["client_html"], reply_to=s["studio_email"] or None))
    finally:
        conn.close()


def run_notify(enquiry_id, only=None):
    if SYNC_NOTIFY:
        notify_new(enquiry_id, only)
    else:
        threading.Thread(target=notify_new, args=(enquiry_id, only), daemon=True).start()


# ------------------------------------------------------------------ public API
@app.after_request
def cors(resp):
    if request.path.startswith("/api/"):
        allowed = [o.strip() for o in (get_setting("allowed_origins") or "*").split(",") if o.strip()]
        origin = request.headers.get("Origin", "")
        if "*" in allowed:
            resp.headers["Access-Control-Allow-Origin"] = "*"
        elif origin in allowed:
            resp.headers["Access-Control-Allow-Origin"] = origin
            resp.headers["Vary"] = "Origin"
        resp.headers["Access-Control-Allow-Methods"] = "POST, OPTIONS"
        resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
        resp.headers["Access-Control-Max-Age"] = "600"
    resp.headers.setdefault("X-Content-Type-Options", "nosniff")
    if request.path.startswith("/admin"):
        resp.headers["Cache-Control"] = "no-store"
        resp.headers["X-Frame-Options"] = "DENY"
    return resp


@app.get("/api/health")
def health():
    return jsonify(ok=True, dry_run=DRY_RUN)


@app.route("/api/inquiries", methods=["POST", "OPTIONS"])
def api_inquiry():
    if request.method == "OPTIONS":
        return ("", 204)
    raw = request.get_json(silent=True)
    if not isinstance(raw, dict):
        return jsonify(ok=False, error="Invalid request."), 400
    if str(raw.get("website", "")).strip():          # honeypot: only bots fill this
        return jsonify(ok=True, ref="ETR-0000")
    ip = client_ip()
    if too_many(_hits, ip, 6, 600):
        return jsonify(ok=False, error="Too many requests. Please try again in a few minutes."), 429
    p = clean_payload(raw)
    errors = {}
    if len(p.get("name", "")) < 2:
        errors["name"] = "Please enter your name."
    if not PHONE_RE.match(p.get("phone", "")):
        errors["phone"] = "Enter a valid phone number."
    if not EMAIL_RE.match(p.get("email", "")):
        errors["email"] = "Enter a valid email address."
    if errors:
        return jsonify(ok=False, error=" ".join(errors.values()), fields=errors), 400
    hit(_hits, ip)
    c = db()
    t = now()
    space = p.get("space") or p.get("projectType") or ""
    source = "project-form" if "space" in p else "contact-form"
    cur = c.execute("INSERT INTO enquiries(created_at,updated_at,name,phone,email,city,space,budget,status,source,ip,payload) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
                    (t, t, p["name"], p["phone"], p["email"], p.get("city", ""), space, p.get("budget", ""), "New", source, ip, json.dumps(p)))
    eid = cur.lastrowid
    ref = "ETR-%s-%04d" % (datetime.now(timezone.utc).year, eid)
    c.execute("UPDATE enquiries SET ref=? WHERE id=?", (ref, eid))
    c.commit()
    log_event(c, eid, "created", "Enquiry received from the website (%s)" % source)
    run_notify(eid)
    return jsonify(ok=True, ref=ref)


# ------------------------------------------------------------------ admin: auth
def csrf_token():
    if "csrf" not in session:
        session["csrf"] = secrets.token_hex(16)
    return session["csrf"]


app.jinja_env.globals["csrf_token"] = csrf_token


@app.before_request
def csrf_protect():
    if request.method == "POST" and request.path.startswith("/admin"):
        sent = request.form.get("csrf", "")
        if not sent or not hmac.compare_digest(sent, session.get("csrf", "")):
            abort(400, "Session expired. Please go back, refresh the page and try again.")


def admin_required(fn):
    @wraps(fn)
    def wrapper(*a, **kw):
        if not get_setting("admin_hash"):
            return redirect(url_for("setup"))
        if not session.get("admin"):
            return redirect(url_for("login", next=request.path))
        return fn(*a, **kw)
    return wrapper


# ---- the website itself (optional): one server can host the site, the API and the admin ----
SITE_ROOT = os.path.abspath(os.path.join(BASE_DIR, ".."))
SERVE_SITE = os.environ.get("SERVE_SITE", "1") == "1" and os.path.exists(os.path.join(SITE_ROOT, "index.html"))
SITE_EXT = {".html", ".css", ".js", ".json", ".svg", ".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4", ".webm", ".ico", ".woff", ".woff2", ".txt"}
SITE_BLOCKED_TOP = {"backend", "frames"}                 # source code and the database are never served


@app.route("/", defaults={"path": "index.html"})
@app.route("/<path:path>")
def site(path):
    if not SERVE_SITE:
        if path == "index.html":
            return redirect(url_for("dashboard"))
        abort(404)
    from pathlib import PurePosixPath
    from flask import send_from_directory
    p = PurePosixPath(path)
    if any(part.startswith(".") for part in p.parts) or (p.parts and p.parts[0] in SITE_BLOCKED_TOP) or p.suffix.lower() not in SITE_EXT:
        abort(404)
    resp = send_from_directory(SITE_ROOT, path)
    resp.headers["Cache-Control"] = "no-cache" if p.suffix.lower() in {".html", ".json"} else "public, max-age=604800"
    return resp


@app.route("/admin/setup", methods=["GET", "POST"])
def setup():
    if get_setting("admin_hash"):
        return redirect(url_for("login"))
    if request.method == "POST":
        pw, pw2 = request.form.get("password", ""), request.form.get("password2", "")
        if len(pw) < 8:
            flash("Use at least 8 characters.", "bad")
        elif pw != pw2:
            flash("The two passwords do not match.", "bad")
        else:
            set_setting("admin_hash", generate_password_hash(pw))
            log_event(db(), None, "settings", "Admin password created", "admin")
            session.clear(); session["admin"] = True; session.permanent = True
            return redirect(url_for("dashboard"))
    return render_template("setup.html")


@app.route("/admin/login", methods=["GET", "POST"])
def login():
    if not get_setting("admin_hash"):
        return redirect(url_for("setup"))
    ip = client_ip()
    if request.method == "POST":
        if too_many(_fails, ip, 6, 600):
            return render_template("login.html", locked=True), 429
        if check_password_hash(get_setting("admin_hash"), request.form.get("password", "")):
            session.clear(); session["admin"] = True; session.permanent = True
            log_event(db(), None, "login", "Admin signed in from %s" % ip, "admin")
            nxt = request.args.get("next", "")
            return redirect(nxt if nxt.startswith("/admin") else url_for("dashboard"))
        hit(_fails, ip)
        log_event(db(), None, "login_failed", "Wrong password from %s" % ip, "admin")
        time.sleep(0.8)
        flash("That password is not correct.", "bad")
    return render_template("login.html")


@app.post("/admin/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


# ------------------------------------------------------------------ admin: pages
@app.get("/admin")
@admin_required
def dashboard():
    c = db()
    counts = {r["status"]: r["n"] for r in c.execute("SELECT status, COUNT(*) n FROM enquiries GROUP BY status")}
    total = sum(counts.values())
    week = c.execute("SELECT COUNT(*) FROM enquiries WHERE created_at >= ?", ((datetime.now(timezone.utc) - timedelta(days=7)).strftime("%Y-%m-%d %H:%M:%S"),)).fetchone()[0]
    today = c.execute("SELECT COUNT(*) FROM enquiries WHERE created_at >= ?", (datetime.now(timezone.utc).strftime("%Y-%m-%d 00:00:00"),)).fetchone()[0]
    recent = c.execute("SELECT * FROM enquiries ORDER BY id DESC LIMIT 8").fetchall()
    fails = c.execute("SELECT e.*, n.ref, n.name FROM events e LEFT JOIN enquiries n ON n.id=e.enquiry_id WHERE e.detail LIKE 'failed:%' AND e.ts >= ? ORDER BY e.id DESC LIMIT 5",
                      ((datetime.now(timezone.utc) - timedelta(days=2)).strftime("%Y-%m-%d %H:%M:%S"),)).fetchall()
    s = all_settings(c)
    setup_gaps = []
    if not s["studio_email"] or not s["smtp_host"]:
        setup_gaps.append("Email is not fully set up, so the studio is not getting email alerts yet.")
    if s["whatsapp_provider"] == "none" or not s["whatsapp_to"]:
        setup_gaps.append("WhatsApp alerts are not set up yet.")
    return render_template("dashboard.html", counts=counts, total=total, week=week, today=today, recent=recent, fails=fails, gaps=setup_gaps, dry=DRY_RUN)


@app.get("/admin/enquiries")
@admin_required
def enquiries():
    c = db()
    q = request.args.get("q", "").strip()
    status = request.args.get("status", "")
    page = max(1, int(request.args.get("page", 1) or 1))
    where, args = [], []
    if status in STATUSES:
        where.append("status=?"); args.append(status)
    if q:
        where.append("(name LIKE ? OR phone LIKE ? OR email LIKE ? OR ref LIKE ? OR city LIKE ? OR payload LIKE ?)")
        args += ["%" + q + "%"] * 6
    w = (" WHERE " + " AND ".join(where)) if where else ""
    total = c.execute("SELECT COUNT(*) FROM enquiries" + w, args).fetchone()[0]
    per = 20
    rows = c.execute("SELECT * FROM enquiries" + w + " ORDER BY id DESC LIMIT ? OFFSET ?", args + [per, (page - 1) * per]).fetchall()
    return render_template("enquiries.html", rows=rows, q=q, status=status, page=page, pages=max(1, (total + per - 1) // per), total=total)


def notify_state(c, eid):
    out = {}
    for kind in ("email_studio", "whatsapp", "email_client"):
        r = c.execute("SELECT detail, ts FROM events WHERE enquiry_id=? AND kind=? ORDER BY id DESC LIMIT 1", (eid, kind)).fetchone()
        out[kind] = (r["detail"], r["ts"]) if r else ("not attempted", "")
    return out


@app.route("/admin/enquiries/<int:eid>", methods=["GET", "POST"])
@admin_required
def enquiry(eid):
    c = db()
    enq = c.execute("SELECT * FROM enquiries WHERE id=?", (eid,)).fetchone()
    if not enq:
        abort(404)
    if request.method == "POST":
        act = request.form.get("action")
        if act == "status":
            new = request.form.get("status", "")
            if new in STATUSES and new != enq["status"]:
                c.execute("UPDATE enquiries SET status=?, updated_at=? WHERE id=?", (new, now(), eid))
                c.commit()
                log_event(c, eid, "status", "%s → %s" % (enq["status"], new), "admin")
                flash("Status changed to %s." % new, "ok")
        elif act == "note":
            txt = request.form.get("note", "").strip()[:1500]
            if txt:
                log_event(c, eid, "note", txt, "admin")
                c.execute("UPDATE enquiries SET updated_at=? WHERE id=?", (now(), eid)); c.commit()
                flash("Note added.", "ok")
        elif act == "resend":
            run_notify(eid, only=[request.form.get("which")])
            log_event(c, eid, "resend", "Resend requested for %s" % request.form.get("which"), "admin")
            flash("Resend started. Refresh in a few seconds to see the result.", "ok")
        elif act == "delete":
            if request.form.get("confirm") == enq["ref"]:
                c.execute("DELETE FROM events WHERE enquiry_id=?", (eid,))
                c.execute("DELETE FROM enquiries WHERE id=?", (eid,)); c.commit()
                log_event(c, None, "deleted", "Enquiry %s (%s) deleted" % (enq["ref"], enq["name"]), "admin")
                flash("Enquiry %s deleted." % enq["ref"], "ok")
                return redirect(url_for("enquiries"))
            flash("Type the reference number exactly to delete.", "bad")
        return redirect(url_for("enquiry", eid=eid))
    payload = json.loads(enq["payload"])
    events = c.execute("SELECT * FROM events WHERE enquiry_id=? ORDER BY id DESC", (eid,)).fetchall()
    wa_text = "Hello %s, this is %s. Thank you for your enquiry (%s). " % ((enq["name"] or "").split(" ")[0], get_setting("studio_name"), enq["ref"])
    return render_template("enquiry.html", e=enq, rows=describe(payload), events=events, ns=notify_state(c, eid), wa_text=wa_text, urlq=urllib.parse.quote)


@app.get("/admin/activity")
@admin_required
def activity():
    c = db()
    kind = request.args.get("kind", "")
    page = max(1, int(request.args.get("page", 1) or 1))
    where, args = "", []
    if kind:
        where, args = " WHERE e.kind=?", [kind]
    total = c.execute("SELECT COUNT(*) FROM events e" + where, args).fetchone()[0]
    per = 50
    rows = c.execute("SELECT e.*, n.ref, n.name FROM events e LEFT JOIN enquiries n ON n.id=e.enquiry_id" + where + " ORDER BY e.id DESC LIMIT ? OFFSET ?", args + [per, (page - 1) * per]).fetchall()
    kinds = [r[0] for r in c.execute("SELECT DISTINCT kind FROM events ORDER BY kind")]
    return render_template("activity.html", rows=rows, kinds=kinds, kind=kind, page=page, pages=max(1, (total + per - 1) // per), total=total)


@app.route("/admin/settings", methods=["GET", "POST"])
@admin_required
def settings():
    c = db()
    if request.method == "POST":
        act = request.form.get("action")
        if act == "password":
            cur, new, new2 = request.form.get("current", ""), request.form.get("new", ""), request.form.get("new2", "")
            if not check_password_hash(get_setting("admin_hash"), cur):
                flash("Current password is not correct.", "bad")
            elif len(new) < 8 or new != new2:
                flash("New password must be 8+ characters and typed twice the same.", "bad")
            else:
                set_setting("admin_hash", generate_password_hash(new))
                log_event(c, None, "settings", "Admin password changed", "admin")
                flash("Password changed.", "ok")
        elif act == "save":
            changed = []
            for key, (default, secret) in SETTINGS.items():
                form_key = "s_" + key
                if key in ("notify_email", "send_client_confirmation", "notify_whatsapp"):
                    val = "1" if request.form.get(form_key) else "0"
                elif form_key in request.form:
                    val = request.form.get(form_key, "").strip()
                    if secret and not val:
                        continue                      # blank secret = keep the saved one
                else:
                    continue
                if val != get_setting(key):
                    set_setting(key, val)
                    changed.append(key)
            if changed:
                log_event(c, None, "settings", "Changed: " + ", ".join(changed), "admin")
            flash("Settings saved." if changed else "Nothing changed.", "ok")
        elif act in ("test_email", "test_whatsapp"):
            s = all_settings(c)
            try:
                if act == "test_email":
                    send_email(c, s["studio_email"], "Test email from your Studio Etara admin", "This is a test. Your email alerts are working.")
                else:
                    send_whatsapp(c, "Test message from your Studio Etara admin. WhatsApp alerts are working.", "Test message from Studio Etara admin")
                log_event(c, None, "test", "%s ok" % act, "admin")
                flash("Test sent. Check your %s." % ("inbox" if act == "test_email" else "WhatsApp"), "ok")
            except Skipped as e:
                flash("Not sent: %s" % e, "warn")
            except Exception as e:
                log_event(c, None, "test", "%s failed: %s" % (act, str(e)[:300]), "admin")
                flash("Failed: %s" % str(e)[:300], "bad")
        return redirect(url_for("settings"))
    s = all_settings(c)
    saved = {k: bool(s[k]) for k, (_d, sec) in SETTINGS.items() if sec}
    return render_template("settings.html", s=s, saved=saved, dry=DRY_RUN)


@app.get("/admin/export.csv")
@admin_required
def export_csv():
    c = db()
    rows = c.execute("SELECT * FROM enquiries ORDER BY id").fetchall()
    out = io.StringIO()
    w = csv.writer(out)
    labels = [l for _, l in FIELDS]
    w.writerow(["Reference", "Received (UTC)", "Status", "Name", "Phone", "Email"] + labels)
    for r in rows:
        p = json.loads(r["payload"])
        d = dict(describe(p))
        w.writerow([r["ref"], r["created_at"], r["status"], r["name"], r["phone"], r["email"]] + [d.get(l, "") for l in labels])
    log_event(c, None, "export", "CSV export (%d rows)" % len(rows), "admin")
    return Response(out.getvalue(), mimetype="text/csv", headers={"Content-Disposition": "attachment; filename=studio-etara-enquiries.csv"})


@app.errorhandler(400)
def bad_request(e):
    return render_template("error.html", code=400, msg=getattr(e, "description", "Bad request")), 400


@app.errorhandler(404)
def not_found(e):
    if request.path.startswith("/api/"):
        return jsonify(ok=False, error="Not found"), 404
    return render_template("error.html", code=404, msg="That page does not exist."), 404


init_db()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=os.environ.get("FLASK_DEBUG") == "1")
