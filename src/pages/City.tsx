import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { Moon, RotateCw, Sun } from 'lucide-react';
import { CityScene, HOME } from '@/city/Scene';
import { Panel, SECTION_ICON } from '@/city/Panel';
import { AnimatePresence, motion } from 'framer-motion';
import { useCity, type SpotId } from '@/city/store';
import { PLACES, UI } from '@/city/content';
import { LOW_END } from '@/city/quality';

const NAV_LABEL: Record<SpotId, { id: string; en: string }> = {
  about: { id: 'Tentang', en: 'About' },
  skills: { id: 'Keahlian', en: 'Skills' },
  ai: { id: 'AI / ML', en: 'AI / ML' },
  iot: { id: 'IoT', en: 'IoT' },
  journey: { id: 'Perjalanan', en: 'Journey' },
  contact: { id: 'Kontak', en: 'Contact' },
};

const NAV: SpotId[] = ['about', 'skills', 'ai', 'iot', 'journey', 'contact'];

/**
 * /city — Akbar's portfolio as a miniature tech city: each building is a section.
 */
export default function City() {
  const night = useCity((s) => s.night);
  const lang = useCity((s) => s.lang);
  const autoRotate = useCity((s) => s.autoRotate);
  const selected = useCity((s) => s.selected);
  const { setNight, setAutoRotate, setLang, select } = useCity.getState();
  const [dpr, setDpr] = useState(LOW_END ? Math.min(window.devicePixelRatio, 1.75) : 1.5);

  useEffect(() => {
    document.title = 'Akbar Permana — Computer Engineering · AI/ML & IoT';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && select(null);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.cursor = '';
    };
  }, [select]);

  const ink = night ? 'text-[#f6efe3]' : 'text-[#2a2622]';

  return (
    <div
      className="fixed inset-0 h-[100dvh] w-full overflow-hidden transition-[background] duration-1000"
      style={{
        background: night
          ? 'radial-gradient(120% 90% at 50% 8%, #2a3358 0%, #141a30 55%, #0b0f1d 100%)'
          : 'radial-gradient(120% 90% at 50% 8%, #d4e9f3 0%, #ece6e0 60%, #e2dbd3 100%)',
      }}
    >
      <Canvas
        shadows={LOW_END ? false : 'soft'}
        dpr={dpr}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        camera={{ fov: 32, position: HOME.cam.toArray() as [number, number, number], near: 0.5, far: 200 }}
      >
        <PerformanceMonitor onDecline={() => setDpr(LOW_END ? 1.25 : 1)} onIncline={() => setDpr(Math.min(window.devicePixelRatio, LOW_END ? 1.75 : 2))} />
        <Suspense fallback={null}>
          <CityScene />
        </Suspense>
      </Canvas>

      <header className={`pointer-events-none absolute left-0 top-0 p-4 pt-[max(1rem,env(safe-area-inset-top))] sm:p-7 ${ink}`}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.3em] opacity-60">{UI.place[lang]}</p>
        <h1 className="mt-1 text-2xl font-black leading-none tracking-tight sm:text-4xl">Akbar Permana</h1>
        <p className="mt-1.5 max-w-[15rem] text-sm opacity-70 sm:max-w-none">{UI.role[lang]}</p>
      </header>

      <div className="absolute right-3 top-3 z-30 flex gap-2 pt-[env(safe-area-inset-top)] sm:right-6 sm:top-6">
        <div className="flex rounded-full bg-white/80 p-1 shadow-lg backdrop-blur">
          {(['id', 'en'] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`rounded-full px-2.5 py-1 text-xs font-bold uppercase transition ${
                lang === l ? 'bg-[#2a2622] text-[#fbf6ee]' : 'text-[#2a2622] hover:bg-black/5'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          aria-label={UI.rotate[lang]}
          title={UI.rotate[lang]}
          className={`rounded-full p-2.5 shadow-lg backdrop-blur transition ${
            autoRotate ? 'bg-[#2a2622] text-[#fbf6ee]' : 'bg-white/80 text-[#2a2622] hover:bg-white'
          }`}
        >
          <RotateCw size={17} />
        </button>
        <button
          onClick={() => setNight(!night)}
          aria-label={night ? UI.day[lang] : UI.night[lang]}
          title={night ? UI.day[lang] : UI.night[lang]}
          className="rounded-full bg-white/80 p-2.5 text-[#2a2622] shadow-lg backdrop-blur transition hover:bg-white"
        >
          {night ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>

      <nav
        aria-label="Sections"
        className={`absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-all duration-300 sm:pb-5 ${
          selected ? 'pointer-events-none translate-y-4 opacity-0 md:pointer-events-auto md:translate-y-0 md:pr-[calc(min(500px,42vw)+1rem)] md:opacity-100' : 'opacity-100'
        }`}
      >
        <AnimatePresence>
          {!selected && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="rounded-full bg-[#2a2622]/70 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur"
            >
              {UI.hint[lang]}
            </motion.p>
          )}
        </AnimatePresence>
        <div
          className={`flex max-w-full gap-0.5 overflow-x-auto rounded-[1.4rem] p-1.5 shadow-2xl ring-1 backdrop-blur-xl [scrollbar-width:none] sm:gap-1 ${
            night ? 'bg-[#141a30]/75 ring-white/10' : 'bg-white/80 ring-black/5'
          }`}
        >
          {NAV.map((id) => {
            const Icon = SECTION_ICON[id];
            const active = selected === id;
            const accent = PLACES[id].accent;
            return (
              <button
                key={id}
                onClick={() => select(active ? null : id)}
                title={PLACES[id].name[lang]}
                aria-current={active ? 'page' : undefined}
                className="group relative flex min-w-[3.6rem] flex-col items-center gap-1 rounded-2xl px-2 py-1.5 sm:min-w-[4.6rem] sm:px-3 sm:py-2"
              >
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-2xl"
                    style={{ background: `${accent}22` }}
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span
                  className="relative grid h-8 w-8 place-items-center rounded-xl transition duration-200 group-hover:-translate-y-0.5 group-hover:scale-110 sm:h-9 sm:w-9"
                  style={
                    active
                      ? { background: accent, color: '#fff', boxShadow: `0 6px 16px -4px ${accent}` }
                      : { background: night ? 'rgba(255,255,255,0.08)' : 'rgba(42,38,34,0.06)', color: night ? '#f6efe3' : '#2a2622' }
                  }
                >
                  <Icon size={17} />
                </span>
                <span
                  className={`relative whitespace-nowrap text-[10.5px] font-semibold sm:text-xs ${night ? 'text-white/85' : 'text-[#2a2622]'}`}
                  style={active ? { color: accent } : undefined}
                >
                  {NAV_LABEL[id][lang]}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <Panel />
    </div>
  );
}
