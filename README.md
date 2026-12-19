<div align="center">
  <img src="public/bvm-logo.svg" alt="Bildung und Verständigung Mittelhessen e.V." width="420" />

  <h1>bvm-ev.de</h1>
  <p>
    Offizielle Website von <strong>Bildung und Verständigung Mittelhessen e.V. (BVM e.V.)</strong> –
    Plattform für Integration, Dialog, Community, Jugend und Menschenrechte in Mittelhessen
    (Gießen &amp; Wetzlar).
  </p>

  <p>
    <a href="https://bvm-ev.de">🌐 bvm-ev.de</a>
  </p>
</div>

---

## ✨ Funktionen & Seiten im Überblick

### Startseite (`/`)
- **Aktuelles-Header-Slider (`AktuellesTeaser` → `HomeAktuellesHeader`)** – Automatisch wechselnder Teaser mit den neuesten **3 Vereins-News**, **6 kommenden/aktuellen Events** (inkl. Countdown-Badge) und **3 Partner-Blogbeiträgen**.
- **Live-NewsTicker (`NewsTicker`)** – Durchlaufendes Banner für bevorstehende Veranstaltungen und aktuelle Meldungen (beim Überfahren pausierbar).
- **Wirkung & Netzwerk (`Hero`, `Impact`, `About`, `CommunityPulse`, `Partners`)** – Vorstellung des Vereins, Wirkungskennzahlen, Partnernetzwerk und direkte Einstiege in alle Programme.
- **Event- & Blog-Vorschau (`Events`, `Blog`)** – Direkte Vorschauen auf aktuelle Termine und Artikel.
- **Newsletter & Quartalsbericht (`Newsletter`)** – DSGVO-konforme Anmeldung per Double-Opt-In über die externe BVM Newsletter API (`https://bvm-newsletter-api.onrender.com`). Der PDF-Download nutzt eine 3-stufige Fallback-Kette:
  1. Statisches `/newsletter-latest.pdf` (schneller Abruf ohne Render-Cold-Start)
  2. Live-Abruf von `${VITE_NEWSLETTER_API}/api/newsletter/download` (20 s Timeout)
  3. Statischer Fallback `/assets/pdf/newsletter-latest.pdf`

### Navigation & Mobile UX (`Navbar`)
- **Desktop-Navigation** – Dropdown für alle vier Plattformen (*Jugend*, *Dialog*, *Integration*, *JusticeSquare*), Schnelllinks, hervorgehobene CTAs (*Newsletter*, *Mitmachen*) und `PWAInstallButton`.
- **Optimiertes mobiles Menü** – Safe-Area-aware (`env(safe-area-inset-top/bottom)`), viewport-begrenzt scrollbar (`max-h-[calc(100dvh-4.25rem-env(safe-area-inset-top))]`), mit **Newsletter** und **Mitmachen** direkt nebeneinander oben im Drawer, kompakten 2-Spalten-Grids, automatischem Schließen bei Routenwechsel und integriertem App-Installationsbutton.

### Plattformen & Themenschwerpunkte
- **Jugend (`/jugend`)** – Mentoring, Dialog- & Spielabende, Stadttouren, Museumsbesuche, Ferienprogramme und Freizeitaktivitäten.
- **Dialog (`/dialog`)** – Interkulturelle & interreligiöse Begegnungsformate wie Sprachcafés, Tandem-Programme und internationale Spieleabende.
- **Integration (`/integration`)** – Unterstützung bei Wohnungssuche, Behördenbegleitung, Sprachförderung, schulischer Teilhabe sowie Job & Karriere.
- **JusticeSquare (`/justicesquare` / `/justice-square`)** – Informations- und Dokumentationsplattform zu Menschenrechten, Freiheit und Gerechtigkeit:
  - **News** (kuratierte & RSS-aggregierte Meldungen, nach Quelle & Kategorie filterbar)
  - **Berichte** (internationale Menschenrechtsreports)
  - **Interaktive Infografiken (`InteractiveChart`)**
  - **Multimedia, Link-Verzeichnis & Redaktionelle Leitlinien**

### Aktuelles, Veranstaltungen & Blog
- **Aktuelles (`/aktuelles`)** – Vereinsportal mit 3D-Karten (`Card3D`), Foto- & Video-Galerien (`NewsPhotoGallery`), Deep-Linking (`#news-...` / `?news=...`), Share-Buttons und Event-Countdowns.
- **Veranstaltungen (`/events`, `/events/:eventId`)** – Kategorisiert in *Festive Events*, *Community Days*, *Youth & Education* und *Interreligiöser Austausch* (interne Datenkategorien: `KULTUR`, `SOZIALES`, `JUGEND`, `DIALOG`). Features:
  - Globaler & kartenbezogener **Deutsch/Türkisch-Sprachumschalter** (`EventLanguageToggle`, `?lang=de|tr` + gespeicherte Präferenz)
  - **Zoombare Event-Flyer/Plakate** (`posterImage`-Modal mit `Escape`-Schließfunktion)
  - **Partner-Logo-Karten** (`partnerLogos`) und optionale externe Info-/Ticket-Links (`externalInfoUrl`, `ticketLink`)
  - Countdown-Badges (`EventCountdownBadge`) und direkte Event-Anmeldung über Formspree (`useForm('xbdpbjkb')`)
- **Blog & Partner-News (`/blog`, `/blog/:blogId`)** – Aggregierte Partnerbeiträge mit Suche und Kategoriefiltern (*Integration*, *Dialog*, *Community*, *Jugend*).

### Engagement, Karriere, Vereinsberichte & Rechtliches
- **Mitmachen (`/mitmachen`)** – Mitgliedsanträge für *Ordentliche Mitglieder* und *Fördermitglieder* via eingebettetem Jotform-Formular.
- **Spenden (`/spenden`)** – Spendenformular über Formspree (`https://formspree.io/f/xwvzlvrp`), abgesichert durch `FormShield`.
- **Karriere (`/karriere`)** – Offene Stellen und Engagementmöglichkeiten beim Verein.
- **Tätigkeitsbericht (`/taetigkeitsbericht`)** – Mehrstufiger Wizard mit Foto-/Beleg-Upload, automatischer Einnahmen-/Ausgaben-Saldierung, clientseitiger **PDF-Erzeugung (`jsPDF`)**, Übermittlung an Google Apps Script sowie geschütztem Admin-Bereich (Google Sign-In via Firebase oder BVM-Zugangscode) zur Pflege von `taetigkeitsberichtGasUrl`, `contactGasUrl` und `googleSpreadsheetUrl`.
- **Kontaktformular (`Footer`) mit automatischem Plattform-Routing** – Wählt der Absender Standort (*Gießen* / *Wetzlar*) und Anfragetyp, wird die Nachricht automatisch an das zuständige Postfach geroutet:
  - **Jugend** (Gießen & Wetzlar) → `jugend@bvm-ev.de`
  - **Integration** (Gießen & Wetzlar) → `integration@bvm-ev.de`
  - **Dialog (Gießen)** → `dialog.giessen@bvm-ev.de`
  - **Dialog (Wetzlar)** → `dialog.wetzlar@bvm-ev.de`
  - **Sonstige Anfragen** (*Allgemeine Frage*, *Mitgliedschaft*, *Unterstützung*, *Veranstaltungsanfrage*) → `giessen@bvm-ev.de` bzw. `wetzlar@bvm-ev.de`
  - Der Versand erfolgt über Google Apps Script (`contactGasUrl`); solange noch kein Skript hinterlegt ist, bietet das Formular direkte Ein-Klick-Buttons für **Gmail Web** und **E-Mail-App (`mailto:`)**.
- **Newsletter-Statusrouten** – `/abo-bestaetigt`, `/newsletter/confirm`, `/confirm`, `/api/newsletter/confirm`, `/api/newsletter/unsubscribe`, `/unsubscribe`.
- **Rechtliches & Datenschutz** – Eigene Seiten und Modals für `/impressum`, `/datenschutz` (`/privacy`), `/satzung` und `/spendenbescheinigung` sowie ein DSGVO-Cookie-Einstellungsmodal (`CookieSettingsModal` + schwebender `CookieFingerprintButton`).

### PWA, Sicherheit & Server
- **Progressive Web App (`vite-plugin-pwa`)** – Automatische Service-Worker-Aktualisierung (`registerType: 'autoUpdate'`), Manifest (`public/manifest.webmanifest`), Workbox-Precaching, `CacheFirst` für Google Fonts, `NetworkFirst` für `/data/*.json`, `navigateFallbackDenylist` für `/api/` und `.pdf`. UI-Unterstützung durch `PWAInstallButton` (inkl. iOS-Installationsanleitung) und `OfflineIndicator` (`usePWAInstall`, `useOnlineStatus`).
- **Formular- & Missbrauchsschutz (`FormShield`)** – Kombiniert Cloudflare Turnstile (automatischer Wechsel zwischen Produktions-Key auf `bvm-ev.de`/`localhost` und Test-Key auf Preview-Domains), Honeypot-Feld, Validierung (`formValidation.ts`) und serverseitige Prüfung in `scripts/apps-script/doPost.gs`.
- **Express-Server (`server.ts`)** – Läuft in Entwicklung (Vite-Middleware) und Produktion (`dist/server.cjs`) auf Port `3000` mit:
  - `helmet` (CSP, `frameguard: sameorigin`, `crossOriginOpenerPolicy: same-origin-allow-popups`, `crossOriginResourcePolicy: cross-origin`)
  - Rate-Limiting (`express-rate-limit`) auf `/api/*` (300 Anfragen / 15 Min. pro IP)
  - SSRF-abgesichertem Apps-Script-Proxy (`POST /api/proxy-apps-script`, strikt auf `https://script.google.com/macros/s/*/exec` beschränkt)
  - Firestore-REST-Endpunkten (`GET/POST /api/survey-settings/config`)
  - 3-stufigem Client-Versand (`src/lib/appsScriptProxy.ts`): Express-Proxy → direkter `no-cors`-Fetch → verstecktes HTML-Formular/Iframe als CSP-Fallback.

---

## 🛠️ Tech-Stack

- **Frontend:** React 19, TypeScript (~7), Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router (`react-router` / `react-router-dom`), Motion, Lucide Icons
- **PWA:** `vite-plugin-pwa` (Workbox)
- **Formulare, PDF & Auth:** `@formspree/react`, `@emailjs/browser`, `jsPDF`, `pdf-lib`, Firebase (`auth` & `firestore`), Cloudflare Turnstile
- **Server / Build:** Node.js 22+, Express 5, `helmet`, `express-rate-limit`, `dotenv`, `tsx`, `esbuild`
- **Feed-Skripte (Python 3.11):** `feedparser`, `beautifulsoup4`, `lxml`, `langdetect`, `playwright` (siehe `scripts/requirements.txt`; das optionale Legacy-Skript `generate_pdf.py` nutzt zusätzlich `fpdf2` / `google-genai`)

---

## 🗂️ Projekt-Struktur

```text
.
├── .github/
│   ├── dependabot.yml                    # Wöchentliche npm- & Actions-Updates (inkl. React-Gruppe)
│   └── workflows/
│       ├── deploy.yml                    # Build & Deploy auf GitHub Pages (gh-pages)
│       ├── update-feeds.yml              # Partner-Feeds (latest_updates.json) abrufen & PR/Pages
│       ├── justice-feeds-news.yml        # Manueller Abruf der JusticeSquare-RSS-News
│       ├── newsletter-pdf.yml            # Manueller PDF-Sync vom Render-Backend
│       └── codeql.yml                    # Automatische CodeQL-Sicherheitsanalyse
├── scripts/
│   ├── apps-script/doPost.gs             # Google Apps Script Handler inkl. Turnstile-Prüfung
│   ├── fetch_feeds.py                    # Partner-RSS-Parser + Playwright-Scraper (House of One)
│   ├── build_aktuelles_feeds.py          # Optionales Build-Skript für aktuelles_feeds.json
│   ├── fetch_justice_feeds.py            # Aggregiert & filtert JusticeSquare-RSS-Feeds
│   ├── aktuelles_seed.json               # Historische Seed-Basis für Vereins-News
│   ├── justice_seed.json                 # Kuratierte Reports, Infografiken & Multimedia
│   └── requirements.txt                  # Python-Abhängigkeiten
├── public/
│   ├── assets/                           # Bilder, Event-Flyer, Partner-Logos & Fallback-PDF
│   ├── data/                             # Zur Laufzeit geladene JSON-Feeds (news, events, blogs, …)
│   ├── newsletter-latest.pdf             # Primäre statische Newsletter-PDF-Kopie
│   ├── bvm_ev_website_content.txt        # Text-Zusammenfassung der Website-Inhalte (z. B. Video-Briefing)
│   └── bvm-logo.svg / pwa-*.png          # Marken- & PWA-Icons
├── src/
│   ├── components/                       # Navbar, Footer, Newsletter, AktuellesTeaser, FormShield, PWA …
│   │   ├── aktuelles/                    # Card3D
│   │   └── justicesquare/                # Hero, News, Reports, Infografiken, Links, Leitlinien
│   ├── data/                             # JSON-Feeds, aktuelles.ts, justiceSquare.ts, legalContents.tsx
│   ├── hooks/                            # useOnlineStatus, usePWAInstall
│   ├── lib/                              # firebase, googleAuth, turnstile, appsScriptProxy, SafeStorage …
│   ├── pages/                            # Alle 17 Seiten-Komponenten
│   └── utils/                            # date.ts, eventLocalization.ts (DE/TR)
├── firestore.rules                       # Firestore-Sicherheitsregeln (inkl. Tests)
├── server.ts                             # Express-Server (API-Proxys, Helmet/CSP, Vite/Static)
├── vite.config.ts                        # Vite- & VitePWA-Konfiguration
├── NEWSLETTER-INTEGRATION.md             # Hinweise zur Render-Newsletter-Anbindung
└── package.json
```

---

## 🚀 Lokal entwickeln

**Voraussetzungen:** Node.js 22+ und optional Python 3.11 für die Feed-Skripte.

```bash
# 1. Node-Abhängigkeiten installieren
npm install

# 2. Entwicklungsserver starten (Express + Vite auf Port 3000)
npm run dev          # → http://localhost:3000

# 3. Typprüfung & Produktions-Build prüfen
npm run lint         # tsc --noEmit
npm run build        # Baut Frontend (dist/), kopiert 404.html & bündelt Server (dist/server.cjs)
npm start            # Startet den Produktions-Server (node dist/server.cjs)
```

Optional: Partner- oder JusticeSquare-Feeds lokal aktualisieren:

```bash
pip install -r scripts/requirements.txt
python -m playwright install --with-deps chromium   # nur für House of One erforderlich
python scripts/fetch_feeds.py
python scripts/fetch_justice_feeds.py --sections news
```

> **Hinweis zur Datenpflege:** Aktuelle Vereins-News und Events werden direkt in `src/data/*.json` und `public/data/*.json` gepflegt (`news.json`, `events.json`, `aktuelles_feeds.json`).

### Optionale Umgebungsvariablen

Ohne gesetzte Firebase-Variablen startet die App mit sicheren Standard-/Platzhalterwerten; Firestore- und Google-Sign-In-Funktionen benötigen echte `VITE_FIREBASE_*`-Werte.

| Variable | Zweck |
| --- | --- |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_DATABASE_ID` | Firebase Auth (Google Sign-In) & Cloud Firestore |
| `VITE_NEWSLETTER_API` | Basis-URL der Newsletter-API (Standard: `https://bvm-newsletter-api.onrender.com`) |
| `VITE_CONTACT_GAS_URL` | Optionale Google Apps Script Web-App-URL für das Kontaktformular im Footer |
| `VITE_TATEIGKEITSBERICHT_GAS_URL` | Optionale Google Apps Script Web-App-URL für den Tätigkeitsbericht |
| `VITE_TURNSTILE_SITE_KEY` | Optionaler Override für den Cloudflare Turnstile Site Key |
| `VITE_BASE_PATH` | Vite `base`-Pfad (wird in CI für Feature-Branches automatisch gesetzt) |
| `GEMINI_API_KEY` | Nur für das optionale Legacy-Skript `generate_pdf.py` |

---

## 🏗️ Automatisierung & Deployment (GitHub Actions)

Die Website wird über GitHub Pages (`bvm-ev.de` via `CNAME`) bereitgestellt. Redundante und veraltete Workflows (`aktuelles-feeds-monthly.yml`, `news-feed-weekly.yml`, `justice-feeds-monthly.yml`, `newsletter-pdf.yaml`, `pdf-generation.yaml`) wurden entfernt, damit geschützte Branches nicht mehr mit veralteten Bot-PRs überflutet werden:

| Workflow | Trigger | Aufgabe |
| --- | --- | --- |
| `deploy.yml` | Push auf `main` & `design/**`, manuell | Baut das statische Frontend (`VITE_FIREBASE_*` aus Secrets/Variables), erzeugt `404.html` & `CNAME` und deployt auf den Branch `gh-pages`. |
| `update-feeds.yml` | Wöchentlich Mo 05:00 UTC, manuell | Ruft Partner-Feeds über `scripts/fetch_feeds.py` ab, pflegt den PR `automated-feed-update` und führt zusätzlich einen Pages-Deploy-Schritt (`actions/deploy-pages@v5`) aus. |
| `justice-feeds-news.yml` | **Manuell** (`workflow_dispatch`) | Holt bei Bedarf frische JusticeSquare-RSS-Meldungen (`fetch_justice_feeds.py --sections news`) und synchronisiert `public/data/justice_feeds.json` & `src/data/justice_feeds.json` (mit PR-Fallback bei geschütztem `main`). |
| `newsletter-pdf.yml` | **Manuell** (`workflow_dispatch`) | Ruft über das Secret `NEWSLETTER_API` (`https://bvm-newsletter-api.onrender.com`) eine neue Ausgabe ab, aktualisiert beide statischen PDF-Dateien (`public/newsletter-latest.pdf` & `public/assets/pdf/newsletter-latest.pdf`) und versendet optional an Abonnenten (`send_mails` / `NEWSLETTER_SEND`). Ein monatlicher Cron-Trigger ist im Workflow auskommentiert verfügbar. |
| `codeql.yml` | Push/PR auf `main`, Sa 17:35 UTC, manuell | CodeQL-Sicherheitsanalyse für `actions`, `javascript-typescript` und `python`. |

> **Newsletter-Backend:** Die Quartals-Newsletter-Erzeugung und der Double-Opt-In-Versand laufen im separaten Repository [`bvmevgiessen/bvm-newsletter-api`](https://github.com/bvmevgiessen/bvm-newsletter-api) auf Render. Details siehe [`NEWSLETTER-INTEGRATION.md`](NEWSLETTER-INTEGRATION.md).

---

## 🤝 Aggregierte Feed-Quellen

### Partner-Feeds (`scripts/fetch_feeds.py`)
Nur deutschsprachige Beiträge werden übernommen (Filterung über `langdetect`); die Zuweisung zu *Integration · Dialog · Community · Jugend* erfolgt über Keyword-Scoring.

| Quelle | Typ | Hinweis |
| --- | --- | --- |
| [sdub.de](https://sdub.de) | RSS | Stiftung Dialog und Bildung |
| [fidev.org](https://www.fidev.org) | RSS (Wix) | Forum für Interkulturellen Dialog |
| [bddi.org](https://bddi.org) | RSS | Bund Deutscher Dialog Institutionen |
| [timetohelp.eu](https://timetohelp.eu) | RSS *(DE-Filter)* | Time to Help e.V. |
| [afsv.org](https://afsv.org) | RSS *(DE-Filter)* | Alliance for Shared Values |
| [jwf.org](https://jwf.org) | RSS *(DE-Filter)* | Journalists and Writers Foundation |
| [house-of-one.org](https://house-of-one.org) | HTML-Scrape (Playwright) | Stiftung House of One |

### JusticeSquare-Quellen (`scripts/fetch_justice_feeds.py`)
- **Exil-Medien:** Stockholm Center for Freedom, International Journalists (IJA), TR724, Bold Medya, Zaman Amerika, Zaman Australia, Turkish Minute
- **Internationale Medien:** The Guardian, BBC News, Al Jazeera, Deutsche Welle

---

## 📍 Kontakt & Lizenz

- **Standort Gießen:** Siemensstr. 18, 35394 Gießen · [giessen@bvm-ev.de](mailto:giessen@bvm-ev.de)
- **Standort Wetzlar:** Bahnhofstr. 22, 35576 Wetzlar · [wetzlar@bvm-ev.de](mailto:wetzlar@bvm-ev.de)
- **Fachbereiche & Plattformen:**
  - **Integration:** [integration@bvm-ev.de](mailto:integration@bvm-ev.de)
  - **Jugend:** [jugend@bvm-ev.de](mailto:jugend@bvm-ev.de)
  - **Dialog Gießen:** [dialog.giessen@bvm-ev.de](mailto:dialog.giessen@bvm-ev.de)
  - **Dialog Wetzlar:** [dialog.wetzlar@bvm-ev.de](mailto:dialog.wetzlar@bvm-ev.de)

© Bildung und Verständigung Mittelhessen e.V. – Inhalt unter Vorbehalt aller Rechte.
