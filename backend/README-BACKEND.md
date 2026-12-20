# Studio Etara backend (enquiries, alerts, admin panel)

Jab bhi koi website par form bhare, ye backend:
1. enquiry ko **save** karta hai (reference number: `ETR-2026-0001`)
2. **studio ko email** bhejta hai (saari details ke saath)
3. **studio ko WhatsApp** message bhejta hai
4. **client ko confirmation email** bhejta hai (us email par jo usne form me likhi)
5. admin panel me dikhata hai: status tracking, notes, poori history, settings

Koi aur service (database server, Redis…) nahi chahiye. Python + SQLite file kaafi hai.

> **Purana backend:** is project ke zip me pehle se ek chhota backend tha (form ko file me save karna + email). Wo `backend/legacy/` me jas ka tas rakha hai. Naya backend usi ki jagah leta hai aur uske `.env` ke naam (`SMTP_HOST`, `SMTP_PASSWORD`, `STUDIO_EMAIL`…) bhi samajhta hai.
> **Ek hi server par sab:** `python app.py` website, form API aur admin teeno ek saath chalata hai (`http://localhost:5000` = website, `/admin` = admin). Is mode me `config.js` me `backendUrl: "same-origin"` likho. Website Netlify par rakhni ho to `SERVE_SITE=0` rakho aur `backendUrl` me backend ka poora address likho.

---

## 1. Pehle apne computer par chala ke dekho (2 minute)

```
cd backend
pip install -r requirements.txt
ETARA_DRY_RUN=1 ADMIN_PASSWORD=mypassword123 python app.py      # Windows: set ETARA_DRY_RUN=1  &  set ADMIN_PASSWORD=mypassword123  &  python app.py
```
- Admin: http://localhost:5000/admin  (password: `mypassword123`)
- `ETARA_DRY_RUN=1` ka matlab: email/WhatsApp **bheje nahi jate, sirf history me likhe jate hain**. Safe testing ke liye.
- Website ko is backend se jodne ke liye `assets/js/config.js` me: `backendUrl: "http://localhost:5000"`
  (website ko Live Server se kholo). Form bharo, phir admin me enquiry dikhegi.

## 2. Internet par daalna (taaki sab jagah chale)

> **Short version for Studio Etara:** root folder ki `BACKEND-SETUP-STEPS.md` dekho (values pehle se bhari, Render Blueprint ready).

Backend ko aisi hosting chahiye jo **Python chalaye**. Netlify sirf website (static) ke liye hai, backend iske liye alag lagega.

**Render.com (recommended):**
1. `backend` folder ko GitHub par daalo (ya poora project).
2. Render → New → **Web Service** → apna repo chuno, Root directory: `backend`.
3. Build: `pip install -r requirements.txt` · Start: `gunicorn app:app --workers 2 --threads 4 --timeout 60`
4. Environment me ye 3 daalo: `ADMIN_PASSWORD` (apna password), `SECRET_KEY` (koi lamba random text), `COOKIE_SECURE` = `1`.
5. **Disk lagao** (Disks → Add disk, mount path `/var/data`) aur env me `DATA_DIR` = `/var/data`.
   ⚠ **Bina disk ke database har deploy/restart par khali ho jata hai** (free plan me disk nahi milti). Asli use ke liye disk (paid) lo, ya Railway (volume) / VPS use karo.
6. Deploy hone par link milega, jaise `https://etara-backend.onrender.com`.

**Website ko jodo:** `assets/js/config.js` me
```js
backendUrl: "https://etara-backend.onrender.com",
```
Phir website ko dobara deploy karo (Netlify me folder dobara drag karo). Footer me "Studio login" link apne aap aa jayega.

Admin panel me **Settings → "Websites allowed to send enquiries"** me apni website ka address daal do (jaise `https://studioetara.netlify.app`), taaki koi aur site aapke backend par form na bheje.

## 3. Settings bharo (admin → Settings)

### Email (studio ko alert + client ko confirmation)
Gmail ke liye:
1. Google Account → Security → **2-Step Verification** on karo.
2. Security → **App passwords** → ek banao (16 akshar).
3. Settings me: SMTP server `smtp.gmail.com`, port `587`, Security `starttls`, username = aapka Gmail, password = **wo App password** (normal password nahi), Studio email = jahan alert chahiye.
4. Save karo → **Send test email**.

### WhatsApp (studio ke number par alert)
Teen tareeke, aasaan se mushkil:
- **CallMeBot (free, 2 minute):** studio ke phone se WhatsApp par `+34 644 51 95 23` ko message bhejo: `I allow callmebot to send me messages`. Wo ek **API key** bhejega. Settings → WhatsApp → "CallMeBot", number (country code ke saath, jaise `919876543210`) aur API key daalo → **Send test WhatsApp**. (Ye personal use ke liye hai, third-party free service hai. Bahut zyada traffic ya pakki guarantee chahiye to neeche wale options lo.)
- **WhatsApp Cloud API (Meta, official):** Meta for Developers me business app banao, WhatsApp product jodo, **Access token** aur **Phone number ID** Settings me daalo. Meta ke niyam: aap kisi ko tab tak seedha message nahi bhej sakte jab tak wo pichle 24 ghante me aapko message na kare, isliye **approved template** chahiye. Template banao jisme body me ek variable `{{1}}` ho, aur uska naam Settings me "Template name" me likho. Wo variable me enquiry ka summary jayega.
- **Twilio:** Account SID, Auth token aur WhatsApp sender number Settings me daalo.

Alert na pahunche to bhi enquiry **save ho jati hai**. Admin me har enquiry par dikhta hai ki email/WhatsApp gaya ya fail hua (aur kyun), aur **Resend** button se dobara bhej sakte ho.

## 4. Admin panel kya kya deta hai

- **Dashboard:** kitni enquiry aayi (aaj, 7 din, status ke hisaab se), pichle 2 din ki fail hui alerts.
- **Enquiries:** search (naam, phone, email, city, reference), status filter, WhatsApp button, CSV export.
- **Enquiry page:** poori brief, Call/WhatsApp/Email buttons, **status** badlo (New → Contacted → Meeting → Proposal sent → Confirmed → In progress → Completed / On hold / Lost), **notes** likho, poori **timeline**, alerts ka status, Resend, Delete.
- **History:** sab kuch ek jagah: nayi enquiry, bheji gayi alerts, status changes, notes, login, settings changes.
- **Settings:** studio email/WhatsApp/SMTP, test buttons, password badalna.

## 5. Suraksha (zaroori baatein)

- `ADMIN_PASSWORD` lamba rakho. Galat password 6 baar par 10 minute ke liye rok diya jata hai.
- Website par **https** zaroori hai (`COOKIE_SECURE=1`). Render/Netlify me https apne aap hota hai.
- Passwords/API keys database me save hote hain. Database file (`data/etara.db`) kisi ko mat do, aur GitHub par mat daalo (`.gitignore` me hai).
- Form me spam-bot rokne ke liye hidden field, aur ek IP se 10 minute me 6 se zyada enquiry par rok hai.
- Enquiry me logon ka personal data hota hai (naam, phone, email). Delete button se kisi ki enquiry hamesha ke liye hata sakte ho.

## 6. Test kaise chalayein
`ETARA_DRY_RUN=1 ETARA_SYNC_NOTIFY=1 python -m pytest` jaisa kuch nahi chahiye: bas server chalao aur website ka form ek baar bharo.
