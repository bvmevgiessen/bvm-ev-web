import { motion } from 'motion/react';
import { Target, Eye, Flower, Gamepad2, Stars, ExternalLink } from 'lucide-react';
import PuzzleBackground from './PuzzleBackground';
import SafeImage from './SafeImage';

export default function About() {
  const activities = [
    {
      title: 'Generationenarbeit',
      description: 'Besuche in lokalen Altenheimen, um Freude und Blumen zu den Senioren zu bringen.',
      icon: <Flower className="text-brand-orange" size={24} />,
      color: 'bg-orange-50',
    },
    {
      title: 'Soziale Vernetzung',
      description: 'Internationale Spieleabende, um lokale Jugendliche und Studenten zu verbinden.',
      icon: <Gamepad2 className="text-brand-teal" size={24} />,
      color: 'bg-teal-50',
    },
    {
      title: 'Frauen-Empowerment',
      description: 'Feier des Weltfrauentags und Muttertags mit speziellen lokalen Veranstaltungen.',
      icon: <Stars className="text-brand-navy" size={24} />,
      color: 'bg-slate-100',
    },
  ];

  return (
    <section id="about" className="bg-white py-24 overflow-hidden relative">
      <PuzzleBackground color="#0D9488" className="opacity-[0.02]" />
      <div className="section-padding relative z-10">
        <div className="grid lg:grid-cols-2 gap-20 items-center mb-32">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl aspect-square md:aspect-[4/3] bg-slate-100">
              <SafeImage
                src="https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&q=80&w=1200"
                alt="Gemeinschaftliches Treffen von Mitgliedern und Ehrenamtlichen des Vereins Bildung und Verständigung Mittelhessen e.V."
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                fallbackType="team"
              />
              <div className="absolute inset-0 bg-brand-teal/10 mix-blend-multiply pointer-events-none" />
            </div>
            
            <div className="absolute -bottom-10 -right-10 bg-white p-8 rounded-3xl shadow-2xl z-20 hidden md:block border border-slate-100">
              <div className="text-4xl font-extrabold tabular-nums text-brand-teal-text mb-1">2019</div>
              <div className="text-slate-600 font-bold uppercase text-xs tracking-widest">Seit Gründung aktiv</div>
            </div>
            
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-brand-orange/10 rounded-full -z-10 blur-2xl" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-5xl font-extrabold text-brand-navy mb-8">
              Über <span className="text-brand-teal-text whitespace-nowrap">BVM e.V.</span>
            </h2>
            
            <p className="text-lg text-slate-600 mb-10 leading-relaxed">
              Wir sind ein gemeinnütziger Verein, der sich der Förderung von Bildung, Integration und interkulturellem Dialog in der Region Mittelhessen verschrieben hat.
            </p>

            <div className="space-y-8">
              <div id="vision" className="flex gap-6 scroll-mt-24">
                <div className="w-14 h-14 bg-teal-50 rounded-2xl flex items-center justify-center shrink-0">
                  <Target className="text-brand-teal-text" size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-brand-navy mb-2">Unsere Vision</h3>
                  <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                    Eine inklusive Gesellschaft in Mittelhessen, in der kulturelle Vielfalt als Gewinn betrachtet wird.
                  </p>
                </div>
              </div>

              <div className="flex gap-6">
                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center shrink-0">
                  <Eye className="text-brand-orange-text" size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-brand-navy mb-2">Unsere Mission</h3>
                  <p className="text-slate-600 leading-relaxed text-sm md:text-base">
                    Brücken zwischen Menschen unterschiedlicher Herkunft bauen und Vorurteile durch Begegnung abbauen.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Mitgliedschaft & Verbände */}
        <motion.div
          id="mitgliedschaft"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="scroll-mt-24 mb-24 rounded-3xl bg-slate-50 border border-slate-100 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-teal-text mb-3">
              Verbände &amp; Netzwerke
            </p>
            <h3 className="text-2xl md:text-3xl font-extrabold text-brand-navy mb-3">
              Mitgliedschaft &amp; Verbände
            </h3>
            <p className="text-slate-600 leading-relaxed mb-5">
              Bildung und Verständigung Mittelhessen e.V. ist Mitglied im Regionalverband für Zivilgesellschaftliches Engagement (RZE).
            </p>
            <a
              href="https://www.rze-verband.de/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-bold text-brand-teal-text hover:text-brand-teal-text-hover transition-colors underline decoration-brand-teal-text/40 underline-offset-4"
            >
              Zur Website von rze-verband.de
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>

          <a
            href="https://www.rze-verband.de/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Zur Website des Regionalverbands für Zivilgesellschaftliches Engagement (RZE)"
            className="bg-white rounded-2xl border border-slate-200/80 px-6 py-4 shadow-sm hover:shadow-md transition-shadow shrink-0 inline-flex items-center justify-center"
          >
            <img
              src="/assets/aistudio/rze-logo_1de89687.png"
              alt="Logo: Regionalverband für Zivilgesellschaftliches Engagement (RZE)"
              width={434}
              height={130}
              loading="lazy"
              className="h-12 md:h-14 w-auto object-contain"
            />
          </a>
        </motion.div>

        {/* Community Activities */}
        <div className="bg-slate-900 rounded-[3rem] p-12 md:p-20 text-white relative overflow-hidden" data-surface="dark">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-teal/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          
          <div className="relative z-10">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Gemeinschaft erleben</h2>
              <p className="text-slate-300 max-w-xl mx-auto">Das soziale Gefüge unseres Vereins wird durch vielfältige Aktivitäten gestärkt.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {activities.map((activity, index) => (
                <motion.div
                  key={activity.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="p-8 rounded-[2rem] bg-white/5 border border-white/10 hover:bg-white/10 transition-all group"
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${activity.color}`}>
                    {activity.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-4 group-hover:text-teal-300 transition-colors">{activity.title}</h3>
                  <p className="text-slate-300 text-sm leading-relaxed">{activity.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}