# bdl-app

Frontend (installable web app) for the Bobby Dental Lab portal.
Public repo: **code only** — no patient data, prices or passwords. Data lives in Google Sheets / Drive.

## Phase 0 tests
- `t1/` — install as app + Face ID / fingerprint lock (WebAuthn)
- `t2/` — Google login → Apps Script checks the login
- `t3/` — big file upload straight to the lab Google Drive (resumable, 8 MB pieces)
- `t4/` — push notifications (Firebase Cloud Messaging, sent by Apps Script)
- `install/` — SOP: how doctors / staff install the app (English `index.html` + Bahasa Melayu `bm.html`, each with a PDF)
