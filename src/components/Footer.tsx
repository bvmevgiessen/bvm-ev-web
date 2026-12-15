import React, { useState } from 'react';
import { Mail, MapPin, Send, CheckCircle2, AlertCircle, Fingerprint, ChevronDown } from 'lucide-react';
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
  general: 'Allgemeine Frage',
  membership: 'Mitgliedschaft',
  support: 'Unterstützung',
  event: 'Veranstaltungsanfrage'
};

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [activeModal, setActiveModal] = useState<'none' | 'impressum' | 'privacy' | 'satzung' | 'donation' | 'cookies'>('none');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState<'' | OfficeKey>('');
  const [inquiryType, setInquiryType] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [sentOffice, setSentOffice] = useState<{ label: string; email: string } | null>(null);
  const [fallbackMailtoHref, setFallbackMailtoHref] = useState<string>('');

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');
    setFallbackMailtoHref('');

    const cleanName = sanitizeInput(name);
    const cleanEmail = sanitizeInput(email);
    const cleanSubject = sanitizeInput(subject);
    const cleanMessage = sanitizeInput(message);

    if (!cleanName || cleanName.length < 2) {
      setStatus('error');
      setErrorMessage('Bitte geben Sie Ihren Namen ein.');
      return;
    }

    if (!validateEmail(cleanEmail)) {
      setStatus('error');
      setErrorMessage('Bitte geben Sie eine gültige E-Mail-Adresse ein.');
      return;
    }

    if (!location || !(location in OFFICE_CONFIG)) {
      setStatus('error');
      setErrorMessage('Bitte wählen Sie einen Standort (Gießen oder Wetzlar) aus.');
      return;
    }

    if (!inquiryType) {
      setStatus('error');
      setErrorMessage('Bitte wählen Sie einen Anfragetyp aus.');
      return;
    }

    if (!cleanSubject || !cleanMessage) {
      setStatus('error');
      setErrorMessage('Bitte füllen Sie Betreff und Nachricht aus.');
      return;
    }

    const office = OFFICE_CONFIG[location];
    const inquiryLabel = INQUIRY_LABELS[inquiryType] || inquiryType;
    const formattedSubject = `[BVM Kontakt – ${office.label} | ${inquiryLabel}] ${cleanSubject}`;
    const mailtoBody =
      `Name: ${cleanName}\n` +
      `E-Mail: ${cleanEmail}\n` +
      `Standort: ${office.label}\n` +
      `Anfragetyp: ${inquiryLabel}\n\n` +
      `${cleanMessage}`;
    const mailtoUrl = `mailto:${office.email}?subject=${encodeURIComponent(formattedSubject)}&body=${encodeURIComponent(mailtoBody)}`;

    setStatus('submitting');

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(office.email)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          Name: cleanName,
          email: cleanEmail,
          Standort: `${office.label} (${office.address})`,
          Anfragetyp: inquiryLabel,
          Betreff: cleanSubject,
          Nachricht: cleanMessage,
          _replyto: cleanEmail,
          _subject: formattedSubject,
          _template: 'table',
          _captcha: 'false'
        })
      });

      const data = await response.json().catch(() => ({}));
      const isSuccess = response.ok && (data?.success === true || data?.success === 'true');

      if (isSuccess) {
        setSentOffice({ label: office.label, email: office.email });
        setStatus('success');
        setName('');
        setEmail('');
        setLocation('');
        setInquiryType('');
        setSubject('');
        setMessage('');
      } else {
        const rawMsg = typeof data?.message === 'string' ? data.message : '';
        if (/activat/i.test(rawMsg)) {
          setErrorMessage(
            `Das Postfach ${office.email} muss noch einmalig über den Aktivierungslink von FormSubmit bestätigt werden. Bitte prüfen Sie den Posteingang von ${office.email} oder senden Sie Ihre Nachricht direkt per E-Mail.`
          );
        } else {
          setErrorMessage(
            `Die Nachricht konnte leider nicht direkt zugestellt werden. Bitte senden Sie Ihre Anfrage alternativ direkt an ${office.email}.`
          );
        }
        setFallbackMailtoHref(mailtoUrl);
        setStatus('error');
      }
    } catch (err) {
      console.error('[Kontaktformular] Submit error:', err);
      setErrorMessage(
        `Verbindungsfehler beim Senden an ${office.email}. Bitte nutzen Sie alternativ den direkten E-Mail-Link unten.`
      );
      setFallbackMailtoHref(mailtoUrl);
      setStatus('error');
    }
  };

  return (
    <footer id="contact" className="bg-brand-navy text-white pt-24 pb-12 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
        <div className="space-y-6">
          <Link to="/" className="flex items-center" aria-label="Zur Startseite von BVM e.V.">
            <Logo light className="scale-90 origin-left" />
          </Link>
          <p className="text-slate-400 leading-relaxed text-sm">
            Brücken bauen, Integration fördern und die Jugend stärken. Wir sind Ihr Partner für eine vielfältige Gemeinschaft in Mittelhessen.
          </p>
          <div className="flex gap-4">
            <a 
              href="https://facebook.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              aria-label="Besuchen Sie BVM e.V. auf Facebook" 
              className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-brand-teal transition-all text-white"
            >
              <Facebook size={18} />
              <span className="sr-only">Facebook</span>
            </a>
            <a 
              href="https://instagram.com/bvmev_giessen" 
              target="_blank" 
              rel="noopener noreferrer" 
              aria-label="Besuchen Sie BVM e.V. auf Instagram" 
              className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-brand-teal transition-all text-white"
            >
              <Instagram size={18} />
              <span className="sr-only">Instagram</span>
            </a>
            <a 
              href="https://x.com/bvmev_giessen" 
              target="_blank" 
              rel="noopener noreferrer" 
              aria-label="Besuchen Sie BVM e.V. auf X (Twitter)" 
              className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-brand-teal transition-all text-white"
            >
              <Twitter size={18} />
              <span className="sr-only">X (Twitter)</span>
            </a>
          </div>
          <div className="space-y-3 pt-4 border-t border-white/5">
            <div className="flex items-start gap-3 text-slate-400 text-sm">
              <MapPin size={18} className="text-brand-teal shrink-0 mt-0.5" />
              <div>
                <span>Siemensstr. 18, <br />35394 Gießen</span>
                <a href="mailto:giessen@bvm-ev.de" className="block text-xs text-brand-teal hover:text-white transition-colors mt-0.5">
                  giessen@bvm-ev.de
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3 text-slate-400 text-sm">
              <MapPin size={18} className="text-brand-teal shrink-0 mt-0.5" />
              <div>
                <span>Bahnhofstr. 22, <br />35576 Wetzlar</span>
                <a href="mailto:wetzlar@bvm-ev.de" className="block text-xs text-brand-teal hover:text-white transition-colors mt-0.5">
                  wetzlar@bvm-ev.de
                </a>
              </div>
            </div>
            <div className="flex items-center gap-3 text-slate-400 text-sm">
              <Mail size={18} className="text-brand-teal shrink-0" />
              <a href="mailto:bvmevgiessen@gmail.com" className="hover:text-white transition-colors">bvmevgiessen@gmail.com</a>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold mb-8 text-brand-teal">Schnellzugriff</h4>
          <ul className="space-y-4 text-slate-400 text-sm">
            <li><Link to="/aktuelles" className="text-white hover:text-brand-teal transition-colors font-semibold flex items-center gap-1.5">📰 Aktuelles & Feeds</Link></li>
            <li><Link to="/#home" className="hover:text-white transition-colors">Startseite</Link></li>
            <li><Link to="/#about" className="hover:text-white transition-colors">Über uns</Link></li>
            <li><Link to="/#impact" className="hover:text-white transition-colors">Unsere Impact</Link></li>
            <li><Link to="/#events" className="hover:text-white transition-colors">Veranstaltungen</Link></li>
            <li><Link to="/karriere" className="hover:text-white transition-colors">Karriere</Link></li>
            <li><Link to="/taetigkeitsbericht" className="hover:text-white transition-colors">Tätigkeitsbericht</Link></li>
            <li><Link to="/justicesquare" className="text-brand-teal hover:text-white transition-colors font-bold flex items-center gap-1.5">⚖️ JusticeSquare</Link></li>
            <li><Link to="/#contact" className="hover:text-white transition-colors">Kontakt</Link></li>
            <li><Link to="/admin/surveys" className="text-slate-500 hover:text-brand-teal transition-colors font-semibold">🔑 Admin-Dashboard</Link></li>
            <li><PWAInstallButton variant="footer" /></li>
          </ul>
        </div>

        <div className="lg:col-span-1">
          <h4 className="text-lg font-bold mb-8 text-brand-teal">Kontaktformular</h4>
          <FormShield formKey="footer_contact">
            <form onSubmit={handleContactSubmit} className="space-y-3">
              <input
                type="text"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                required
                autoComplete="name"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-brand-teal transition-colors"
              />

              <input
                type="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-Mail"
                required
                autoComplete="email"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-brand-teal transition-colors"
              />

              <div>
                <div className="relative">
                  <select
                    name="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value as '' | OfficeKey)}
                    required
                    aria-label="Standort auswählen"
                    className={`w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 pr-9 text-sm focus:outline-none focus:border-brand-teal transition-colors appearance-none cursor-pointer ${
                      location ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    <option value="" disabled className="bg-brand-navy text-slate-400">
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
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
                {location && (
                  <p className="text-[11px] text-brand-teal/90 mt-1 px-1 flex items-center gap-1">
                    <Mail size={11} className="shrink-0" />
                    <span>Empfänger: {OFFICE_CONFIG[location].email}</span>
                  </p>
                )}
              </div>

              <div className="relative">
                <select
                  name="inquiryType"
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value)}
                  required
                  aria-label="Anfragetyp auswählen"
                  className={`w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 pr-9 text-sm focus:outline-none focus:border-brand-teal transition-colors appearance-none cursor-pointer ${
                    inquiryType ? 'text-white' : 'text-slate-400'
                  }`}
                >
                  <option value="" disabled className="bg-brand-navy text-slate-400">
                    Anfragetyp auswählen
                  </option>
                  <option value="general" className="bg-brand-navy text-white">Allgemeine Frage</option>
                  <option value="membership" className="bg-brand-navy text-white">Mitgliedschaft</option>
                  <option value="support" className="bg-brand-navy text-white">Unterstützung</option>
                  <option value="event" className="bg-brand-navy text-white">Veranstaltungsanfrage</option>
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>

              <input
                type="text"
                name="subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Betreff"
                required
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-brand-teal transition-colors"
              />

              <textarea
                name="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ihre Nachricht"
                required
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-brand-teal transition-colors resize-none"
              />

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
                <div className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2.5 flex items-start gap-2 mt-2">
                  <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                  <span>
                    Nachricht erfolgreich an <strong>Büro {sentOffice.label}</strong> ({sentOffice.email}) gesendet!
                  </span>
                </div>
              )}

              {status === 'error' && errorMessage && (
                <div className="text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg p-2.5 space-y-1.5 mt-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-400" />
                    <span>{errorMessage}</span>
                  </div>
                  {fallbackMailtoHref && (
                    <a
                      href={fallbackMailtoHref}
                      className="inline-flex items-center gap-1.5 text-brand-teal hover:text-white underline font-semibold pl-5"
                    >
                      <Mail size={12} /> Direkt im E-Mail-Programm öffnen
                    </a>
                  )}
                </div>
              )}
            </form>
          </FormShield>
        </div>

        <div>
          <h4 className="text-lg font-bold mb-8 text-brand-teal">Rechtliches</h4>
          <ul className="space-y-4 text-slate-400 text-sm">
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
                className="hover:text-white transition-colors text-left flex items-center gap-1.5 cursor-pointer text-slate-300 font-medium"
              >
                <Fingerprint size={14} className="text-brand-teal" /> Cookie-Einstellungen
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

      <div className="max-w-7xl mx-auto px-6 py-0 border-t border-white/5 pt-8 text-center text-slate-500 text-xs">
        <p>© {currentYear} Bildung und Verständigung Mittelhessen e.V. Alle Rechte vorbehalten.</p>
        <p className="mt-2">Made with ❤️ for the community.</p>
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