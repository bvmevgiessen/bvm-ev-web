import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import nodemailer from "nodemailer";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Enable trust proxy for reverse proxies (e.g. Nginx, Cloud Run, Base44)
  app.set("trust proxy", 1);

  // Rate limiting middleware to prevent DoS attacks on API endpoints
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 300, // Limit each IP to 300 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false },
    message: { error: "Too many requests, please try again later." }
  });

  // Apply rate limiting strictly to API endpoints so static assets and HTML are never blocked
  app.use("/api/", limiter);

  // Security headers using Helmet.
  // CodeQL requires frameguard to be enabled. Modern browsers follow CSP frameAncestors
  // which takes precedence over X-Frame-Options for iframe preview embedding.
  app.use(
    helmet({
      frameguard: { action: "sameorigin" },
      crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          baseUri: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'self'", "https:", "http://localhost:*"],
          frameSrc: [
            "'self'",
            "https://challenges.cloudflare.com",
            "https://*.cloudflare.com",
            "https://*.firebaseapp.com",
            "https://accounts.google.com",
            "https://*.jotform.com",
            "https://script.google.com",
            "https://script.googleusercontent.com",
            "https://platform.twitter.com",
            "https://*.twitter.com",
            "https://*.x.com",
            "https://*.instagram.com",
            "https://www.instagram.com"
          ],
          formAction: [
            "'self'",
            "https://*.jotform.com",
            "https://formspree.io",
            "https://bvm-newsletter-api.onrender.com",
            "https://*.onrender.com",
            "https://newsletter.bvm-ev.de",
            "https://script.google.com",
            "https://script.googleusercontent.com"
          ],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'",
            "https://apis.google.com",
            "https://www.gstatic.com",
            "https://*.jotform.com",
            "https://challenges.cloudflare.com",
            "https://*.cloudflare.com",
            "https://platform.twitter.com",
            "https://*.twitter.com",
            "https://*.instagram.com",
            "https://www.instagram.com"
          ],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
          imgSrc: ["'self'", "data:", "blob:", "https:", "https://*.cdninstagram.com", "https://*.fbcdn.net", "https://pbs.twimg.com"],
          connectSrc: [
            "'self'",
            "https://formspree.io",
            "https://bvm-newsletter-api.onrender.com",
            "https://*.onrender.com",
            "https://newsletter.bvm-ev.de",
            "https://human-rights-hub-14.preview.emergentagent.com",
            "https://challenges.cloudflare.com",
            "https://*.cloudflare.com",
            "https://*.googleapis.com",
            "https://*.firebaseio.com",
            "https://*.firebaseapp.com",
            "https://script.google.com",
            "https://script.googleusercontent.com",
            "https://*.jotform.com",
            "https://*.twitter.com",
            "https://*.x.com",
            "https://*.instagram.com",
            "https://graph.facebook.com",
            "https://graph.instagram.com"
          ],
          workerSrc: ["'self'", "blob:", "https://challenges.cloudflare.com", "https://*.cloudflare.com"],
          childSrc: ["'self'", "blob:", "https://challenges.cloudflare.com", "https://*.cloudflare.com"]
        }
      },
      crossOriginResourcePolicy: { policy: "cross-origin" }
    })
  );

  // Read Firebase project config
  let projectId = "composite-advice-ljcsn"; // Default fallback
  try {
    const configPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (fs.existsSync(configPath)) {
      const config = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      if (config.projectId) {
        projectId = config.projectId;
      }
    }
  } catch (e) {
    console.error("[Server] Error reading firebase config:", e);
  }

  // Parse JSON and URL-encoded bodies safely (avoids body-parser CJS mismatch with raw-body@4.0.0 override)
  const MAX_BODY_BYTES = 50 * 1024 * 1024;
  app.use((req, res, next) => {
    if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
      return next();
    }
    const contentType = (req.headers["content-type"] || "").toLowerCase();
    if (!contentType.includes("application/json") && !contentType.includes("application/x-www-form-urlencoded")) {
      return next();
    }
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let aborted = false;
    req.on("data", (chunk: Buffer) => {
      if (aborted) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        aborted = true;
        res.status(413).json({ error: "Payload too large" });
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (aborted) return;
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) {
        req.body = {};
        return next();
      }
      try {
        if (contentType.includes("application/json")) {
          req.body = JSON.parse(raw);
        } else {
          req.body = Object.fromEntries(new URLSearchParams(raw).entries());
        }
        next();
      } catch {
        res.status(400).json({ error: "Invalid request body" });
      }
    });
    req.on("error", (err) => {
      if (!aborted) next(err);
    });
  });

  const DEFAULT_GAS_URL = "https://script.google.com/macros/s/AKfycbVB7mpSdQpm-QvzoJCTLn74BqLNdUD99ILxAoD9I7_kU3WPxNYLxF4luvr7kyDSTiE/exec";

  const CONTACT_OFFICES: Record<"giessen" | "wetzlar", { label: string; email: string; address: string }> = {
    giessen: {
      label: "Gießen",
      email: "giessen@bvm-ev.de",
      address: "Siemensstr. 18, 35394 Gießen"
    },
    wetzlar: {
      label: "Wetzlar",
      email: "wetzlar@bvm-ev.de",
      address: "Bahnhofstr. 22, 35576 Wetzlar"
    }
  };

  function isValidAppsScriptExecUrl(rawUrl: string): boolean {
    try {
      const parsed = new URL(rawUrl.trim());
      return (
        parsed.protocol === "https:" &&
        parsed.hostname === "script.google.com" &&
        parsed.pathname.startsWith("/macros/s/") &&
        parsed.pathname.endsWith("/exec")
      );
    } catch {
      return false;
    }
  }

  async function fetchFirestoreSurveyConfig(): Promise<{
    taetigkeitsberichtGasUrl: string;
    contactGasUrl: string;
    googleSpreadsheetUrl: string;
    adminPasscodeHash: string;
    updatedAt: string;
  }> {
    const envContactGasUrl = (process.env.CONTACT_GAS_URL || process.env.VITE_CONTACT_GAS_URL || "").trim();
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/survey_settings/config`;
    try {
      const response = await fetch(url);
      if (!response.ok) {
        return {
          taetigkeitsberichtGasUrl: DEFAULT_GAS_URL,
          contactGasUrl: envContactGasUrl,
          googleSpreadsheetUrl: "",
          adminPasscodeHash: "",
          updatedAt: ""
        };
      }
      const data = await response.json();
      const fields = data.fields || {};
      let fetchedGasUrl = fields.taetigkeitsberichtGasUrl?.stringValue || DEFAULT_GAS_URL;
      if (fetchedGasUrl.includes("AKfycb_j2093")) {
        fetchedGasUrl = DEFAULT_GAS_URL;
      }
      return {
        taetigkeitsberichtGasUrl: fetchedGasUrl,
        contactGasUrl: (fields.contactGasUrl?.stringValue || envContactGasUrl || "").trim(),
        googleSpreadsheetUrl: fields.googleSpreadsheetUrl?.stringValue || "",
        adminPasscodeHash: fields.adminPasscodeHash?.stringValue || "",
        updatedAt: fields.updatedAt?.stringValue || ""
      };
    } catch {
      return {
        taetigkeitsberichtGasUrl: DEFAULT_GAS_URL,
        contactGasUrl: envContactGasUrl,
        googleSpreadsheetUrl: "",
        adminPasscodeHash: "",
        updatedAt: ""
      };
    }
  }

  // API endpoint to fetch survey settings config via server-side REST call
  // This bypasses any client-side Firestore/iframe restriction completely.
  app.get("/api/survey-settings/config", async (req, res) => {
    try {
      const config = await fetchFirestoreSurveyConfig();
      res.status(200).json(config);
    } catch (err: any) {
      console.error("[Server] Error fetching Firestore config:", err);
      res.status(500).json({ error: err.message || "Failed to fetch config" });
    }
  });

  // API endpoint to update survey settings config via server-side REST call
  app.post("/api/survey-settings/config", async (req, res) => {
    try {
      const { taetigkeitsberichtGasUrl, contactGasUrl, googleSpreadsheetUrl, adminPasscodeHash } = req.body;
      const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/survey_settings/config`;
      
      const fields: any = {
        updatedAt: { stringValue: new Date().toISOString() }
      };
      let maskParams: string[] = ["updateMask.fieldPaths=updatedAt"];

      if (taetigkeitsberichtGasUrl !== undefined) {
        fields.taetigkeitsberichtGasUrl = { stringValue: taetigkeitsberichtGasUrl };
        maskParams.push("updateMask.fieldPaths=taetigkeitsberichtGasUrl");
      }
      if (contactGasUrl !== undefined) {
        fields.contactGasUrl = { stringValue: contactGasUrl };
        maskParams.push("updateMask.fieldPaths=contactGasUrl");
      }
      if (googleSpreadsheetUrl !== undefined) {
        fields.googleSpreadsheetUrl = { stringValue: googleSpreadsheetUrl };
        maskParams.push("updateMask.fieldPaths=googleSpreadsheetUrl");
      }
      if (adminPasscodeHash !== undefined) {
        fields.adminPasscodeHash = { stringValue: adminPasscodeHash };
        maskParams.push("updateMask.fieldPaths=adminPasscodeHash");
      }

      const patchUrl = `${url}?${maskParams.join("&")}`;
      console.log(`[Proxy] Updating config in Firestore REST API: ${patchUrl}`);

      const response = await fetch(patchUrl, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields })
      });

      if (!response.ok) {
        console.warn(`[Server] Firestore REST API PATCH returned status ${response.status}`);
      }
      res.status(200).json({
        status: "success",
        taetigkeitsberichtGasUrl: taetigkeitsberichtGasUrl || DEFAULT_GAS_URL,
        contactGasUrl: contactGasUrl || ""
      });
    } catch (err: any) {
      console.error("[Server] Error updating Firestore config via REST:", err);
      res.status(500).json({ error: err.message || "Failed to save config" });
    }
  });

  const ALLOWED_CONTACT_ORIGINS = new Set(
    [
      "https://bvm-ev.de",
      "https://www.bvm-ev.de",
      "http://localhost:3000",
      ...(process.env.CORS_ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean)
    ]
  );

  function applyContactCors(req: express.Request, res: express.Response) {
    const origin = (req.headers.origin || "").trim();
    if (origin && (ALLOWED_CONTACT_ORIGINS.has(origin) || origin.endsWith(".github.io") || origin.endsWith(".run.app"))) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
    }
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept");
  }

  app.options("/api/contact", (req, res) => {
    applyContactCors(req, res);
    res.status(204).end();
  });

  app.get("/api/contact/status", async (req, res) => {
    applyContactCors(req, res);
    const smtpUser = (process.env.SMTP_USER || process.env.GMAIL_USER || "").trim();
    const smtpPass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "").trim();
    const config = await fetchFirestoreSurveyConfig();
    const contactGasUrl = (process.env.CONTACT_GAS_URL || process.env.VITE_CONTACT_GAS_URL || config.contactGasUrl || "").trim();
    res.status(200).json({
      smtpConfigured: Boolean(smtpUser && smtpPass),
      appsScriptConfigured: Boolean(contactGasUrl && isValidAppsScriptExecUrl(contactGasUrl)),
      offices: {
        giessen: CONTACT_OFFICES.giessen.email,
        wetzlar: CONTACT_OFFICES.wetzlar.email
      }
    });
  });

  // API endpoint for Kontaktformular (routes Gießen -> giessen@bvm-ev.de, Wetzlar -> wetzlar@bvm-ev.de)
  // Supports Google Workspace SMTP (SMTP_USER + SMTP_PASS) and Google Workspace Apps Script (contactGasUrl).
  app.post("/api/contact", async (req, res) => {
    applyContactCors(req, res);
    try {
      const { name, email, location, inquiryType, subject, message } = req.body || {};

      if (typeof name !== "string" || name.trim().length < 2 || name.length > 150) {
        return res.status(400).json({ error: "Bitte geben Sie einen gültigen Namen ein." });
      }
      if (typeof email !== "string" || !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
        return res.status(400).json({ error: "Bitte geben Sie eine gültige E-Mail-Adresse ein." });
      }
      if (location !== "giessen" && location !== "wetzlar") {
        return res.status(400).json({ error: "Bitte wählen Sie einen gültigen Standort (Gießen oder Wetzlar) aus." });
      }
      const officeLocation: "giessen" | "wetzlar" = location;
      if (typeof inquiryType !== "string" || !inquiryType.trim() || inquiryType.length > 100) {
        return res.status(400).json({ error: "Bitte wählen Sie einen Anfragetyp aus." });
      }
      if (typeof subject !== "string" || !subject.trim() || subject.length > 200) {
        return res.status(400).json({ error: "Bitte geben Sie einen Betreff ein." });
      }
      if (typeof message !== "string" || !message.trim() || message.length > 5000) {
        return res.status(400).json({ error: "Bitte geben Sie eine Nachricht ein." });
      }

      const office = CONTACT_OFFICES[officeLocation];
      const cleanName = name.trim();
      const cleanEmail = email.trim();
      const cleanInquiry = inquiryType.trim();
      const cleanSubject = subject.trim();
      const cleanMessage = message.trim();
      const fullSubject = `[BVM Kontakt – ${office.label} | ${cleanInquiry}] ${cleanSubject}`;

      // 1. Prefer Google Workspace SMTP when credentials are configured
      const smtpUser = (process.env.SMTP_USER || process.env.GMAIL_USER || "").trim();
      const smtpPass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "").trim();
      if (smtpUser && smtpPass) {
        const smtpHost = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
        const smtpPort = Number(process.env.SMTP_PORT || 465);
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: { user: smtpUser, pass: smtpPass }
        });

        const escapeHtml = (str: string) =>
          str
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");

        await transporter.sendMail({
          from: `"BVM Kontaktformular" <${smtpUser}>`,
          to: office.email,
          replyTo: cleanEmail,
          subject: fullSubject,
          text:
            `Neue Kontaktanfrage über bvm-ev.de\n\n` +
            `Standort: ${office.label} (${office.address})\n` +
            `Anfragetyp: ${cleanInquiry}\n` +
            `Name: ${cleanName}\n` +
            `E-Mail: ${cleanEmail}\n` +
            `Betreff: ${cleanSubject}\n\n` +
            `Nachricht:\n${cleanMessage}\n`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
              <div style="background: #0f172a; color: #ffffff; padding: 20px 24px;">
                <h2 style="margin: 0; font-size: 18px;">Neue Kontaktanfrage – Büro ${escapeHtml(office.label)}</h2>
                <p style="margin: 6px 0 0; font-size: 13px; color: #5eead4;">Empfänger: ${escapeHtml(office.email)}</p>
              </div>
              <div style="padding: 24px; color: #334155; font-size: 14px; line-height: 1.6;">
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
                  <tr><td style="padding: 6px 0; font-weight: bold; width: 130px;">Standort:</td><td>${escapeHtml(office.label)} (${escapeHtml(office.address)})</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Anfragetyp:</td><td>${escapeHtml(cleanInquiry)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Name:</td><td>${escapeHtml(cleanName)}</td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">E-Mail:</td><td><a href="mailto:${escapeHtml(cleanEmail)}">${escapeHtml(cleanEmail)}</a></td></tr>
                  <tr><td style="padding: 6px 0; font-weight: bold;">Betreff:</td><td>${escapeHtml(cleanSubject)}</td></tr>
                </table>
                <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; white-space: pre-wrap;">${escapeHtml(cleanMessage)}</div>
              </div>
            </div>
          `
        });

        return res.status(200).json({ status: "success", mode: "smtp", recipient: office.email });
      }

      // 2. Otherwise check configured Google Workspace Apps Script URL (env or Firestore)
      const config = await fetchFirestoreSurveyConfig();
      const contactGasUrl = (process.env.CONTACT_GAS_URL || process.env.VITE_CONTACT_GAS_URL || config.contactGasUrl || "").trim();

      if (contactGasUrl && isValidAppsScriptExecUrl(contactGasUrl)) {
        const gasRes = await fetch(contactGasUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            type: "contact",
            location,
            officeLabel: office.label,
            recipientEmail: office.email,
            name: cleanName,
            email: cleanEmail,
            inquiryType: cleanInquiry,
            subject: cleanSubject,
            fullSubject,
            message: cleanMessage,
            submittedAt: new Date().toISOString()
          })
        });

        const text = await gasRes.text();
        if (!gasRes.ok || text.includes("Page not found") || text.includes("does not exist")) {
          return res.status(502).json({
            code: "GAS_ERROR",
            error: "Die hinterlegte Google Workspace Apps Script URL hat einen Fehler zurückgegeben."
          });
        }

        return res.status(200).json({ status: "success", mode: "apps_script", recipient: office.email });
      }

      return res.status(503).json({
        code: "CONTACT_NOT_CONFIGURED",
        error: "Der Google Workspace E-Mail-Versand ist noch nicht eingerichtet."
      });
    } catch (err: any) {
      console.error("[Server] Error in /api/contact:", err);
      return res.status(500).json({ error: err.message || "Fehler beim E-Mail-Versand." });
    }
  });

  // API proxy route for Google Apps Script to bypass browser Content Security Policy
  app.post("/api/proxy-apps-script", async (req, res) => {
    const { url, payload } = req.body;
    if (!url) {
      return res.status(400).json({ error: "Missing Apps Script url" });
    }

    // SSRF Prevention: Restrict forwarded requests strictly to verified Google Apps Script endpoints
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.protocol !== "https:") {
        return res.status(400).json({ error: "Invalid protocol. Only HTTPS is allowed." });
      }
      if (parsedUrl.hostname !== "script.google.com") {
        return res.status(400).json({ error: "Invalid target host. Only script.google.com is allowed." });
      }
      if (!parsedUrl.pathname.startsWith("/macros/s/") || !parsedUrl.pathname.endsWith("/exec")) {
        return res.status(400).json({ error: "Invalid Apps Script path structure." });
      }
    } catch (e) {
      return res.status(400).json({ error: "Malformed URL provided." });
    }

    try {
      console.log(`[Proxy] Forwarding request to Google Apps Script: ${url.slice(0, 50)}...`);
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(payload)
      });
      
      const responseText = await response.text();

      if (!response.ok || responseText.includes("Page not found") || responseText.includes("does not exist")) {
        console.warn(`[Proxy] Google Apps Script returned status ${response.status} or HTML error page.`);
        return res.status(404).json({
          error: "Die konfigurierte Google Apps Script Web-App URL ist ungültig oder existiert nicht mehr (HTML 404 / Page Not Found). Bitte erstellen Sie eine neue Web-App Bereitstellung in Google Apps Script und hinterlegen Sie die URL in den Einstellungen."
        });
      }
      
      res.status(200).json({ status: "success", response: responseText.slice(0, 200) });
    } catch (err: any) {
      console.error("[Proxy] Error forwarding request:", err);
      res.status(500).json({ error: err.message });
    }
  });

  // Explicitly serve static assets with cross-origin permissions
  app.use("/assets", express.static(path.join(process.cwd(), "public", "assets"), {
    setHeaders: (res) => {
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      res.setHeader("Access-Control-Allow-Origin", "*");
    }
  }));

  // Serve static files from public directory
  app.use(express.static(path.join(process.cwd(), "public")));

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.use((req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();