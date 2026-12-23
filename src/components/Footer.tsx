import React, { useRef, useState } from 'react';
import { Mail, MapPin, Send, CheckCircle2, AlertCircle, Fingerprint, ChevronDown, ExternalLink } from 'lucide-react';
import { Facebook, Instagram, Twitter } from './SocialIcons';
import { Link } from 'react-router';
import LegalModal from './LegalModal';
import Logo from './Logo';
import CookieFingerprintButton from './CookieFingerprintButton';
import CookieSettingsModal from './CookieSettingsModal';
import FormShield from './FormShield';
import { PWAInstallButton } from './PWAInstallButton';
import { satzungContent, donationContent, impressumContent, privacyContent } from '../data/legalContents';
import { validateEmail, sanitizeInput } from '../lib/formValidation';
import { postToAppsScript } from '../lib/appsScriptProxy';
import { safeStorage } from '../lib/SafeStorage';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

type OfficeKey = 'giessen' | 'wetzlar';

const OFFICE_CONFIG: Record<OfficeKey, { label: string; email: string; address: string }> = {
  giessen: {
    label: 'Gießen',
    email: 'giessen@bvm-ev.de',
    address: 'Siemensstr. 18, 35394 Gießen'
  },
  wetzlar: {
    label: 'Wetzlar',
    email: 'wetzlar@bvm-ev.de',
    address: 'Bahnhofstr. 22, 35576 Wetzlar'
  }
};

const INQUIRY_LABELS: Record<string, string> = {
  dialog: 'Dialog',
  integration: 'Integration',
  jugend: 'Jugend',
  general: 'Allgemeine Frage',
  membership: 'Mitgliedschaft',
  support: 'Unterstützung',
  event: 'Veranstaltungsanfrage'
};

function resolveContactRecipient(
  location: OfficeKey,
  inquiryType: string
): { email: string; targetLabel: string } {
  const office = OFFICE_CONFIG[location];
  switch (inquiryType) {
    case 'jugend':
      return {
        email: 'jugend@bvm-ev.de',
        targetLabel: `BVM Jugend (${office.label})`
      };
    case 'integration':
      return {
        email: 'integration@bvm-ev.de',
        targetLabel: `BVM Integration (${office.label})`
      };
    case 'dialog':
      return {
        email: location === 'wetzlar' ? 'dialog.wetzlar@bvm-ev.de' : 'dialog.giessen@bvm-ev.de',
        targetLabel: `BVM Dialog ${office.label}`
      };
    default:
      return {
        email: office.email,
        targetLabel: `Büro ${office.label}`
      };
  }
}

function isStaticHostingEnv(): boolean {
  if (typeof window === 'undefined') return false;
  const hostname = window.location.hostname.toLowerCase();
  return hostname === 'bvm-ev.de' || hostname === 'www.bvm-ev.de' || hostname.endsWith('.github.io');
}

function isValidGasUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'script.google.com' &&
      parsed.pathname.startsWith('/macros/s/') &&
      parsed.pathname.endsWith('/exec')
    );
  } catch {
    return false;
  }
}

async function resolveContactGasUrl(): Promise<string> {
  const envUrl = (import.meta.env.VITE_CONTACT_GAS_URL as string | undefined)?.trim() || '';
  if (envUrl && isValidGasUrl(envUrl)) return envUrl;

  const cachedUrl = (safeStorage.getItem('bvm_contact_gas_url') || '').trim();
  if (cachedUrl && isValidGasUrl(cachedUrl)) return cachedUrl;

  if (isFirebaseConfigured) {
    try {
      const snap = await Promise.race([
        getDoc(doc(db, 'survey_settings', 'config')),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), 3000))
      ]);
      if (snap.exists()) {
        const url = String(snap.data()?.contactGasUrl || '').trim();
        if (url && isValidGasUrl(url)) {
          safeStorage.setItem('bvm_contact_gas_url', url);
          return url;
        }
      }
    } catch {
      // Fallback below
    }
  }

  if (!isStaticHostingEnv()) {
    try {
      const res = await fetch('/api/survey-settings/config');
      if (res.ok) {
        const data = await res.json();
        const url = String(data?.contactGasUrl || '').trim();
        if (url && isValidGasUrl(url)) {
          safeStorage.setItem('bvm_contact_gas_url', url);
          return url;
        }
      }
    } catch {
      // Ignore
    }
  }

  return '';
}

type ContactField = 'name' | 'email' | 'location' | 'inquiryType' | 'subject' | 'message';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [activeModal, setActiveModal] = useState<'none' | 'impressum' | 'privacy' | 'satzung' | 'donation' | 'cookies'>('none');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState<'' | OfficeKey>('');
  const [inquiryType, setInquiryType] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ContactField, string>>>({});
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const locationRef = useRef<HTMLSelectElement>(null);
  const inquiryTypeRef = useRef<HTMLSelectElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [needsWorkspaceSetup, setNeedsWorkspaceSetup] = useState(false);
  const [sentOffice, setSentOffice] = useState<{ label: string; email: string } | null>(null);
  const [fallbackMailtoHref, setFallbackMailtoHref] = useState<string>('');
  const [fallbackGmailHref, setFallbackGmailHref] = useState<string>('');

  const clearFieldError = (field: ContactField) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');
    setNeedsWorkspaceSetup(false);
    setFallbackMailtoHref('');
    setFallbackGmailHref('');

    const cleanName = sanitizeInput(name);
    const cleanEmail = sanitizeInput(email);
    const cleanSubject = sanitizeInput(subject);
    const cleanMessage = sanitizeInput(message);

    const nextErrors: Partial<Record<ContactField, string>> = {};
    if (!cleanName || cleanName.length < 2) {
      nextErrors.name = 'Bitte geben Sie Ihren Namen ein (mindestens 2 Zeichen).';
    }
    if (!validateEmail(cleanEmail)) {
      nextErrors.email = 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
    }
    if (!location || !(location in OFFICE_CONFIG)) {
      nextErrors.location = 'Bitte wählen Sie einen Standort (Gießen oder Wetzlar) aus.';
    }
    if (!inquiryType) {
      nextErrors.inquiryType = 'Bitte wählen Sie einen Anfragetyp aus.';
    }
    if (!cleanSubject) {
      nextErrors.subject = 'Bitte geben Sie einen Betreff ein.';
    }
    if (!cleanMessage) {
      nextErrors.message = 'Bitte geben Sie Ihre Nachricht ein.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setStatus('error');
      const errorCount = Object.keys(nextErrors).length;
      setErrorMessage(
        errorCount === 1
          ? 'Bitte korrigieren Sie das markierte Feld.'
          : `Bitte korrigieren Sie die ${errorCount} markierten Felder.`
      );
      const refOrder: Array<[ContactField, React.RefObject<HTMLElement | null>]> = [
        ['name', nameRef],
        ['email', emailRef],
        ['location', locationRef],
        ['inquiryType', inquiryTypeRef],
        ['subject', subjectRef],
        ['message', messageRef],
      ];
      const firstInvalid = refOrder.find(([key]) => nextErrors[key]);
      firstInvalid?.[1].current?.focus();
      return;
    }

    setFieldErrors({});
    if (!location || !(location in OFFICE_CONFIG)) return;

    const office = OFFICE_CONFIG[location];
    const inquiryLabel = INQUIRY_LABELS[inquiryType] || inquiryType;
    const recipient = resolveContactRecipient(location, inquiryType);
    const formattedSubject = `[BVM Kontakt – ${office.label} | ${inquiryLabel}] ${cleanSubject}`;
    const mailtoBody =
      `Name: ${cleanName}\n` +
      `E-Mail: ${cleanEmail}\n` +
      `Standort: ${office.label} (${office.address})\n` +
      `Anfragetyp: ${inquiryLabel}\n\n` +
      `${cleanMessage}`;
    const mailtoUrl = `mailto:${recipient.email}?subject=${encodeURIComponent(formattedSubject)}&body=${encodeURIComponent(mailtoBody)}`;
    const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient.email)}&su=${encodeURIComponent(formattedSubject)}&body=${encodeURIComponent(mailtoBody)}`;

    setStatus('submitting');

    const contactPayload = {
      type: 'contact',
      location,
      officeLabel: office.label,
      recipientEmail: recipient.email,
      recipientLabel: recipient.targetLabel,
      name: cleanName,
      email: cleanEmail,
      inquiryKey: inquiryType,
      inquiryType: inquiryLabel,
      subject: cleanSubject,
      fullSubject: formattedSubject,
      message: cleanMessage,
      submittedAt: new Date().toISOString()
    };

    const markSuccess = () => {
      setSentOffice({ label: recipient.targetLabel, email: recipient.email });
      setStatus('success');
      setName('');
      setEmail('');
      setLocation('');
      setInquiryType('');
      setSubject('');
      setMessage('');
      setFieldErrors({});
    };

    try {
      // Direct Google Workspace Apps Script (works on static GitHub Pages bvm-ev.de & preview)
      const gasUrl = await resolveContactGasUrl();
      if (gasUrl) {
        await postToAppsScript(gasUrl, contactPayload);
        markSuccess();
        return;
      }

      // Not configured yet — offer direct Google Workspace Gmail Web / Mail-App buttons cleanly
      setNeedsWorkspaceSetup(true);
      setErrorMessage(
        `Der automatische Versand an ${recipient.email} ist noch nicht über Google Workspace Apps Script verbunden. Senden Sie Ihre Nachricht jetzt mit einem Klick direkt an ${recipient.email}:`
      );
      setFallbackMailtoHref(mailtoUrl);
      setFallbackGmailHref(gmailComposeUrl);
      setStatus('error');
    } catch (err) {
      console.error('[Kontaktformular] Submit error:', err);
      setErrorMessage(
        `Die Nachricht konnte nicht automatisch an ${recipient.email} gesendet werden. Nutzen Sie bitte einen der direkten E-Mail-Buttons:`
      );
      setFallbackMailtoHref(mailtoUrl);
      setFallbackGmailHref(gmailComposeUrl);
      setStatus('error');
    }
  };

  return (
    <footer id="contact" data-surface="dark" className="bg-brand-navy text-white pt-24 pb-12 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
        <div className="space-y-6">
          <Link to="/" className="flex items-center" aria-label="Zur Startseite von BVM e.V.">
            <Logo light className="scale-90 origin-left" />
          </Link>
          <p className="text-slate-300 leading-relaxed text-sm">
            Brücken bauen, Integration fördern und die Jugend stärken. Wir sind Ihr Partner für eine vielfältige Gemeinschaft in Mittelhessen.
          </p>
          <div className="flex gap-4">
            <a 
              href="https://facebook.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              aria-label="Besuchen Sie BVM e.V. auf Facebook" 
              className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-brand-teal transition-all text-white"
            >
              <Facebook size={18} />
              <span className="sr-only">Facebook</span>
            </a>
            <a 
              href="https://instagram.com/bvmev_giessen" 
              target="_blank" 
              rel="noopener noreferrer" 
              aria-label="Besuchen Sie BVM e.V. auf Instagram" 
              className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-brand-teal transition-all text-white"
            >
              <Instagram size={18} />
              <span className="sr-only">Instagram</span>
            </a>
            <a 
              href="https://x.com/bvmev_giessen" 
              target="_blank" 
              rel="noopener noreferrer" 
              aria-label="Besuchen Sie BVM e.V. auf X (Twitter)" 
              className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-brand-teal transition-all text-white"
            >
              <Twitter size={18} />
              <span className="sr-only">X (Twitter)</span>
            </a>
          </div>
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div className="flex items-start gap-3 text-slate-300 text-sm">
              <MapPin size={18} className="text-teal-300 shrink-0 mt-0.5" />
              <div>
                <span>Siemensstr. 18, <br />35394 Gießen</span>
                <a href="mailto:giessen@bvm-ev.de" className="block text-xs text-teal-300 hover:text-white transition-colors mt-0.5">
                  giessen@bvm-ev.de
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3 text-slate-300 text-sm">
              <MapPin size={18} className="text-teal-300 shrink-0 mt-0.5" />
              <div>
                <span>Bahnhofstr. 22, <br />35576 Wetzlar</span>
                <a href="mailto:wetzlar@bvm-ev.de" className="block text-xs text-teal-300 hover:text-white transition-colors mt-0.5">
                  wetzlar@bvm-ev.de
                </a>
              </div>
            </div>
            <div className="pt-2 border-t border-white/10 space-y-2 text-xs">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                Fachbereiche &amp; Plattformen
              </p>
              <div className="flex items-start gap-2.5 text-slate-300">
                <Mail size={14} className="text-teal-300 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <div>
                    <span className="text-slate-200 font-medium">Integration: </span>
                    <a href="mailto:integration@bvm-ev.de" className="text-teal-300 hover:text-white transition-colors break-all">
                      integration@bvm-ev.de
                    </a>
                  </div>
                  <div>
                    <span className="text-slate-200 font-medium">Jugend: </span>
                    <a href="mailto:jugend@bvm-ev.de" className="text-teal-300 hover:text-white transition-colors break-all">
                      jugend@bvm-ev.de
                    </a>
                  </div>
                  <div>
                    <span className="text-slate-200 font-medium">Dialog Gießen: </span>
                    <a href="mailto:dialog.giessen@bvm-ev.de" className="text-teal-300 hover:text-white transition-colors break-all">
                      dialog.giessen@bvm-ev.de
                    </a>
                  </div>
                  <div>
                    <span className="text-slate-200 font-medium">Dialog Wetzlar: </span>
                    <a href="mailto:dialog.wetzlar@bvm-ev.de" className="text-teal-300 hover:text-white transition-colors break-all">
                      dialog.wetzlar@bvm-ev.de
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold mb-8 text-teal-300">Schnellzugriff</h4>
          <ul className="space-y-4 text-slate-300 text-sm">
            <li><Link to="/aktuelles" className="text-white hover:text-teal-300 transition-colors font-semibold flex items-center gap-1.5">📰 Aktuelles & Feeds</Link></li>
            <li><Link to="/#home" className="hover:text-white transition-colors">Startseite</Link></li>
            <li><Link to="/#about" className="hover:text-white transition-colors">Über uns</Link></li>
            <li><Link to="/#impact" className="hover:text-white transition-colors">Unsere Impact</Link></li>
            <li><Link to="/#events" className="hover:text-white transition-colors">Veranstaltungen</Link></li>
            <li><Link to="/karriere" className="hover:text-white transition-colors">Karriere</Link></li>
            <li><Link to="/taetigkeitsbericht" className="hover:text-white transition-colors">Tätigkeitsbericht</Link></li>
            <li><Link to="/justicesquare" className="text-teal-300 hover:text-white transition-colors font-bold flex items-center gap-1.5">⚖️ JusticeSquare</Link></li>
            <li><Link to="/#contact" className="hover:text-white transition-colors">Kontakt</Link></li>
            <li><Link to="/admin/surveys" className="text-slate-300 hover:text-teal-300 transition-colors font-semibold">🔑 Admin-Dashboard</Link></li>
            <li><PWAInstallButton variant="footer" /></li>
          </ul>
        </div>

        <div className="lg:col-span-1">
          <h4 className="text-lg font-bold mb-8 text-teal-300">Kontaktformular</h4>
          <FormShield formKey="footer_contact">
            <form onSubmit={handleContactSubmit} noValidate className="space-y-3">
              <div>
                <input
                  ref={nameRef}
                  type="text"
                  name="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError('name');
                  }}
                  placeholder="Name"
                  aria-label="Name"
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                  autoComplete="name"
                  className={`w-full bg-white/5 border rounded-lg px-4 py-2 text-sm text-white placeholder:text-slate-300 focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:border-teal-300 transition-colors ${
                    fieldErrors.name ? 'border-rose-400' : 'border-white/20'
                  }`}
                />
                {fieldErrors.name && (
                  <p id="contact-name-error" className="mt-1 flex items-start gap-1 text-xs text-rose-300">
                    <AlertCircle size={13} className="shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{fieldErrors.name}</span>
                  </p>
                )}
              </div>

              <div>
                <input
                  ref={emailRef}
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError('email');
                  }}
                  placeholder="E-Mail"
                  aria-label="E-Mail-Adresse"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                  autoComplete="email"
                  className={`w-full bg-white/5 border rounded-lg px-4 py-2 text-sm text-white placeholder:text-slate-300 focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:border-teal-300 transition-colors ${
                    fieldErrors.email ? 'border-rose-400' : 'border-white/20'
                  }`}
                />
                {fieldErrors.email && (
                  <p id="contact-email-error" className="mt-1 flex items-start gap-1 text-xs text-rose-300">
                    <AlertCircle size={13} className="shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{fieldErrors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <div className="relative">
                  <select
                    ref={locationRef}
                    name="location"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value as '' | OfficeKey);
                      clearFieldError('location');
                    }}
                    aria-label="Standort auswählen"
                    aria-invalid={Boolean(fieldErrors.location)}
                    aria-describedby={fieldErrors.location ? 'contact-location-error' : undefined}
                    className={`w-full bg-white/5 border rounded-lg px-4 py-2 pr-9 text-sm focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:border-teal-300 transition-colors appearance-none cursor-pointer ${
                      fieldErrors.location ? 'border-rose-400' : 'border-white/20'
                    } ${location ? 'text-white' : 'text-slate-300'}`}
                  >
                    <option value="" disabled className="bg-brand-navy text-slate-300">
                      Standort auswählen (Gießen / Wetzlar)
                    </option>
                    <option value="giessen" className="bg-brand-navy text-white">
                      Gießen (Büro Siemensstr. 18)
                    </option>
                    <option value="wetzlar" className="bg-brand-navy text-white">
                      Wetzlar (Büro Bahnhofstr. 22)
                    </option>
                  </select>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-300"
                  />
                </div>
                {fieldErrors.location && (
                  <p id="contact-location-error" className="mt-1 flex items-start gap-1 text-xs text-rose-300">
                    <AlertCircle size={13} className="shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{fieldErrors.location}</span>
                  </p>
                )}
              </div>

              <div>
                <div className="relative">
                  <select
                    ref={inquiryTypeRef}
                    name="inquiryType"
                    value={inquiryType}
                    onChange={(e) => {
                      setInquiryType(e.target.value);
                      clearFieldError('inquiryType');
                    }}
                    aria-label="Anfragetyp auswählen"
                    aria-invalid={Boolean(fieldErrors.inquiryType)}
                    aria-describedby={fieldErrors.inquiryType ? 'contact-inquiryType-error' : undefined}
                    className={`w-full bg-white/5 border rounded-lg px-4 py-2 pr-9 text-sm focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:border-teal-300 transition-colors appearance-none cursor-pointer ${
                      fieldErrors.inquiryType ? 'border-rose-400' : 'border-white/20'
                    } ${inquiryType ? 'text-white' : 'text-slate-300'}`}
                  >
                    <option value="" disabled className="bg-brand-navy text-slate-300">
                      Anfragetyp auswählen
                    </option>
                    <option value="dialog" className="bg-brand-navy text-white">Dialog</option>
                    <option value="integration" className="bg-brand-navy text-white">Integration</option>
                    <option value="jugend" className="bg-brand-navy text-white">Jugend</option>
                    <option value="general" className="bg-brand-navy text-white">Allgemeine Frage</option>
                    <option value="membership" className="bg-brand-navy text-white">Mitgliedschaft</option>
                    <option value="support" className="bg-brand-navy text-white">Unterstützung</option>
                    <option value="event" className="bg-brand-navy text-white">Veranstaltungsanfrage</option>
                  </select>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-300"
                  />
                </div>
                {fieldErrors.inquiryType && (
                  <p id="contact-inquiryType-error" className="mt-1 flex items-start gap-1 text-xs text-rose-300">
                    <AlertCircle size={13} className="shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{fieldErrors.inquiryType}</span>
                  </p>
                )}
                {location && (
                  <p className="text-[11px] text-teal-300 mt-1 px-1 flex items-center gap-1">
                    <Mail size={11} className="shrink-0" aria-hidden="true" />
                    <span>Empfänger: {resolveContactRecipient(location, inquiryType).email}</span>
                  </p>
                )}
              </div>

              <div>
                <input
                  ref={subjectRef}
                  type="text"
                  name="subject"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    clearFieldError('subject');
                  }}
                  placeholder="Betreff"
                  aria-label="Betreff"
                  aria-invalid={Boolean(fieldErrors.subject)}
                  aria-describedby={fieldErrors.subject ? 'contact-subject-error' : undefined}
                  className={`w-full bg-white/5 border rounded-lg px-4 py-2 text-sm text-white placeholder:text-slate-300 focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:border-teal-300 transition-colors ${
                    fieldErrors.subject ? 'border-rose-400' : 'border-white/20'
                  }`}
                />
                {fieldErrors.subject && (
                  <p id="contact-subject-error" className="mt-1 flex items-start gap-1 text-xs text-rose-300">
                    <AlertCircle size={13} className="shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{fieldErrors.subject}</span>
                  </p>
                )}
              </div>

              <div>
                <textarea
                  ref={messageRef}
                  name="message"
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    clearFieldError('message');
                  }}
                  placeholder="Ihre Nachricht"
                  aria-label="Ihre Nachricht"
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                  rows={3}
                  className={`w-full bg-white/5 border rounded-lg px-4 py-2 text-sm text-white placeholder:text-slate-300 focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:border-teal-300 transition-colors resize-none ${
                    fieldErrors.message ? 'border-rose-400' : 'border-white/20'
                  }`}
                />
                {fieldErrors.message && (
                  <p id="contact-message-error" className="mt-1 flex items-start gap-1 text-xs text-rose-300">
                    <AlertCircle size={13} className="shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{fieldErrors.message}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={status === 'submitting'}
                aria-label="Nachricht jetzt senden"
                className="w-full btn-primary py-2 text-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {status === 'submitting' ? 'Wird gesendet...' : (
                  <>Nachricht senden <Send size={16} /></>
                )}
              </button>

              {status === 'success' && sentOffice && (
                <div role="status" className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-2.5 flex items-start gap-2 mt-2">
                  <CheckCircle2 size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Nachricht erfolgreich an <strong>{sentOffice.label}</strong> ({sentOffice.email}) gesendet!
                  </span>
                </div>
              )}

              {status === 'error' && errorMessage && (
                <div role="alert" className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 space-y-2 mt-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle size={15} className="shrink-0 mt-0.5 text-amber-300" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                  {(fallbackGmailHref || fallbackMailtoHref) && (
                    <div className="flex flex-wrap gap-2 pl-5">
                      {fallbackGmailHref && (
                        <a
                          href={fallbackGmailHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 bg-teal-400/15 hover:bg-teal-400/25 text-teal-200 border border-teal-300/40 rounded-md px-2.5 py-1 font-semibold transition-colors"
                        >
                          <ExternalLink size={12} /> In Gmail senden
                        </a>
                      )}
                      {fallbackMailtoHref && (
                        <a
                          href={fallbackMailtoHref}
                          className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-md px-2.5 py-1 font-semibold transition-colors"
                        >
                          <Mail size={12} /> E-Mail-App öffnen
                        </a>
                      )}
                    </div>
                  )}
                  {needsWorkspaceSetup && (
                    <p className="text-[11px] text-slate-300 pl-5">
                      Admin-Hinweis:{' '}
                      <Link to="/taetigkeitsbericht?admin=true" className="text-teal-300 hover:text-white underline">
                        Google Workspace E-Mail-Skript verbinden
                      </Link>
                    </p>
                  )}
                </div>
              )}
            </form>
          </FormShield>
        </div>

        <div>
          <h4 className="text-lg font-bold mb-8 text-teal-300">Rechtliches</h4>
          <ul className="space-y-4 text-slate-300 text-sm">
            <li>
              <Link to="/impressum" className="hover:text-white transition-colors text-left inline-block">
                Impressum
              </Link>
            </li>
            <li>
              <Link to="/datenschutz" className="hover:text-white transition-colors text-left inline-block">
                Datenschutzerklärung
              </Link>
            </li>
            <li>
              <button 
                type="button" 
                onClick={() => setActiveModal('cookies')} 
                aria-haspopup="dialog"
                className="hover:text-white transition-colors text-left flex items-center gap-1.5 cursor-pointer text-slate-200 font-medium"
              >
                <Fingerprint size={14} className="text-teal-300" /> Cookie-Einstellungen
              </button>
            </li>
            <li>
              <Link to="/satzung" className="hover:text-white transition-colors text-left inline-block">
                Satzung
              </Link>
            </li>
            <li>
              <Link to="/spendenbescheinigung" className="hover:text-white transition-colors text-left inline-block">
                Spendenbescheinigung
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6">
        <div className="border-t border-white/10 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-teal-300">
              Mitgliedschaft / Netzwerk
            </p>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
              Mitglied im{' '}
              <a
                href="https://www.rze-verband.de/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white font-semibold underline decoration-teal-300/60 underline-offset-4 hover:text-teal-300 transition-colors inline-flex items-center gap-1"
              >
                Regionalverband für Zivilgesellschaftliches Engagement (RZE)
                <ExternalLink size={13} aria-hidden="true" className="shrink-0" />
              </a>
            </p>
          </div>
          <a
            href="https://www.rze-verband.de/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Zur Website des Regionalverbands für Zivilgesellschaftliches Engagement (RZE)"
            className="bg-white rounded-xl px-4 py-2.5 inline-flex items-center justify-center shrink-0 shadow-sm hover:shadow-md transition-shadow"
          >
            <img
              src="/assets/aistudio/rze-logo_1de89687.png"
              alt="Logo: Regionalverband für Zivilgesellschaftliches Engagement (RZE)"
              width={434}
              height={130}
              loading="lazy"
              className="h-9 w-auto object-contain"
            />
          </a>
        </div>

        <div className="border-t border-white/10 pt-8 text-center text-slate-300 text-xs">
          <p>© {currentYear} Bildung und Verständigung Mittelhessen e.V. Alle Rechte vorbehalten.</p>
          <p className="mt-2">Made with ❤️ for the community.</p>
        </div>
      </div>

      <LegalModal 
        isOpen={activeModal === 'impressum'} 
        onClose={() => setActiveModal('none')} 
        title="Impressum" 
        content={impressumContent} 
      />
      <LegalModal 
        isOpen={activeModal === 'privacy'} 
        onClose={() => setActiveModal('none')} 
        title="Datenschutzerklärung" 
        content={privacyContent} 
      />
      <LegalModal 
        isOpen={activeModal === 'satzung'} 
        onClose={() => setActiveModal('none')} 
        title="Satzung" 
        content={satzungContent} 
      />
      <LegalModal 
        isOpen={activeModal === 'donation'} 
        onClose={() => setActiveModal('none')} 
        title="Spendenbescheinigung" 
        content={donationContent} 
      />

      <CookieSettingsModal
        isOpen={activeModal === 'cookies'}
        onClose={() => setActiveModal('none')}
        onOpenPrivacyPolicy={() => setActiveModal('privacy')}
        onOpenImpressum={() => setActiveModal('impressum')}
      />

      {/* Floating Fingerprint Button on Bottom Left */}
      <CookieFingerprintButton
        onOpenPrivacyPolicy={() => setActiveModal('privacy')}
        onOpenImpressum={() => setActiveModal('impressum')}
      />
    </footer>
  );
}