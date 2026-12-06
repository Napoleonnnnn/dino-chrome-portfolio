import { useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Award,
  BadgeCheck,
  BookOpen,
  BrainCircuit,
  Briefcase,
  Coffee,
  Cpu,
  FileDown,
  Github,
  Globe,
  GraduationCap,
  Languages,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  MonitorSmartphone,
  Network,
  Presentation,
  RadioTower,
  Sparkles,
  Star,
  Trophy,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useCity, type Lang, type SpotId } from './store';
import { Portrait } from './Portrait';
import {
  ABOUT,
  AI_WORKS,
  AWARDS,
  CERTS,
  CONTACT,
  EDUCATION,
  EXPERIENCE,
  IOT_WORKS,
  PLACES,
  REPO_KEYWORDS,
  SKILLS,
  TEACHING,
  UI,
  type Work,
} from './content';

interface Repo {
  id: number;
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  isForked: boolean;
  topics: string[];
}

interface JourneyEntry {
  id: string;
  slug: string;
  title: string;
  summary: string;
  date: string;
  location: string | null;
}

export const SECTION_ICON: Record<SpotId, LucideIcon> = {
  about: Coffee,
  skills: Wrench,
  ai: BrainCircuit,
  iot: Cpu,
  journey: GraduationCap,
  contact: RadioTower,
};

const SKILL_ICON: Record<(typeof SKILLS)[number]['icon'], LucideIcon> = {
  ai: BrainCircuit,
  iot: Cpu,
  web: MonitorSmartphone,
  net: Network,
};

const useLang = () => useCity((s) => s.lang);

/* ───────────── building blocks ───────────── */

const list: Variants = { show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 26 } },
};

function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div variants={list} initial="hidden" animate="show" className={className}>
      {children}
    </motion.div>
  );
}

function Item({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div variants={item} className={className}>
      {children}
    </motion.div>
  );
}

/** <img> that quietly swaps to a styled fallback when the file isn't there (yet). */
function Img({ src, alt, className, fallback }: { src?: string; alt: string; className?: string; fallback: React.ReactNode }) {
  const [ok, setOk] = useState(true);
  if (!src || !ok) return <>{fallback}</>;
  return <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setOk(false)} className={className} />;
}

/** Placeholder art: accent gradient, dotted grid and a big faded icon. */
function Placeholder({ accent, icon: Icon, className = 'relative' }: { accent: string; icon: LucideIcon; className?: string }) {
  return (
    <div
      className={`flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${accent} 0%, ${accent}cc 55%, ${accent}88 100%)` }}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.9) 1px, transparent 1px)', backgroundSize: '14px 14px' }}
      />
      <Icon className="relative text-white/80" size={34} strokeWidth={1.5} />
    </div>
  );
}

function SectionTitle({ icon: Icon, children, accent }: { icon: LucideIcon; children: React.ReactNode; accent: string }) {
  return (
    <h4 className="mb-3 mt-7 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8a7d72] first:mt-0">
      <span className="grid h-6 w-6 place-items-center rounded-lg text-white" style={{ background: accent }}>
        <Icon size={13} />
      </span>
      {children}
    </h4>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border border-[#e3d5c3] bg-white/80 px-2.5 py-1 text-xs font-medium text-[#5b4f45]">{children}</span>;
}

function WorkCard({ w, lang, accent, icon, featured }: { w: Work; lang: Lang; accent: string; icon: LucideIcon; featured?: boolean }) {
  const title = (
    <h5 className="font-bold leading-snug text-[#2a2622]">
      {w.title[lang]}
      {w.link && <ArrowUpRight size={14} className="ml-1 inline -translate-y-px" />}
    </h5>
  );
  const meta = (
    <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: accent }}>
      {[w.org, w.when].filter(Boolean).join(' · ')}
    </div>
  );
  const body = (
    <div className={featured ? 'p-4' : 'min-w-0 flex-1'}>
      {meta}
      <div className="mt-1">{title}</div>
      <p className={`mt-1 text-sm leading-relaxed text-[#6b5f55] ${featured ? '' : 'line-clamp-3'}`}>{w.body[lang]}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        {w.tags.map((t) => (
          <span key={t} className="rounded-full px-2 py-0.5 text-[11px] font-medium" style={{ background: `${accent}14`, color: accent }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    w.link ? (
      <a href={w.link} target="_blank" rel="noreferrer" className="group block">
        {children}
      </a>
    ) : (
      <div className="group">{children}</div>
    );

  if (featured)
    return (
      <Wrapper>
        <div className="overflow-hidden rounded-2xl border border-[#e8dccb] bg-white shadow-sm transition group-hover:shadow-md">
          <div className="aspect-video overflow-hidden">
            <Img
              src={w.image}
              alt={w.title[lang]}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              fallback={<Placeholder accent={accent} icon={icon} className="relative h-full w-full" />}
            />
          </div>
          {body}
        </div>
      </Wrapper>
    );
  return (
    <Wrapper>
      <div className="flex gap-3 rounded-2xl border border-[#e8dccb] bg-white/80 p-3 transition group-hover:border-[#2a2622]/25 group-hover:bg-white">
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-28">
          <Img
            src={w.image}
            alt={w.title[lang]}
            className="h-full w-full object-cover"
            fallback={<Placeholder accent={accent} icon={icon} className="relative h-full w-full" />}
          />
        </div>
        {body}
      </div>
    </Wrapper>
  );
}

/** GitHub repos filtered into the AI Lab or IoT museum by keyword. */
function Repos({ kind, accent }: { kind: 'ai' | 'iot'; accent: string }) {
  const lang = useLang();
  const { data, isLoading, isError } = useQuery<Repo[]>({
    queryKey: ['github-repos'],
    queryFn: async () => {
      const res = await fetch('/api/projects/github');
      if (!res.ok) throw new Error('failed');
      return res.json();
    },
    staleTime: 5 * 60_000,
  });
  const words = REPO_KEYWORDS[kind];
  const repos = (data ?? []).filter((r) => {
    if (r.isForked) return false;
    const hay = [r.name, r.description ?? '', ...(r.topics ?? [])].join(' ').toLowerCase().replace(/[_]/g, '-');
    return words.some((w) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(hay));
  });

  if (isLoading) return <Loader2 className="mx-auto my-4 animate-spin text-[#8a7d72]" size={18} />;
  if (isError) return <p className="mt-6 text-sm text-[#8a7d72]">{UI.reposError[lang]}</p>;
  if (!repos.length) return null;
  return (
    <>
      <SectionTitle icon={Github} accent={accent}>
        {UI.fromGithub[lang]}
      </SectionTitle>
      <div className="grid gap-2 sm:grid-cols-2">
        {repos.slice(0, 6).map((r) => (
          <a
            key={r.id}
            href={r.homepage || r.url}
            target="_blank"
            rel="noreferrer"
            className="group flex flex-col justify-between rounded-xl border border-[#e8dccb] bg-white/70 p-3 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="break-all font-semibold text-[#2a2622]">{r.name}</span>
                <ArrowUpRight size={14} className="mt-0.5 shrink-0 text-[#a3968a] group-hover:text-[#2a2622]" />
              </div>
              {r.description && <div className="mt-0.5 line-clamp-2 text-xs text-[#6b5f55]">{r.description}</div>}
            </div>
            <div className="mt-2 flex gap-3 text-[11px] text-[#8a7d72]">
              {r.language && (
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full" style={{ background: accent }} /> {r.language}
                </span>
              )}
              {r.stars > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Star size={11} /> {r.stars}
                </span>
              )}
            </div>
          </a>
        ))}
      </div>
    </>
  );
}

/* ───────────── sections ───────────── */

function About() {
  const lang = useLang();
  const accent = PLACES.about.accent;
  const statIcons = [BookOpen, Briefcase, Presentation];
  return (
    <Stagger>
      <Item className="flex items-center gap-4">
        <Portrait className="w-28 sm:w-32" />
        <div>
          <div className="text-lg font-black leading-tight text-[#2a2622]">Akbar Permana</div>
          <div className="text-sm text-[#6b5f55]">{UI.role[lang]}</div>
          <div className="mt-1 inline-flex items-center gap-1 text-xs text-[#8a7d72]">
            <MapPin size={12} /> {UI.place[lang]}
          </div>
        </div>
      </Item>
      <Item className="mt-4 flex flex-wrap gap-1.5">
        {ABOUT.facts.map((f) => (
          <span key={f.en} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold" style={{ background: `${accent}14`, color: accent }}>
            <Sparkles size={11} /> {f[lang]}
          </span>
        ))}
      </Item>
      <Item>
        <p className="mt-4 text-[15px] leading-relaxed text-[#4f443b]">{ABOUT.intro[lang]}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-[#5b4f45]">{ABOUT.body[lang]}</p>
      </Item>
      <Item className="mt-5 grid grid-cols-3 gap-2">
        {ABOUT.stats.map((s, i) => {
          const Icon = statIcons[i];
          return (
            <div key={s.label.en} className="rounded-2xl border border-[#eadfce] bg-white/80 p-3">
              <Icon size={16} style={{ color: accent }} />
              <div className="mt-1 text-2xl font-black text-[#2a2622]">{s.value}</div>
              <div className="text-[11px] leading-tight text-[#6b5f55]">{s.label[lang]}</div>
            </div>
          );
        })}
      </Item>
      <Gallery images={ABOUT.gallery} accent={accent} />
      <Item className="mt-5 flex items-center gap-2 text-xs text-[#8a7d72]">
        <Languages size={14} /> {ABOUT.langs[lang]}
      </Item>
    </Stagger>
  );
}

/** Small photo strip; tiles whose image is missing are simply left out. */
function Gallery({ images, accent }: { images: string[]; accent: string }) {
  const [missing, setMissing] = useState<string[]>([]);
  const shown = images.filter((s) => !missing.includes(s));
  if (!shown.length) return null;
  return (
    <Item className="mt-5 grid grid-cols-3 gap-2">
      {shown.map((src) => (
        <div key={src} className="aspect-square overflow-hidden rounded-xl" style={{ background: `${accent}22` }}>
          <img
            src={src}
            alt=""
            loading="lazy"
            onError={() => setMissing((m) => [...m, src])}
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
          />
        </div>
      ))}
    </Item>
  );
}

function Skills() {
  const lang = useLang();
  const accent = PLACES.skills.accent;
  return (
    <Stagger className="space-y-3">
      {SKILLS.map((g) => {
        const Icon = SKILL_ICON[g.icon];
        return (
          <Item key={g.group.en} className="rounded-2xl border border-[#eadfce] bg-white/80 p-4">
            <div className="mb-2.5 flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl text-white" style={{ background: accent }}>
                <Icon size={18} />
              </span>
              <span className="font-bold text-[#2a2622]">{g.group[lang]}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {g.items.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </div>
          </Item>
        );
      })}
      <Item>
        <SectionTitle icon={BadgeCheck} accent={accent}>
          {UI.certs[lang]}
        </SectionTitle>
        <div className="grid gap-2 sm:grid-cols-2">
          {CERTS.map((c) => (
            <div key={c} className="flex items-start gap-2 rounded-xl border border-[#eadfce] bg-white/70 p-2.5 text-sm text-[#5b4f45]">
              <BadgeCheck size={16} className="mt-0.5 shrink-0" style={{ color: accent }} />
              {c}
            </div>
          ))}
        </div>
      </Item>
    </Stagger>
  );
}

function Works({ works, kind }: { works: Work[]; kind: 'ai' | 'iot' }) {
  const lang = useLang();
  const accent = PLACES[kind].accent;
  const icon = SECTION_ICON[kind];
  const [first, ...rest] = works;
  return (
    <Stagger>
      <Item>
        <SectionTitle icon={Sparkles} accent={accent}>
          {UI.highlights[lang]}
        </SectionTitle>
      </Item>
      {first && (
        <Item>
          <WorkCard w={first} lang={lang} accent={accent} icon={icon} featured />
        </Item>
      )}
      <div className="mt-2.5 space-y-2.5">
        {rest.map((w) => (
          <Item key={w.title.en}>
            <WorkCard w={w} lang={lang} accent={accent} icon={icon} />
          </Item>
        ))}
      </div>
      <Item>
        <Repos kind={kind} accent={accent} />
      </Item>
    </Stagger>
  );
}

function Logo({ src, name, accent }: { src?: string; name: string; accent: string }) {
  const initials = name
    .split(/[\s·]+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('');
  return (
    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#eadfce] bg-white">
      <Img
        src={src}
        alt={name}
        className="h-full w-full object-contain p-1"
        fallback={
          <div className="grid h-full w-full place-items-center text-xs font-black text-white" style={{ background: accent }}>
            {initials || name[0]}
          </div>
        }
      />
    </div>
  );
}

function Timeline({ items, accent }: { items: { title: string; sub: string; when: string; logo?: string; desc?: string }[]; accent: string }) {
  return (
    <div className="relative space-y-2">
      <div className="absolute bottom-4 left-5 top-4 w-px bg-[#e3d5c3]" />
      {items.map((it) => (
        <Item key={it.title + it.sub} className="relative flex items-start gap-3 rounded-xl p-1 transition hover:bg-white/60">
          <Logo src={it.logo} name={it.sub} accent={accent} />
          <div className="min-w-0 pt-0.5">
            <div className="font-semibold leading-snug text-[#2a2622]">{it.title}</div>
            <div className="text-sm text-[#6b5f55]">{it.sub}</div>
            <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: accent }}>
              {it.when}
            </div>
            {it.desc && <p className="mt-1 text-[13px] leading-relaxed text-[#6b5f55]">{it.desc}</p>}
          </div>
        </Item>
      ))}
    </div>
  );
}

function Journey() {
  const lang = useLang();
  const accent = PLACES.journey.accent;
  const { data } = useQuery<JourneyEntry[]>({
    queryKey: ['journeys'],
    queryFn: async () => {
      const res = await fetch('/api/journey');
      if (!res.ok) throw new Error('failed');
      return res.json();
    },
    retry: false,
  });
  return (
    <Stagger>
      <SectionTitle icon={GraduationCap} accent={accent}>
        {UI.education[lang]}
      </SectionTitle>
      <Timeline
        accent={accent}
        items={EDUCATION.map((e) => ({ title: e.school, sub: [e.degree[lang], e.note?.[lang]].filter(Boolean).join(' · '), when: e.when, logo: e.logo }))}
      />
      <SectionTitle icon={Briefcase} accent={accent}>
        {UI.experience[lang]}
      </SectionTitle>
      <Timeline accent={accent} items={EXPERIENCE.map((e) => ({ title: e.role[lang], sub: e.org, when: e.when, logo: e.logo, desc: e.desc?.[lang] }))} />
      <SectionTitle icon={Presentation} accent={accent}>
        {UI.teaching[lang]}
      </SectionTitle>
      <Timeline accent={accent} items={TEACHING.map((e) => ({ title: e.role[lang], sub: e.org, when: e.when, logo: e.logo, desc: e.desc?.[lang] }))} />
      <SectionTitle icon={Trophy} accent={accent}>
        {UI.awards[lang]}
      </SectionTitle>
      <div className="grid gap-2 sm:grid-cols-2">
        {AWARDS.map((a) => (
          <Item key={a.title.en} className="flex items-start gap-2.5 rounded-xl border border-[#eadfce] bg-white/70 p-2.5">
            <Award size={16} className="mt-0.5 shrink-0" style={{ color: accent }} />
            <div className="min-w-0">
              <div className="text-sm font-semibold leading-snug text-[#2a2622]">{a.title[lang]}</div>
              <div className="text-xs text-[#6b5f55]">
                {a.by} · <span style={{ color: accent }}>{a.when}</span>
              </div>
            </div>
          </Item>
        ))}
      </div>
      {!!data?.length && (
        <>
          <SectionTitle icon={BookOpen} accent={accent}>
            {UI.moreStories[lang]}
          </SectionTitle>
          <div className="space-y-2">
            {data.map((j) => (
              <Link key={j.id} to={`/journey/${j.slug}`} className="block rounded-xl border border-[#e8dccb] bg-white/60 p-3 hover:border-[#b5482a]/40">
                <div className="font-semibold text-[#2a2622]">{j.title}</div>
                <div className="text-xs text-[#6b5f55]">{j.summary}</div>
              </Link>
            ))}
          </div>
        </>
      )}
    </Stagger>
  );
}

function Contact() {
  const lang = useLang();
  const accent = PLACES.contact.accent;
  const links: { href: string; icon: LucideIcon; label: string; sub: string; color: string; download?: boolean }[] = [
    { href: `mailto:${CONTACT.email}`, icon: Mail, label: 'Email', sub: CONTACT.email, color: accent },
    { href: CONTACT.linkedin, icon: Linkedin, label: 'LinkedIn', sub: 'in/akbarpermana', color: accent },
    { href: CONTACT.github, icon: Github, label: 'GitHub', sub: 'Napoleonnnnn', color: accent },
    { href: CONTACT.cv, icon: FileDown, label: lang === 'id' ? 'Unduh CV' : 'Download CV', sub: 'PDF', color: accent, download: true },
    { href: CONTACT.site, icon: Globe, label: 'Website', sub: 'napoleonn.my.id', color: accent },
  ];
  return (
    <Stagger>
      <Item>
        <p className="text-[15px] leading-relaxed text-[#5b4f45]">{CONTACT.intro[lang]}</p>
      </Item>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {links.map((l, i) => (
          <Item key={l.label} className={i === 0 ? 'sm:col-span-2' : ''}>
            <a
              href={l.href}
              target={l.href.startsWith('mailto') ? undefined : '_blank'}
              rel="noreferrer"
              download={l.download || undefined}
              className="group flex items-center gap-3 rounded-2xl border border-[#eadfce] bg-white/80 p-3 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white" style={{ background: l.color }}>
                <l.icon size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-[#2a2622]">{l.label}</span>
                <span className="block truncate text-xs text-[#8a7d72]">{l.sub}</span>
              </span>
              <ArrowUpRight size={16} className="text-[#a3968a] transition group-hover:translate-x-0.5 group-hover:text-[#2a2622]" />
            </a>
          </Item>
        ))}
      </div>
    </Stagger>
  );
}

const BODIES: Record<SpotId, () => JSX.Element> = {
  about: About,
  skills: Skills,
  ai: () => <Works works={AI_WORKS} kind="ai" />,
  iot: () => <Works works={IOT_WORKS} kind="iot" />,
  journey: Journey,
  contact: Contact,
};

/* ───────────── panel shell ───────────── */

export function Panel() {
  const selected = useCity((s) => s.selected);
  const select = useCity((s) => s.select);
  const lang = useLang();

  return (
    <AnimatePresence mode="wait">
      {selected && (
        <motion.aside
          key={selected}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: 'spring', stiffness: 260, damping: 30 }}
          className="pointer-events-auto absolute inset-x-2 bottom-2 z-20 flex max-h-[68dvh] flex-col overflow-hidden rounded-3xl border border-[#eadfce] bg-[#fbf6ee]/95 shadow-2xl backdrop-blur-md md:inset-x-auto md:bottom-4 md:right-4 md:top-[4.75rem] md:max-h-none md:w-[min(500px,42vw)] short:inset-x-auto short:bottom-2 short:right-2 short:top-2 short:max-h-none short:w-[min(400px,52vw)]"
        >
          <PanelHero id={selected} lang={lang} onClose={() => select(null)} />
          <div className="overflow-y-auto overscroll-contain px-5 pb-6 pt-5 sm:px-6">
            {(() => {
              const Body = BODIES[selected];
              return <Body />;
            })()}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

function PanelHero({ id, lang, onClose }: { id: SpotId; lang: Lang; onClose: () => void }) {
  const place = PLACES[id];
  const Icon = SECTION_ICON[id];
  return (
    <div className="relative h-32 shrink-0 overflow-hidden sm:h-40 short:h-24">
      <Img src={place.cover} alt="" className="absolute inset-0 h-full w-full object-cover" fallback={<Placeholder accent={place.accent} icon={Icon} className="absolute inset-0" />} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
      {/* mobile drag-handle look */}
      <div className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-white/60 md:hidden" />
      <button
        onClick={onClose}
        aria-label={UI.close[lang]}
        className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/35 text-white backdrop-blur transition hover:bg-black/55"
      >
        <X size={18} />
      </button>
      <div className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-4 sm:p-5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white shadow-lg" style={{ background: place.accent }}>
          <Icon size={22} />
        </span>
        <div className="min-w-0 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/75">{place.name[lang]}</p>
          <h3 className="text-2xl font-black leading-tight tracking-tight">{place.section[lang]}</h3>
          <p className="truncate text-xs text-white/80">{place.tagline[lang]}</p>
        </div>
      </div>
    </div>
  );
}
