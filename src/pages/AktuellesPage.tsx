import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router';
import {
  Newspaper,
  CalendarDays,
  BookOpen,
  MapPin,
  ArrowRight,
  ArrowUpRight,
  RefreshCw,
  X,
  Users,
  Quote,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Ticket,
  ExternalLink,
  Film,
  Calendar,
  Clock,
  Info,
  ShieldCheck
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Card3D from '../components/aktuelles/Card3D';
import NewsPhotoGallery from '../components/NewsPhotoGallery';
import NewsShareButtons from '../components/NewsShareButtons';
import EventCountdownBadge from '../components/EventCountdownBadge';
import { useAktuelles, formatDate, type NewsItem } from '../data/aktuelles';

const TEAL = '#0d9488';
const NAVY = '#0f172a';

function UpdatedBadge({ iso, testid }: { iso?: string; testid?: string }) {
  return (
    <span
      data-testid={testid}
      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 font-sans tabular-nums text-[11px] text-slate-600"
    >
      <RefreshCw size={11} /> Letzte Aktualisierung: {formatDate(iso)}
    </span>
  );
}

export default function AktuellesPage() {
  const feeds = useAktuelles();
  const [openNews, setOpenNews] = useState<NewsItem | null>(null);
  const [slide, setSlide] = useState(0);

  // Deep-link support: open news modal from hash e.g. #news-news-gazelle-film-frankfurt-2026 or ?news=...
  useEffect(() => {
    const handleUrlTarget = () => {
      const hash = window.location.hash;
      const searchParams = new URLSearchParams(window.location.search);
      const queryNews = searchParams.get('news');

      if (queryNews) {
        const found = feeds.news.find((n) => n.id === queryNews);
        if (found) {
          setOpenNews(found);
          return;
        }
      }

      if (hash && hash.startsWith('#news-')) {
        const targetId = hash.replace('#news-', '');
        const found = feeds.news.find((n) => n.id === targetId);
        if (found) {
          setOpenNews(found);
        }
      }
    };

    handleUrlTarget();
    window.addEventListener('hashchange', handleUrlTarget);
    return () => window.removeEventListener('hashchange', handleUrlTarget);
  }, [feeds.news]);

  const blogs = feeds.blogs;
  const nextSlide = () => setSlide((s) => (s + 1) % Math.max(blogs.length, 1));
  const prevSlide = () => setSlide((s) => (s - 1 + Math.max(blogs.length, 1)) % Math.max(blogs.length, 1));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* ============================ HERO ============================ */}
      <section
        className="relative overflow-hidden pt-[72px] text-white"
        style={{ backgroundColor: NAVY }}
        data-surface="dark"
        data-testid="aktuelles-hero"
      >
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #0d9488 0, transparent 40%), radial-gradient(circle at 80% 30%, #f97316 0, transparent 40%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-6 py-16 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 font-sans text-[11px] uppercase tracking-[0.2em] backdrop-blur">
                <Sparkles size={14} className="text-orange-300" /> BVM e.V.
              </div>
              <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                Aktuelles aus dem Verein
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
                Alle Neuigkeiten auf einen Blick – Vereins‑News des letzten Monats mit Vorschau,
                aktuelle Veranstaltungen und frische Blogbeiträge, gebündelt und interaktiv.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#news" data-testid="cta-news" className="inline-flex items-center gap-2 rounded-full bg-brand-teal px-6 py-3 text-sm font-bold text-white transition-all hover:bg-teal-600 hover:shadow-lg active:scale-95">
                  <Newspaper size={16} /> Alle News anzeigen
                </a>
                <a href="#events" data-testid="cta-events" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 transition-all hover:bg-brand-orange hover:text-white hover:shadow-lg active:scale-95">
                  <CalendarDays size={16} /> Events im Überblick
                </a>
                <a href="#blogs" data-testid="cta-blogs" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white transition-all hover:bg-white/10 active:scale-95">
                  <BookOpen size={16} /> Blogbeiträge
                </a>
              </div>
            </motion.div>

            {/* 3D animierte Karten */}
            <div className="relative hidden h-[380px] lg:block" data-testid="hero-3d-cards">
              {[
                { icon: Newspaper, label: 'News', color: TEAL, rot: -8, x: 0, y: 40, z: 30 },
                { icon: CalendarDays, label: 'Events', color: '#f97316', rot: 4, x: 180, y: 0, z: 60 },
                { icon: BookOpen, label: 'Blogs', color: '#6366f1', rot: 12, x: 340, y: 90, z: 10 },
              ].map((c, i) => (
                <motion.div
                  key={c.label}
                  initial={{ opacity: 0, y: 60, rotate: c.rot * 2 }}
                  animate={{ opacity: 1, y: c.y, rotate: c.rot }}
                  transition={{ delay: 0.15 * i, type: 'spring', stiffness: 60 }}
                  whileHover={{ y: c.y - 16, rotate: 0, scale: 1.05, zIndex: 40 }}
                  className="absolute flex h-56 w-44 flex-col justify-between rounded-3xl p-5 shadow-2xl"
                  style={{ left: c.x, background: c.color, zIndex: c.z }}
                >
                  <c.icon size={34} className="text-white" />
                  <div>
                    <p className="font-sans text-[10px] uppercase tracking-widest text-white/85">Aktuelles</p>
                    <p className="text-2xl font-extrabold text-white">{c.label}</p>
                  </div>
                  <div className="h-1.5 w-12 rounded-full bg-white/40" />
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================ NEWS ============================ */}
      <section id="news" className="scroll-mt-20 border-b border-slate-200 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-teal/10 px-3 py-1 font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-brand-teal-text">
              <Newspaper size={13} /> Vereins-News
            </div>
            <UpdatedBadge iso={feeds.lastUpdated?.news} testid="news-updated" />
          </div>
          <h2 className="mb-8 text-3xl font-extrabold tracking-tight text-brand-navy md:text-4xl">
            News des Vereins <span className="text-slate-600">– Rückblick & Vorschau</span>
          </h2>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {feeds.news.map((n, i) => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Card3D data-testid={`news-card-${n.id}`} className="h-full">
                  <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md">
                    <div className="relative h-52 overflow-hidden bg-slate-100">
                      <img
                        src={n.image}
                        alt={n.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.onerror = null;
                          if (n.gallery && n.gallery.length > 1 && n.gallery[1]?.url) {
                            target.src = n.gallery[1].url;
                          }
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-navy/50 to-transparent" />
                      <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-widest ${n.category === 'Vorschau' ? 'bg-brand-orange-text text-white' : 'bg-white/95 text-brand-teal-text'}`}>
                          {n.category}
                        </span>
                        {n.ticketLink && (
                          <span className="rounded-full bg-amber-500/95 backdrop-blur px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-sm inline-flex items-center gap-1">
                            <Ticket size={10} /> Screening 06.10.
                          </span>
                        )}
                        {n.isAutoGenerated && (
                          <span className="rounded-full bg-teal-900/80 backdrop-blur px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-teal-200">
                            Event-Rückblick
                          </span>
                        )}
                        {n.gallery && n.gallery.length > 0 && (() => {
                          const videoCount = n.gallery.filter(
                            (g) => g.type === 'video' || g.url.toLowerCase().endsWith('.mp4') || g.url.toLowerCase().endsWith('.webm')
                          ).length;
                          const photoCount = n.gallery.length - videoCount;
                          const label = videoCount > 0
                            ? `${photoCount} Fotos · ${videoCount} Video`
                            : `${photoCount} Fotos`;
                          return (
                            <span className="rounded-full bg-white/90 backdrop-blur px-2.5 py-0.5 text-[9px] font-bold text-brand-navy">
                              {label}
                            </span>
                          );
                        })()}
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <time className="font-sans tabular-nums text-[11px] font-medium uppercase tracking-wide text-slate-600">{formatDate(n.date)}</time>
                      <h3 className="mt-1 text-xl font-extrabold leading-snug text-brand-navy">{n.title}</h3>
                      {n.location && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-600">
                          <MapPin size={12} className="text-brand-teal-text" /> {n.location}
                        </p>
                      )}
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">{n.shortText}</p>
                      {n.privacyNotice && (
                        <p className="mt-3 inline-flex items-start gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] leading-snug text-slate-600">
                          <ShieldCheck size={13} className="mt-0.5 shrink-0 text-brand-teal-text" aria-hidden="true" />
                          <span>
                            <strong className="font-semibold text-brand-navy">Datenschutzhinweis:</strong>{' '}
                            {n.privacyNotice}
                          </span>
                        </p>
                      )}
                      
                      {/* Card Footer: Mehr erfahren + Ticket-Button + Teilen-Button */}
                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            data-testid={`news-more-${n.id}`}
                            onClick={() => setOpenNews(n)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-brand-teal px-3.5 py-2 text-xs sm:text-sm font-bold text-white transition-all hover:gap-2.5 hover:bg-teal-600 active:scale-95"
                          >
                            Mehr erfahren <ArrowRight size={14} />
                          </button>
                          {n.ticketLink && (
                            <a
                              href={n.ticketLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 hover:bg-amber-600 px-3.5 py-2 text-xs sm:text-sm font-bold text-white shadow-sm transition-all hover:scale-105 active:scale-95"
                            >
                              <Ticket size={13} /> {n.ticketLabel ? 'Tickets' : 'Tickets'} <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                        <NewsShareButtons
                          title={n.title}
                          shortText={n.shortText}
                          newsId={n.id}
                          variant="card"
                        />
                      </div>
                    </div>
                  </div>
                </Card3D>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ EVENTS ============================ */}
      <section id="events" className="scroll-mt-20 border-b border-slate-200 bg-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-orange/10 px-3 py-1 font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-brand-orange-text">
              <CalendarDays size={13} /> Aktuelle Events
            </div>
            <UpdatedBadge iso={feeds.lastUpdated?.events} testid="events-updated" />
          </div>
          <div className="mb-8 flex items-end justify-between">
            <h2 className="text-3xl font-extrabold tracking-tight text-brand-navy md:text-4xl">Veranstaltungen</h2>
            <Link to="/events" className="hidden items-center gap-1.5 text-sm font-bold text-brand-teal-text hover:gap-2.5 sm:inline-flex">
              Alle Events <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {feeds.events.map((e, i) => (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 3) * 0.07 }}
              >
                <Card3D data-testid={`event-card-${e.id}`} className="h-full">
                  <Link to={e.link} className="flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-md group">
                    <div className="relative h-44 overflow-hidden bg-slate-100">
                      <img
                        src={e.image}
                        alt={e.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.onerror = null;
                          if (target.src.includes('gazelle') && target.src.includes('poster')) {
                            target.src = '/assets/gazelle_film_still.jpeg';
                          }
                        }}
                      />
                      <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-brand-orange-text shadow-sm">
                        {e.category}
                      </span>
                      {/* Countdown Badge: noch X Tage */}
                      <EventCountdownBadge date={e.date} className="absolute right-4 top-4" />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <time className="font-sans tabular-nums text-[11px] font-medium uppercase tracking-wide text-slate-600">{formatDate(e.date)}</time>
                      <h3 className="mt-1 text-lg font-extrabold leading-snug text-brand-navy group-hover:text-brand-teal-text transition-colors">{e.title}</h3>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <MapPin size={12} className="text-brand-teal-text" /> {e.location}
                      </p>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">{e.description}</p>
                      <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-teal-text group-hover:gap-2.5 transition-all">
                        Details <ArrowRight size={14} />
                      </span>
                    </div>
                  </Link>
                </Card3D>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================ BLOGS (3D-Slider) ============================ */}
      <section id="blogs" className="scroll-mt-20 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-10 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-700">
              <BookOpen size={13} /> Aktuelle Blogbeiträge
            </div>
            <UpdatedBadge iso={feeds.lastUpdated?.blogs} testid="blogs-updated" />
          </div>
          <div className="mb-8 flex items-end justify-between">
            <h2 className="text-3xl font-extrabold tracking-tight text-brand-navy md:text-4xl">Aus dem Blog</h2>
            <div className="flex gap-2">
              <button type="button" data-testid="blog-prev" onClick={prevSlide} aria-label="Vorheriger Beitrag" className="rounded-full border border-slate-200 bg-white p-2.5 text-slate-600 transition-all hover:border-brand-teal hover:text-brand-teal active:scale-95">
                <ChevronLeft size={18} />
              </button>
              <button type="button" data-testid="blog-next" onClick={nextSlide} aria-label="Nächster Beitrag" className="rounded-full border border-slate-200 bg-white p-2.5 text-slate-600 transition-all hover:border-brand-teal hover:text-brand-teal active:scale-95">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="[perspective:1400px]">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {blogs.map((b, i) => {
                const offset = ((i - slide) % blogs.length + blogs.length) % blogs.length;
                const featured = offset === 0;
                return (
                  <motion.div
                    key={b.id}
                    data-testid={`blog-card-${b.id}`}
                    animate={{
                      rotateY: featured ? 0 : offset === 1 ? -6 : 6,
                      scale: featured ? 1 : 0.96,
                      opacity: featured ? 1 : 0.85,
                    }}
                    transition={{ type: 'spring', stiffness: 80 }}
                    className={`overflow-hidden rounded-3xl border bg-white shadow-md [transform-style:preserve-3d] ${featured ? 'border-brand-teal ring-1 ring-brand-teal/30' : 'border-slate-200'}`}
                  >
                    <Link to={b.link} className="flex h-full flex-col">
                      <div className="relative h-44 overflow-hidden">
                        <img src={b.image} alt={b.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" referrerPolicy="no-referrer" />
                        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-indigo-600">
                          {b.category}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <time className="font-sans tabular-nums text-[11px] font-medium uppercase tracking-wide text-slate-600">{formatDate(b.date)}</time>
                        <h3 className="mt-1 text-lg font-extrabold leading-snug text-brand-navy">{b.title}</h3>
                        <p className="mt-1 text-xs text-slate-600">von {b.author}</p>
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">{b.excerpt}</p>
                        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-teal-text">
                          Weiterlesen <ArrowRight size={14} />
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ============================ NEWS-MODAL ============================ */}
      <AnimatePresence>
        {openNews && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm sm:p-8"
            onClick={() => setOpenNews(null)}
            data-testid="news-modal"
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              {/* Modal Header */}
              <div className="relative bg-brand-navy p-6 pb-5 text-white" data-surface="dark">
                <button
                  type="button"
                  data-testid="news-modal-close"
                  onClick={() => setOpenNews(null)}
                  aria-label="Schließen"
                  className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white/90 transition-all hover:bg-white/20 active:scale-95"
                >
                  <X size={18} />
                </button>
                <div className="pr-10">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand-teal px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                      {openNews.category}
                    </span>
                    <time className="font-sans tabular-nums text-[11px] uppercase tracking-wide text-slate-200">
                      {formatDate(openNews.date)}
                    </time>
                  </div>
                  <h3 className="mt-2 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                    {openNews.title}
                  </h3>
                </div>
              </div>

              {/* Modal Scrollable Content */}
              <div className="max-h-[70vh] overflow-y-auto p-6 sm:p-8 space-y-6">
                {/* Foto-Galerie: Echte Fotos vom Treffen statt Symbolbild */}
                <NewsPhotoGallery
                  gallery={openNews.gallery}
                  fallbackImage={openNews.image}
                  title={openNews.title}
                />

                {openNews.privacyNotice && (
                  <div
                    role="note"
                    className="flex items-start gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm leading-relaxed text-slate-700"
                  >
                    <ShieldCheck size={17} className="mt-0.5 shrink-0 text-brand-teal-text" aria-hidden="true" />
                    <p>
                      <strong className="font-bold text-brand-navy">Datenschutzhinweis:</strong>{' '}
                      {openNews.privacyNotice}
                    </p>
                  </div>
                )}

                {openNews.location && (
                  <p className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600">
                    <MapPin size={15} className="text-brand-teal" /> {openNews.location}
                  </p>
                )}

                {/* Event Details & Ticket Box */}
                {(openNews.ticketLink || openNews.eventDetails) && (
                  <div className="rounded-2xl border-2 border-amber-500/30 bg-gradient-to-br from-amber-50/80 via-white to-orange-50/40 p-5 sm:p-6 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/60 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-sm">
                          <Film size={22} />
                        </div>
                        <div>
                          <span className="font-sans text-[11px] font-black uppercase tracking-wider text-amber-800">
                            Kino-Screening & Live-Q&A
                          </span>
                          <h4 className="text-lg font-extrabold text-brand-navy">
                            {openNews.eventDetails?.venue || 'ASTOR Film Lounge'}
                          </h4>
                        </div>
                      </div>

                      {openNews.ticketLink && (
                        <a
                          href={openNews.ticketLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 px-5 py-2.5 text-sm font-bold text-white shadow transition-all hover:scale-105 active:scale-95"
                        >
                          <Ticket size={16} /> Jetzt Tickets buchen <ExternalLink size={14} />
                        </a>
                      )}
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm text-slate-700">
                      {openNews.eventDetails?.dateFormatted && (
                        <div className="flex items-start gap-2.5 rounded-xl bg-white/90 p-3 border border-amber-100">
                          <Calendar size={16} className="mt-0.5 text-amber-600 shrink-0" />
                          <div>
                            <span className="block text-[11px] font-bold uppercase text-slate-600">Datum & Einlass</span>
                            <span className="font-semibold text-brand-navy">{openNews.eventDetails.dateFormatted}</span>
                            {openNews.eventDetails.doorsOpen && (
                              <span className="text-xs text-slate-600 block">Einlass ab {openNews.eventDetails.doorsOpen}</span>
                            )}
                          </div>
                        </div>
                      )}

                      {openNews.eventDetails?.time && (
                        <div className="flex items-start gap-2.5 rounded-xl bg-white/90 p-3 border border-amber-100">
                          <Clock size={16} className="mt-0.5 text-amber-700 shrink-0" />
                          <div>
                            <span className="block text-[11px] font-bold uppercase text-slate-600">Uhrzeit & Ablauf</span>
                            <span className="font-semibold text-brand-navy">{openNews.eventDetails.time}</span>
                            {openNews.eventDetails.runtime && (
                              <span className="text-xs text-slate-600 block">{openNews.eventDetails.runtime}</span>
                            )}
                          </div>
                        </div>
                      )}

                      {openNews.eventDetails?.address && (
                        <div className="flex items-start gap-2.5 rounded-xl bg-white/90 p-3 border border-amber-100">
                          <MapPin size={16} className="mt-0.5 text-amber-700 shrink-0" />
                          <div>
                            <span className="block text-[11px] font-bold uppercase text-slate-600">Veranstaltungsort</span>
                            <span className="font-semibold text-brand-navy">{openNews.eventDetails.venue}</span>
                            <span className="text-xs text-slate-600 block">{openNews.eventDetails.address}</span>
                          </div>
                        </div>
                      )}

                      {openNews.eventDetails?.language && (
                        <div className="flex items-start gap-2.5 rounded-xl bg-white/90 p-3 border border-amber-100">
                          <Info size={16} className="mt-0.5 text-amber-700 shrink-0" />
                          <div>
                            <span className="block text-[11px] font-bold uppercase text-slate-600">Sprache & Untertitel</span>
                            <span className="font-semibold text-brand-navy">{openNews.eventDetails.language}</span>
                            {openNews.eventDetails.subtitles && (
                              <span className="text-xs text-slate-600 block">{openNews.eventDetails.subtitles}</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {openNews.eventDetails?.note && (
                      <p className="mt-4 rounded-lg bg-amber-500/10 px-3.5 py-2 text-xs text-amber-900 leading-relaxed border border-amber-200/50">
                        🎟️ <strong>Wichtige Ticket-Info:</strong> {openNews.eventDetails.note}
                      </p>
                    )}
                  </div>
                )}

                <p className="text-base leading-relaxed text-slate-700">{openNews.shortText}</p>

                {/* Brücke / Verbindung zu den Erfahrungen der Vereinsmitglieder */}
                {openNews.customSectionContent && (
                  <div className="rounded-2xl border border-brand-teal/30 bg-gradient-to-br from-teal-50/70 via-white to-slate-50 p-5 sm:p-6 shadow-sm">
                    <div className="flex items-center gap-2.5 mb-3">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-teal text-white shadow-sm">
                        <Sparkles size={15} />
                      </div>
                      <h4 className="font-display text-xs font-black uppercase tracking-wider text-brand-navy">
                        {openNews.customSectionTitle || 'Verbindung zu unserem Verein'}
                      </h4>
                    </div>
                    <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-700">
                      {openNews.customSectionContent.split('\n\n').map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                  </div>
                )}

                {openNews.highlights.length > 0 && (
                  <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-5">
                    <h4 className="mb-3 font-display text-[11px] font-bold uppercase tracking-widest text-brand-navy">
                      Wichtige Ergebnisse & Kernpunkte
                    </h4>
                    <ul className="space-y-2.5">
                      {openNews.highlights.map((h, i) => (
                        <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-700">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-orange" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {openNews.speech && (
                  <div className="rounded-2xl border-l-4 border-brand-teal bg-brand-teal/5 p-5">
                    <Quote size={20} className="text-brand-teal-text" />
                    <p className="mt-2 text-sm italic leading-relaxed text-slate-700">{openNews.speech}</p>
                  </div>
                )}

                {openNews.persons.length > 0 && (
                  <div>
                    <p className="mb-3 inline-flex items-center gap-2 font-display text-[11px] font-bold uppercase tracking-widest text-brand-navy">
                      <Users size={14} className="text-brand-teal-text" />{' '}
                      {openNews.id.includes('gazelle')
                        ? 'Gäste & Mitwirkende des Abends'
                        : 'Delegation des BVM e.V.'}
                    </p>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {openNews.persons.map((p) => (
                        <div key={p.name} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                          <p className="text-sm font-bold text-brand-navy">{p.name}</p>
                          <p className="text-xs text-slate-600">{p.role}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Teilen-Button für WhatsApp & E-Mail */}
                <NewsShareButtons
                  title={openNews.title}
                  shortText={openNews.shortText}
                  newsId={openNews.id}
                  variant="modal"
                  className="mt-6"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}