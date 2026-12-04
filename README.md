<div align="center">
  <img src="public/bvm-logo.png" alt="Bildung und Verständigung Mittelhessen e.V." width="420" />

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
- **Aktuelles-Header-Slider (`HomeAktuellesHeader`)** – Automatischer 5-Sekunden-Karussell-Teaser mit den jeweils neuesten Vereins-News, kommenden Events (inkl. Countdown-Badge) und Partner-Blogbeiträgen.
- **Live-NewsTicker (`NewsTicker`)** – Durchlaufendes Banner für bevorstehende Veranstaltungen und aktuelle Blog-Posts (beim Überfahren pausierbar, barrierefrei umgesetzt).
- **Wirkung & Netzwerk (`Hero`, `Impact`, `About`, `CommunityPulse`, `Partners`)** – Vorstellung des Vereins, Wirkungskennzahlen, Partnernetzwerk in Deutschland und international sowie direkte Einstiege in alle Programme.
- **Event- & Blog-Vorschau (`Events`, `Blog`)** – Direkte Vorschauen auf kommende Termine und aktuelle Artikel.
- **Newsletter & Quartalsbericht (`Newsletter`)** – DSGVO-konforme Anmeldung per Double-Opt-In über die BVM Newsletter API sowie Direkt-Download des aktuellen Quartals-PDFs (mit statischem Fallback unter `public/assets/pdf/newsletter-latest.pdf`).

### Plattformen & Themenschwerpunkte
- **Jugend (`/jugend`)** – Angebote zu Mentoring, Dialog- & Spielabenden, Stadttouren, Museumsbesuchen, Ferienprogrammen und Freizeitaktivitäten.
- **Dialog (`/dialog`)** – Interkulturelle & interreligiöse Begegnungsformate wie Sprachcafés, Tandem-Programme und internationale Spieleabende.
- **Integration (`/integration`)** – Praktische Unterstützung bei Wohnungssuche, Behördenbegleitung, Sprachförderung, schulischer Teilhabe sowie Job & Karriere.
- **JusticeSquare (`/justicesquare` / `/justice-square`)** – Informations- und Dokumentationsplattform zu Menschenrechten, Freiheit und Gerechtigkeit mit Fokus auf die Gülen-/Hizmet-Bewegung:
  - **News** (automatisiert aus Exil- und internationalen Medien aggregiert, nach Quelle & Kategorie filterbar)
  - **Berichte** (kuratierte Reports internationaler Institutionen)
  - **Interaktive Infografiken (`InteractiveChart`)**
  - **Multimedia, Link-Verzeichnis & Redaktionelle Leitlinien**

### Aktuelles, Veranstaltungen & Blog
- **Aktuelles (`/aktuelles`)** – Interaktives Vereinsportal mit 3D-Karten (`Card3D`), Foto-Galerien (`NewsPhotoGallery`), Deep-Linking (`#news-...` bzw. `?news=...`), Share-Buttons und Event-Countdowns.
- **Veranstaltungen (`/events`, `/events/:eventId`)** – Kategorisiert nach Programmbereichen (*Festive Events*, *Community Days*, *Youth & Education*, *Interreligiöser Austausch*, *Kino & Kultur*), mit globalem und kartenbezogenem **Deutsch/Türkisch-Sprachumschalter** (`EventLanguageToggle`, `?lang=de|tr`), Countdown-Badges, direkter Event-Anmeldung (Formspree) sowie optionalen externen Ticket-Links.
- **Blog & Partner-News (`/blog`, `/blog/:blogId`)** – Täglich/wöchentlich aktualisierter Aggregator mit Volltextsuche und Kategoriefiltern (*Integration*, *Dialog*, *Community*, *Jugend*).

### Engagement, Karriere, Vereinsberichte & Rechtliches
- **Mitmachen (`/mitmachen`)** – Mitgliedsanträge für *Ordentliche Mitglieder* und *Fördermitglieder* via eingebettetem Jotform-Formular mit Spam-Schutz.
- **Spenden (`/spenden`)** – Spendenformular (SEPA-Lastschrift oder Überweisung, einmalig oder regelmäßig) via Formspree, abgesichert durch `FormShield`.
- **Karriere (`/karriere`)** – Stellenausschreibungen des Vereins (Aufgaben, Profil, Benefits, Eckdaten und Direktbewerbung).
- **Tätigkeitsbericht (`/taetigkeitsbericht`)** – Mehrstufiger Wizard (*1. Allgemeines*, *2. Finanzen*, *3. Anhänge & Freigabe/Unterschrift*, *4. Bestätigung*) mit Foto-/Beleg-Upload, automatischer Einnahmen/Ausgaben-Saldierung, clientseitiger **PDF-Erzeugung (`jsPDF`)**, Übermittlung an Google Apps Script (über `/api/proxy-apps-script` oder Direct-Fallback) sowie einem geschützten Admin-Bereich (Google Sign-In via Firebase oder BVM-Zugangscode) zur Konfiguration der Ziel-URLs.
- **Newsletter-Status (`/abo-bestaetigt`, `/newsletter/confirm`, `/confirm`, `/unsubscribe`)** – Bestätigungs-, Status- und Abmeldeseite für Double-Opt-In-Abonnements.
- **Rechtliches & Datenschutz** – Eigene Routen und Modals für `/impressum`, `/datenschutz`, `/satzung` und `/spendenbescheinigung` sowie ein DSGVO-Cookie-Einstellungsmodal (`CookieSettingsModal` inkl. schwebendem Fingerprint-Button und Firestore-Audit-Protokollierung).

### Sicherheit, Server & PWA
- **Formular- & Missbrauchsschutz (`FormShield`)** – Kombiniert Cloudflare Turnstile (Invisible Widget), Honeypot-Feld, Time-Trap, clientseitiges Rate-Limiting und Inhaltsprüfung sowie serverseitige Validierung im Google Apps Script (`scripts/apps-script/doPost.gs`).
- **Express-Server (`server.ts`)** – Läuft in Entwicklung (Vite-Middleware) und Produktion (`dist/server.cjs`) auf Port `3000` mit `helmet` (CSP, `frameguard`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`), Rate-Limiting auf `/api/*`, SSRF-abgesichertem Apps-Script-Proxy (`/api/proxy-apps-script`) und Firestore-REST-Endpunkten (`/api/survey-settings/config`).
- **PWA-Unterstützung** – Web App Manifest (`public/manifest.webmanifest`), SVG-/PNG-Icons und Open-Graph-Metadaten in `index.html`.

---

## 🛠️ Tech-Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router, Motion (`motion`), Lucide Icons
- **Formulare, PDF & Auth:** `@formspree/react`, `jsPDF`, `pdf-lib`, Firebase (`auth` & `firestore`), Cloudflare Turnstile
- **Backend / Dev- & Proxy-Server:** Node.js 22+, Express 5, `helmet`, `express-rate-limit`, `tsx`, `esbuild`
- **Feed- & PDF-Automatisierung:** Python 3.11 (`feedparser`, `beautifulsoup4`, `lxml`, `langdetect`, `playwright`, `fpdf2`, `google-genai`)

---

## 🗂️ Projekt-Struktur

```text
.
├── .github/
│   ├── dependabot.yml                    # Wöchentliche npm- & Actions-Updates (inkl. React-Gruppe)
│   └── workflows/
│       ├── deploy.yml                    # Build & Deploy auf GitHub Pages (gh-pages)
│       ├── update-feeds.yml              # Partner-Feeds (latest_updates.json) abrufen
│       ├── aktuelles-feeds-monthly.yml   # Aktuelles-Feeds bei Datenänderung & monatlich bauen
│       ├── news-feed-weekly.yml          # Wöchentliches Update der Vereins-News
│       ├── justice-feeds-news.yml        # Wöchentliche JusticeSquare-News via RSS
│       ├── justice-feeds-monthly.yml     # Monatliche JusticeSquare Reports/Infografiken/Multimedia
│       ├── newsletter-pdf.yaml / .yml    # Monatlicher Newsletter-PDF-Build über Newsletter-API
│       ├── pdf-generation.yaml           # Quartalsweiser PDF-Report (generate_pdf.py + Gemini)
│       └── codeql.yml                    # Automatische CodeQL-Sicherheitsanalyse
├── scripts/
│   ├── apps-script/doPost.gs             # Google Apps Script Handler inkl. Turnstile & Rate-Limit
│   ├── fetch_feeds.py                    # Partner-RSS-Parser + Playwright-Scraper (House of One)
│   ├── build_aktuelles_feeds.py          # Aggregiert News, Events & Blogs für /aktuelles
│   ├── fetch_justice_feeds.py            # Aggregiert & filtert JusticeSquare-Feeds
│   ├── aktuelles_seed.json               # Redaktionelle Basis für Vereins-News
│   ├── justice_seed.json                 # Kuratierte Reports, Infografiken & Multimedia
│   └── requirements.txt                  # Python-Abhängigkeiten
├── public/
│   ├── assets/                           # Bilder, Event-/News-Medien & Fallback-PDF
│   ├── data/                             # Zur Laufzeit geladene JSON-Feeds
│   ├── manifest.webmanifest              # PWA-Manifest
│   └── bvm-logo.png / bvm-icon.svg       # Marken-Assets & Icons
├── src/
│   ├── components/                       # UI-Komponenten (Navbar, Hero, Newsletter, FormShield, …)
│   │   ├── aktuelles/                    # Card3D
│   │   └── justicesquare/                # Hero, News, Reports, Infografiken, Links, Leitlinien
│   ├── data/                             # JSON-Feeds & TypeScript-Loader (events, blogs, news, …)
│   ├── lib/                              # Firebase, Google Auth, Turnstile, Apps-Script-Proxy, Validation
│   ├── pages/                            # Alle App-Routen
│   └── utils/                            # Datumshelfer & Event-Lokalisierung (DE/TR)
├── generate_pdf.py                       # Quartalsbericht-PDF-Generator
├── server.ts                             # Express-Server (API-Proxys, CSP/Helmet, Vite/Static)
├── index.html                            # HTML-Einstiegspunkt mit CSP & Meta-Tags
├── vite.config.ts                        # Vite-Konfiguration
└── package.json
```

---

## 🚀 Lokal entwickeln

**Voraussetzungen:** Node.js 22+ und (optional) Python 3.11 für die Feed- und PDF-Skripte.

```bash
# 1. Node-Abhängigkeiten installieren
npm install

# 2. Entwicklungsserver starten (Express + Vite auf Port 3000)
npm run dev          # → http://localhost:3000

# 3. Typprüfung & Produktions-Build prüfen
npm run lint         # tsc --noEmit
npm run build        # Baut Frontend (dist/) inkl. 404.html und Server (dist/server.cjs)
npm start            # Startet den gebauten Produktions-Server (node dist/server.cjs)
```

Optional: Feeds lokal aktualisieren:

```bash
pip install -r scripts/requirements.txt
python -m playwright install --with-deps chromium   # nur für House of One erforderlich
python scripts/fetch_feeds.py
python scripts/build_aktuelles_feeds.py
python scripts/fetch_justice_feeds.py --sections all
```

### Optionale Umgebungsvariablen

Ohne gesetzte Firebase-Variablen startet die App mit sicheren Platzhaltern; der `BVM-Zugangscode` im Tätigkeitsbericht funktioniert auch ohne Firebase-Konfiguration. Für Google Sign-In, Firestore und benutzerdefinierte Endpunkte stehen folgende Variablen zur Verfügung:

| Variable | Zweck |
| --- | --- |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_DATABASE_ID` | Firebase Auth (Google Sign-In) & Cloud Firestore |
| `VITE_NEWSLETTER_API` | Basis-URL der Newsletter-API (Standard: `https://bvm-newsletter-api.onrender.com`) |
| `VITE_TURNSTILE_SITE_KEY` | Optionaler Override für den Cloudflare Turnstile Site Key |
| `VITE_BASE_PATH` | Vite `base`-Pfad (wird im CI für Feature-Branches automatisch gesetzt) |
| `GEMINI_API_KEY` | Nur für die KI-gestützte Editorial-Erstellung in `generate_pdf.py` |

---

## 🏗️ Automatisierung & Deployment (GitHub Actions)

Die Website wird über GitHub Pages (`bvm-ev.de` via `CNAME`) bereitgestellt:

| Workflow | Trigger | Aufgabe |
| --- | --- | --- |
| `deploy.yml` | Push auf `main` & `design/**`, manuell | Baut das statische Frontend (`VITE_FIREBASE_*` aus Secrets oder Variables), legt `404.html` & `CNAME` an und deployt in `gh-pages`. |
| `update-feeds.yml` | Wöchentlich Mo 05:00 UTC, manuell | Ruft Partner-Feeds über `fetch_feeds.py` ab, erstellt bei Änderungen einen PR (`automated-feed-update`) und deployt Pages. |
| `aktuelles-feeds-monthly.yml` | Am 1. des Monats 06:00 UTC & bei Änderung an Event-/Blog-/Seed-Daten | Baut `aktuelles_feeds.json` (`build_aktuelles_feeds.py`) und pusht bzw. öffnet einen PR. |
| `news-feed-weekly.yml` | Wöchentlich Mo 06:00 UTC, manuell | Aktualisiert wöchentlich die Vereins-News aus `scripts/aktuelles_seed.json`. |
| `justice-feeds-news.yml` | Wöchentlich Mo 05:30 UTC, manuell | Holt aktuelle JusticeSquare-Meldungen (`fetch_justice_feeds.py --sections news`). |
| `justice-feeds-monthly.yml` | Am 1. des Monats 05:45 UTC, manuell | Aktualisiert Reports, Infografiken & Multimedia aus `scripts/justice_seed.json`. |
| `newsletter-pdf.yaml` / `.yml` | Am 1. des Monats 06:00 UTC, manuell | Erzeugt über `NEWSLETTER_API` den Quartalsbericht, speichert das PDF im Repo und versendet optional an Abonnenten (`NEWSLETTER_SEND`). |
| `pdf-generation.yaml` | Quartalsweise (Jan/Apr/Jul/Okt), manuell | Erstellt den Quartalsbericht per `generate_pdf.py` und `GEMINI_API_KEY`. |
| `codeql.yml` | Push/PR auf `main`, Sa 17:35 UTC | CodeQL-Analyse für JavaScript/TypeScript, Python und GitHub Actions. |

> **Hinweis:** Damit automatische Commits und Pull Requests funktionieren, muss unter *Settings → Actions → General → Workflow permissions* **„Read and write permissions“** (sowie bei geschütztem `main`-Branch *„Allow GitHub Actions to create and approve pull requests“*) aktiviert sein.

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
Streng thematisch gefilterte Kurz-Zusammenfassungen mit direktem Quellenlink (Exil-Medien: Stockholm Center for Freedom, International Journalists Association, TR724, Bold Medya, Zaman Amerika, Zaman Australia, Turkish Minute; Internationale Medien: The Guardian, BBC News, Al Jazeera, Deutsche Welle).

---

## 📍 Kontakt & Lizenz

- **Standorte:** Siemensstr. 18, 35394 Gießen · Bahnhofstr. 22, 35576 Wetzlar
- **E-Mail:** [bvmevgiessen@gmail.com](mailto:bvmevgiessen@gmail.com)

© Bildung und Verständigung Mittelhessen e.V. – Inhalt unter Vorbehalt aller Rechte.
