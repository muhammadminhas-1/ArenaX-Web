import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { AndroidPhone, FadingScreen } from '@/components/ui/android-phone';
import { cn } from '@/lib/utils';

const ease = [0.16, 1, 0.3, 1] as const;

const CHAPTERS = [
  { label: 'Matches', title: 'Browse matches', text: 'Each card shows the entry in AX, the prize pool and the slots left.', screen: '/app/tournaments.webp', alt: 'ArenaX app: Bermuda tournament list with prize pools and entry fees' },
  { label: 'Register', title: 'Register and get the room', text: 'After you register, the room ID and password show up here before the start.', screen: '/app/details.webp', alt: 'ArenaX app: tournament details with entry, prize pool, players and check-in' },
  { label: 'Standings', title: 'Check the standings', text: 'The leaderboard updates when the host posts the results.', screen: '/app/leaderboard.webp', alt: 'ArenaX app: Battle Royale leaderboard with podium and player standings' },
  { label: 'Wallet', title: 'Withdraw your winnings', text: 'Prize money goes to your Winning balance. Entry fees come from your Play balance.', screen: '/app/wallet.webp', alt: 'ArenaX app: wallet with play balance, winning balance and transactions' },
];

const MOBILE_QUERY = '(max-width: 767px)';

function useIsMobile() {
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const on = () => setMobile(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return mobile;
}

function StepText({ active, reduce, center }: { active: number; reduce: boolean | null; center?: boolean }) {
  const c = CHAPTERS[active];
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={c.label}
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? undefined : { opacity: 0, y: -10 }}
        transition={{ duration: 0.4, ease }}
      >
        <p className={cn('flex items-center gap-2 text-sm font-medium text-[#C4C4C8]', center && 'justify-center')}>
          <span className="h-1.5 w-1.5 rounded-full bg-[#3ECF8E]" aria-hidden="true" />
          {active + 1} of {CHAPTERS.length} · {c.label}
        </p>
        <h3 className="mt-2 text-[1.75rem] font-semibold leading-[1.08] tracking-[-0.035em] text-[#F4F4F4] md:text-[2.6rem]">{c.title}</h3>
        <p className={cn('mt-3 max-w-sm text-[15px] leading-relaxed text-[#B4B4BA] md:mt-4 md:text-base', center && 'mx-auto')}>{c.text}</p>
      </motion.div>
    </AnimatePresence>
  );
}

function Phone({ active, className }: { active: number; reduce?: boolean | null; className?: string }) {
  const c = CHAPTERS[active];
  return (
    <div className="relative mx-auto">
      <AndroidPhone className={className}>
        <FadingScreen src={c.screen} alt={c.alt} />
      </AndroidPhone>
      {/* Preload the other screens */}
      <div className="hidden" aria-hidden="true">
        {CHAPTERS.map((s) => <img key={s.screen} src={s.screen} alt="" loading="lazy" />)}
      </div>
    </div>
  );
}

/* Phones: the section pins to the screen. Each scroll step shows the next screen and its text.
   The page scrolls on only after the last screen. */
function MobileShowcase() {
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setActive(Math.min(CHAPTERS.length - 1, Math.max(0, Math.floor(v * CHAPTERS.length))));
  });

  const jump = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const step = (el.offsetHeight - window.innerHeight) / CHAPTERS.length;
    window.scrollTo({ top: top + step * i + 4, behavior: 'smooth' });
  };

  return (
    <section className="relative px-5 text-[#F4F4F4]" id="app-showcase" aria-labelledby="journey-title">
      <div ref={track} style={{ height: `${CHAPTERS.length * 85 + 15}svh` }}>
        <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center gap-3 pb-3 pt-[76px] text-center">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(62,207,142,0.16),transparent_65%)]" aria-hidden="true" />
          <h2 id="journey-title" className="relative text-xl font-semibold tracking-[-0.03em] text-[#F4F4F4]"><span className="font-medium text-[#F4F4F4]/55">Inside</span> the app</h2>

          {/* Room for the longest step text (two-line title) so the phone never moves under it */}
          <div className="relative min-h-[150px] w-full shrink-0" aria-live="polite">
            <StepText active={active} reduce={reduce} center />
          </div>

          {/* The phone takes whatever height is left and sizes itself to it */}
          <div className="relative flex min-h-0 w-full flex-1 items-start justify-center [container-type:size]">
            <Phone active={active} reduce={reduce} className="w-[min(260px,calc((100cqh-46px)*0.463))]" />
          </div>

          {/* Progress: one segment per screen; tap to jump */}
          <div className="relative mt-1 grid w-full max-w-xs grid-cols-4 gap-2" role="tablist" aria-label="App screens">
            {CHAPTERS.map((ch, i) => (
              <button key={ch.label} type="button" role="tab" aria-selected={active === i} aria-label={ch.label} onClick={() => jump(i)} className="py-2">
                <span className="block h-[3px] overflow-hidden rounded-full bg-white/15">
                  <motion.span
                    className="block h-full origin-left bg-[#3ECF8E]"
                    animate={{ scaleX: i <= active ? 1 : 0 }}
                    transition={{ duration: reduce ? 0 : 0.35, ease }}
                  />
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* One row in the right-hand list. Its text turns from grey to white as you scroll into its step,
   and back to grey as you scroll past. The line under it fills over the length of the step. */
function StepRow({ i, active, progress, onPick }: { i: number; active: boolean; progress: MotionValue<number>; onPick: (i: number) => void }) {
  const n = CHAPTERS.length;
  const a = i / n;
  const b = (i + 1) / n;
  const lead = 0.35 / n;
  const title = useTransform(progress, [a - lead, a + 0.02, b - 0.02, b + lead], ['#5E5E66', '#F4F4F4', '#F4F4F4', '#5E5E66']);
  const sub = useTransform(progress, [a - lead, a + 0.02, b - 0.02, b + lead], ['#4A4A52', '#B4B4BA', '#B4B4BA', '#4A4A52']);
  const fill = useTransform(progress, [a, b], [0, 1]);
  const ch = CHAPTERS[i];
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={() => onPick(i)}
      className="relative flex flex-1 flex-col justify-center px-5 text-left"
    >
      <motion.span className="block text-xl font-semibold tracking-[-0.02em]" style={{ color: title }}>{ch.label}</motion.span>
      <motion.span className="mt-1 block text-[15px]" style={{ color: sub }}>{ch.title}</motion.span>
      <span className="absolute inset-x-5 bottom-0 h-[2px] overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <motion.span className="block h-full origin-left bg-[#3ECF8E]" style={{ scaleX: fill }} />
      </span>
    </button>
  );
}

/* Tablets and desktops: the section pins to the screen. Each scroll step shows the next app screen,
   the text on the left changes, and the matching row on the right turns white. The page moves on after the last screen. */
function DesktopShowcase() {
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setActive(Math.min(CHAPTERS.length - 1, Math.max(0, Math.floor(v * CHAPTERS.length))));
  });

  const jump = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const step = (el.offsetHeight - window.innerHeight) / CHAPTERS.length;
    window.scrollTo({ top: top + step * i + 4, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <section className="relative px-5 text-[#F4F4F4] sm:px-6" id="app-showcase" aria-labelledby="journey-title">
      <div ref={track} style={{ height: `${CHAPTERS.length * 75 + 25}svh` }}>
        <div className="sticky top-0 flex h-[100svh] items-center pb-4 pt-[80px]">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(62,207,142,0.16),transparent_65%)]" aria-hidden="true" />

          <div className="relative mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto] items-stretch gap-12 lg:grid-cols-[1fr_auto_1fr] lg:gap-16">
            {/* Copy */}
            <div className="self-center text-left">
              <h2 id="journey-title" className="text-[2.4rem] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-5xl lg:text-[3.4rem]">
                <span className="font-medium text-[#F4F4F4]/55">Inside</span> the app
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-[#C4C4C8] md:text-lg">Screens from the ArenaX Android app.</p>
              <div className="mt-8 min-h-[170px]" aria-live="polite">
                <StepText active={active} reduce={reduce} />
              </div>
              <div className="mt-4">
                <a className="ag-link" href="#download">Download the app <ChevronRight size={18} /></a>
              </div>
            </div>

            {/* Phone: sized to fit the screen height */}
            <Phone active={active} reduce={reduce} className="w-[min(340px,calc((100svh-150px)*0.463))]" />

            {/* Steps: a column exactly as tall as the phone */}
            <div className="hidden flex-col gap-2 lg:flex" role="tablist" aria-label="App screens">
              {CHAPTERS.map((ch, i) => (
                <StepRow key={ch.label} i={i} active={active === i} progress={scrollYProgress} onPick={jump} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AppExperienceShowcase() {
  return useIsMobile() ? <MobileShowcase /> : <DesktopShowcase />;
}
