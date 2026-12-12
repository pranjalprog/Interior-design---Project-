import json
import os
import smtplib
import ssl
from email.message import EmailMessage
from email.utils import formataddr, make_msgid, formatdate
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

FIELD_LABELS = [
    ("projectType", "Project type"),
    ("space", "Space"),
    ("city", "City"),
    ("size", "Approx. size"),
    ("budget", "Budget"),
    ("timeline", "Timeline"),
    ("materials", "Materials & furnishings"),
    ("name", "Name"),
    ("phone", "Phone"),
    ("email", "Email"),
    ("message", "Anything else"),
]

CREAM = "#eae3d9"
OFFWHITE = "#f3eee7"
TERRACOTTA = "#8a4a3a"
INK = "#2a2523"
MUTED = "#6f655e"
LINE = "#d9d0c3"
SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif"
SANS = "Inter, 'Helvetica Neue', Arial, sans-serif"
MONO = "'Space Mono', 'Courier New', monospace"


def studio_info():
    info = {"name": os.getenv("MAIL_FROM_NAME", "Studio Etara"), "phone": "", "city": "Bhilwara, Rajasthan",
            "instagram": "@studio.etara", "instagramUrl": "https://www.instagram.com/studio.etara", "tagline": "The art of subtle living."}
    try:
        site = json.loads((ROOT / "data" / "site.json").read_text(encoding="utf-8"))
        for key in ("phone", "instagram", "instagramUrl", "tagline"):
            value = site.get(key)
            if value and value != "To be added":
                info[key] = value
    except (OSError, ValueError):
        pass
    info["email"] = os.getenv("STUDIO_EMAIL", "")
    return info


def rows_from(data):
    rows = []
    for key, label in FIELD_LABELS:
        if key == "materials":
            rows.append((label, "Included" if data.get("includeMaterials") else "Not included"))
            continue
        value = str(data.get(key, "")).strip()
        if value:
            rows.append((label, value))
    return rows


def _table(rows):
    cells = []
    for label, value in rows:
        cells.append(
            '<tr>'
            f'<td style="padding:14px 0;border-top:1px solid {LINE};width:38%;vertical-align:top;font-family:{MONO};font-size:11px;letter-spacing:1.6px;text-transform:uppercase;color:{MUTED};">{escape(label)}</td>'
            f'<td style="padding:14px 0;border-top:1px solid {LINE};vertical-align:top;font-family:{SANS};font-size:15px;line-height:1.6;color:{INK};">{escape(value).replace(chr(10), "<br>")}</td>'
            '</tr>'
        )
    return f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">{"".join(cells)}</table>'


def _shell(preheader, eyebrow, heading_html, body_html, studio):
    contact = []
    if studio["phone"]:
        contact.append(escape(studio["phone"]))
    if studio["email"]:
        contact.append(f'<a href="mailto:{escape(studio["email"])}" style="color:{TERRACOTTA};text-decoration:none;">{escape(studio["email"])}</a>')
    contact.append(f'<a href="{escape(studio["instagramUrl"])}" style="color:{TERRACOTTA};text-decoration:none;">{escape(studio["instagram"])}</a>')
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{escape(studio["name"])}</title></head>
<body style="margin:0;padding:0;background:{CREAM};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">{escape(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{CREAM};"><tr><td align="center" style="padding:32px 14px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:{OFFWHITE};border-collapse:collapse;">
<tr><td style="background:{TERRACOTTA};height:4px;line-height:4px;font-size:0;">&nbsp;</td></tr>
<tr><td style="padding:40px 40px 8px 40px;">
<p style="margin:0 0 28px 0;font-family:{SERIF};font-size:22px;letter-spacing:5px;text-transform:uppercase;color:{INK};">{escape(studio["name"])}</p>
<p style="margin:0 0 14px 0;font-family:{MONO};font-size:11px;letter-spacing:2.4px;text-transform:uppercase;color:{MUTED};">{escape(eyebrow)}</p>
<h1 style="margin:0;font-family:{SERIF};font-weight:400;font-size:38px;line-height:1.1;color:{INK};">{heading_html}</h1>
</td></tr>
<tr><td style="padding:24px 40px 40px 40px;">{body_html}</td></tr>
<tr><td style="padding:24px 40px 32px 40px;background:{CREAM};">
<p style="margin:0 0 6px 0;font-family:{SERIF};font-style:italic;font-size:18px;color:{INK};">{escape(studio["tagline"])}</p>
<p style="margin:0;font-family:{SANS};font-size:12px;line-height:1.7;color:{MUTED};">{escape(studio["name"])} &middot; Architecture &amp; Interiors &middot; {escape(studio["city"])}<br>{" &middot; ".join(contact)}</p>
</td></tr>
</table></td></tr></table></body></html>'''


def client_email(data, studio):
    first = data["name"].split()[0] if data["name"].split() else data["name"]
    rows = rows_from(data)
    body = (
        f'<p style="margin:0 0 22px 0;font-family:{SANS};font-size:15px;line-height:1.75;color:{INK};">Dear {escape(first)},</p>'
        f'<p style="margin:0 0 28px 0;font-family:{SANS};font-size:15px;line-height:1.75;color:{INK};">Thank you for sharing your project with {escape(studio["name"])}. '
        'We have received your brief and a member of our team will contact you shortly to discuss your space. Here is a copy of what you sent us:</p>'
        + _table(rows) +
        f'<p style="margin:32px 0 0 0;font-family:{SANS};font-size:15px;line-height:1.75;color:{INK};">If anything needs correcting, simply reply to this email.</p>'
        f'<p style="margin:24px 0 0 0;font-family:{SANS};font-size:15px;line-height:1.75;color:{INK};">Warm regards,<br>Team {escape(studio["name"])}</p>'
    )
    html = _shell("We have received your project brief.", "Project brief received",
                  f'Thank you, <em style="color:{TERRACOTTA};">{escape(first)}.</em>', body, studio)

    lines = [f"Dear {first},", "",
             f"Thank you for sharing your project with {studio['name']}. We have received your brief and a member of our team will contact you shortly.",
             "", "A copy of what you sent us:", ""]
    lines += [f"{label}: {value}" for label, value in rows]
    lines += ["", "If anything needs correcting, simply reply to this email.", "", "Warm regards,", f"Team {studio['name']}"]
    contact = [x for x in (studio["phone"], studio["email"], studio["instagram"]) if x]
    lines += ["", f"{studio['name']} | {studio['city']}", " | ".join(contact)]
    return f"Your project brief | {studio['name']}", "\n".join(lines), html


def studio_email(data, studio):
    rows = rows_from(data)
    body = (
        f'<p style="margin:0 0 24px 0;font-family:{SANS};font-size:15px;line-height:1.75;color:{INK};">A new brief just came in through the website. Reply to this email to answer {escape(data["name"])} directly.</p>'
        + _table(rows)
    )
    html = _shell(f"New brief from {data['name']}", "New project brief",
                  f'{escape(data["name"])} <em style="color:{TERRACOTTA};">wants to talk.</em>', body, studio)
    text = "\n".join(["New project brief from the website", ""] + [f"{label}: {value}" for label, value in rows])
    return f"New project brief: {data['name']} ({data.get('city') or 'city not given'})", text, html


def build(subject, text, html, sender, to, reply_to=None):
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = sender
    msg["To"] = to
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid(domain=sender.rsplit("@", 1)[-1].rstrip(">") or "localhost")
    if reply_to:
        msg["Reply-To"] = reply_to
    msg.set_content(text)
    msg.add_alternative(html, subtype="html")
    return msg


def deliver(m):
    if os.getenv("MAIL_DRY_RUN") == "1":
        print(f"[dry-run] To: {m['To']} | Subject: {m['Subject']}\n{m.get_body(('plain',)).get_content()}\n")
        return
    host = os.getenv("SMTP_HOST", "")
    if not host:
        raise RuntimeError("SMTP_HOST is not configured")
    port = int(os.getenv("SMTP_PORT", "587"))
    security = os.getenv("SMTP_SECURITY", "starttls").lower()
    user = os.getenv("SMTP_USER", "")
    password = os.getenv("SMTP_PASSWORD", "")
    ctx = ssl.create_default_context()
    smtp = smtplib.SMTP_SSL(host, port, timeout=20, context=ctx) if security == "ssl" else smtplib.SMTP(host, port, timeout=20)
    with smtp as s:
        if security == "starttls":
            s.starttls(context=ctx)
        if user:
            s.login(user, password)
        s.send_message(m)


def sender_address():
    return formataddr((os.getenv("MAIL_FROM_NAME", "Studio Etara"), os.getenv("MAIL_FROM") or os.getenv("SMTP_USER", "")))
