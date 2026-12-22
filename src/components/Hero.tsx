import { useEffect, useState } from 'react';
import { ArrowDown, Download } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AndroidPhone } from '@/components/ui/android-phone';
import { trackDownload } from '../utils/analytics';
import { APK_FILE, APK_URL, APP_VERSION } from '../data/app';

const ease = [0.16, 1, 0.3, 1] as const;

// Three real app screens, fanned like cards: matches on the left, the room in front, the wallet on the right
const PHONES = [
  { src: '/app/tournaments.webp', alt: 'ArenaX app: list of Bermuda tournaments with entry fees and prize pools', slot: -1 },
  { src: '/app/details.webp', alt: 'ArenaX app: tournament details with entry, prize pool, players and room access', slot: 0 },
  { src: '/app/wallet.webp', alt: 'ArenaX app: wallet with Play Balance and Winning Balance', slot: 1 },
];

function useWide() {
  const q = '(min-width: 640px)';
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return wide;
}

function PhoneFan() {
  const reduce = useReducedMotion();
  const wide = useWide();
  const [open, setOpen] = useState(false);
  const w = wide ? 230 : 150;
  const spread = (wide ? 150 : 92) * (open ? 1.18 : 1);
  const tilt = open ? 15 : 11;

  return (
    <div
      className="relative mx-auto h-[360px] w-full max-w-[560px] sm:h-[540px] xl:translate-x-10"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(62,207,142,0.3),transparent_65%)] sm:h-[560px] sm:w-[560px]" aria-hidden="true" />
      {PHONES.map((p, i) => (
        <motion.div
          key={p.src}
          className="absolute left-1/2 top-2 origin-bottom"
          style={{ width: w, marginLeft: -w / 2, zIndex: p.slot === 0 ? 3 : 1 }}
          initial={reduce ? false : { opacity: 0, y: 80, x: 0, rotate: 0 }}
          animate={{ opacity: 1, x: p.slot * spread, y: p.slot === 0 ? 0 : wide ? 34 : 22, rotate: p.slot * tilt, scale: p.slot === 0 ? 1 : 0.92 }}
          transition={{ type: 'spring', stiffness: 120, damping: 20, delay: reduce ? 0 : open ? 0 : 0.25 + i * 0.08 }}
        >
          <AndroidPhone>
            <img src={p.src} alt={p.alt} width={600} height={1295} className="absolute inset-0 h-full w-full object-contain" />
          </AndroidPhone>
        </motion.div>
      ))}
    </div>
  );
}

/* What your skill turns into. Each phrase slides up from below and the old one leaves through the top. */
const PHRASES = ['prize money', 'an esports career', 'a winning streak'];

function RotatingPhrase({ delay }: { delay: number }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    let interval: number | undefined;
    // First change waits until the headline has finished coming in
    const kick = window.setTimeout(() => {
      interval = window.setInterval(() => setI((n) => (n + 1) % PHRASES.length), 3000);
    }, (delay + 2) * 1000);
    return () => {
      window.clearTimeout(kick);
      if (interval) window.clearInterval(interval);
    };
  }, [reduce, delay]);

  return (
    <motion.span
      className="relative block h-[1.3em] overflow-hidden text-[0.8em] sm:text-[1em] xl:text-[0.9em]"
      initial={reduce ? false : { opacity: 0, y: 28, filter: 'blur(10px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.8, delay, ease }}
    >
      <AnimatePresence initial={false}>
        <motion.span
          key={PHRASES[i]}
          className="absolute inset-x-0 top-0 text-center xl:text-left"
          initial={reduce ? false : { y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={reduce ? undefined : { y: '-100%', opacity: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          <span className="relative inline-block whitespace-nowrap pb-3">
            <motion.span
              className="bg-[linear-gradient(100deg,#1FA36A_0%,#3ECF8E_25%,#C8FFE3_45%,#3ECF8E_60%,#1FA36A_100%)] bg-[length:250%_100%] bg-clip-text font-extrabold text-transparent [filter:drop-shadow(0_0_24px_rgba(62,207,142,0.35))]"
              animate={reduce ? undefined : { backgroundPosition: ['100% 50%', '-150% 50%'] }}
              transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 0.4, ease: 'easeInOut', delay: 0.6 }}
            >
              {PHRASES[i]}
            </motion.span>
            {/* hand-drawn underline, drawn again for each phrase */}
            <svg className="absolute bottom-0.5 left-0 h-[0.32em] w-full overflow-visible" viewBox="0 0 300 16" preserveAspectRatio="none" aria-hidden="true">
              <motion.path
                d="M4 11 C 70 3, 150 2, 220 7 S 290 12, 296 6"
                fill="none"
                stroke="#3ECF8E"
                strokeWidth="5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.35, ease: 'easeInOut' }}
              />
            </svg>
          </span>
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

/* The headline: quiet lead-in words, bold middle, then a rotating phrase in heavy, shimmering green with a hand-drawn underline.
   Each word rises out of a blur, one after another. */
function HeroTitle() {
  const reduce = useReducedMotion();
  const word = (text: string, i: number, className: string) => (
    <motion.span
      key={`${text}-${i}`}
      className={`inline-block ${className}`}
      initial={reduce ? false : { opacity: 0, y: 28, filter: 'blur(10px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.7, delay: 0.08 * i, ease }}
    >
      {text}
    </motion.span>
  );
  const quiet = ['Turn', 'your'];
  const bold = ['Gaming', 'skill', 'into'];
  const last = quiet.length + bold.length;

  return (
    <h1 id="hero-title" className="text-[2.7rem] leading-[1.02] tracking-[-0.04em] sm:text-6xl lg:text-[3.9rem]">
      {quiet.map((w, i) => <span key={w}>{word(w, i, 'font-medium text-[#F4F4F4]/55')}{' '}</span>)}
      {bold.map((w, i) => <span key={w}>{word(w, quiet.length + i, 'font-bold text-[#F4F4F4]')}{' '}</span>)}
      <RotatingPhrase delay={0.08 * last + 0.05} />
    </h1>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  const rise = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease } });

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden text-[#F4F4F4]">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {/* A faint, blurred layer of game art: a hint of Free Fire, kept away from the headline by a mask */}
        <img
          src="/art/bg-hero.webp"
          alt=""
          className="absolute inset-0 h-full w-full scale-110 object-cover object-[65%_30%] opacity-[0.22] [filter:blur(6px)_saturate(0.7)] [mask-image:radial-gradient(70%_80%_at_75%_45%,black_20%,transparent_75%)]"
          {...{ fetchpriority: 'low' }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(50%_60%_at_78%_50%,rgba(62,207,142,0.14),transparent_70%)]" />
      </div>

      <div className="mx-auto grid min-h-[100svh] w-full max-w-6xl items-center gap-6 px-5 pb-14 pt-28 xl:grid-cols-[1.1fr_1fr] xl:gap-4 xl:pb-10">
        <div className="text-center xl:text-left">
          <HeroTitle />
          <motion.p {...rise(0.12)} className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-[#C4C4C8] md:text-lg xl:mx-0">
            Join Free Fire tournaments in Pakistan. Pay the entry in AX and get the room ID and password in the ArenaX Android app.
          </motion.p>
          <motion.div {...rise(0.24)} className="mt-8 flex flex-col justify-center gap-3 sm:flex-row xl:justify-start">
            <a className="ag-btn whitespace-nowrap" href={APK_URL} onClick={() => trackDownload(APK_FILE, 'Android', APP_VERSION)}>
              <Download size={18} strokeWidth={2.5} /> Download for Android
            </a>
            <a className="ag-btn ag-btn--ghost whitespace-nowrap" href="#tournaments">See the formats <ArrowDown size={17} /></a>
          </motion.div>
          <motion.ul {...rise(0.32)} className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-sm text-[#8A8A92] xl:justify-start">
            {['1 AX = 1 PKR', '48 players in a Bermuda room', `Android APK, v${APP_VERSION}`].map((fact) => (
              <li key={fact} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3ECF8E]" aria-hidden="true" />
                {fact}
              </li>
            ))}
          </motion.ul>
        </div>

        <PhoneFan />
      </div>
    </section>
  );
}
