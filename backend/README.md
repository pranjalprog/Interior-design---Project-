# Studio Etara backend (Flask)

Receives the "Start a project" form, saves it to `backend/inquiries.jsonl`, emails a confirmation copy to the client and a notification to the studio.

## Run
1. `cd backend`
2. `pip install -r requirements.txt`
3. Copy `.env.example` to `.env` and fill in the SMTP details (Gmail: turn on 2-step verification, then create an App Password and use it as SMTP_PASSWORD).
4. `python app.py`
5. Open http://127.0.0.1:5000 (the same server serves the website and `/api/inquiries`).

## Notes
- `STUDIO_EMAIL` receives a copy of every brief and is the Reply-To address in the client's email.
- `MAIL_DRY_RUN=1` prints emails in the terminal instead of sending them.
- If the website is opened with Live Server instead, set `apiBaseUrl` in `assets/js/config.js` to `http://127.0.0.1:5000/api` and set `CORS_ORIGINS=http://127.0.0.1:5500` in `.env`.
- Studio phone and Instagram in the email footer come from `data/site.json`.
- Production: run with `gunicorn -w 2 app:app` behind HTTPS.
