import { Link, useLocation } from 'react-router-dom';
import { ArrowUp, ArrowUpRight, Download } from 'lucide-react';
import { trackDownload } from '../utils/analytics';
import { APK_FILE, APK_URL, APP_VERSION } from '../data/app';

const NAV = [['Download', '/download'], ['Roadmap', '/games'], ['Organizers', '/organizers'], ['About', '/about'], ['Careers', '/careers'], ['FAQs', '/faq'], ['Support', '/contact']];
const LEGAL = [['Terms', '/terms'], ['Privacy', '/privacy'], ['Refunds', '/refund-policy'], ['Fair play', '/fair-play']];
const SOCIAL = [
  ['Instagram', 'https://www.instagram.com/arenaxbattlefield'],
  ['YouTube', 'https://youtube.com/@arenax_15'],
  ['Facebook', 'https://www.facebook.com/share/17NfG8Syiq/'],
];

const linkClass = 'inline-flex items-center gap-1.5 text-[15px] text-[#C4C4C8] transition-colors hover:text-[#3ECF8E]';

/* Footer on the same stage as the home hero: faint grid, green glow, mixed-weight closing line */
export default function Footer() {
  // The home page already ends with a Download section, so the closing line is left out there
  const path = useLocation().pathname;
  const showCta = path !== '/' && path !== '/download';
  const toTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  return (
    <footer className="relative isolate overflow-hidden border-t border-white/[0.07] bg-[#0B0D0C] px-5 pb-8 pt-16 text-[#F4F4F4] sm:px-6 md:pt-20" aria-label="Site footer">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(45%_60%_at_50%_0%,rgba(62,207,142,0.14),transparent_70%)]" />
        <div className="absolute inset-0 opacity-[0.05] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(60%_80%_at_50%_0%,black,transparent)]" />
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Closing line and download */}
        {showCta && (
        <div className="flex flex-col gap-6 border-b border-white/[0.07] pb-12 md:flex-row md:items-end md:justify-between">
          <p className="max-w-2xl text-[2rem] leading-[1.05] tracking-[-0.04em] sm:text-5xl">
            <span className="font-medium text-[#F4F4F4]/55">Your next match is</span>{' '}
            <span className="bg-[linear-gradient(100deg,#1FA36A,#3ECF8E_30%,#C8FFE3_50%,#3ECF8E_70%,#1FA36A)] bg-clip-text font-extrabold text-transparent">in the app</span>
          </p>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <a className="ag-btn whitespace-nowrap" href={APK_URL} onClick={() => trackDownload(APK_FILE, 'Android', APP_VERSION)}>
              <Download size={18} strokeWidth={2.5} /> Download for Android
            </a>
            <p className="text-sm text-[#8A8A92]">Version {APP_VERSION} · free · APK install</p>
          </div>
        </div>
        )}

        {/* Brand and links */}
        <div className={`grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr] ${showCta ? 'pt-12' : ''}`}>
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" aria-label="ArenaX home" className="inline-flex items-center gap-3">
              <img src="/logo.webp" alt="" width={40} height={40} className="h-10 w-10 object-contain [filter:drop-shadow(0_0_10px_rgba(62,207,142,0.45))]" />
              <span className="font-['Barlow_Condensed'] text-[2rem] font-extrabold uppercase leading-none">Arena<span className="text-[#3ECF8E]">X</span></span>
            </Link>
            <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-[#9A9AA2]">Free Fire tournaments for players in Pakistan.</p>
            <a className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#3ECF8E] transition-colors hover:text-[#8AF0C0]" href="mailto:arenasupprt@gmail.com">
              arenasupprt@gmail.com <ArrowUpRight size={15} />
            </a>
          </div>
          <nav aria-label="Explore" className="grid content-start gap-3">
            <h4 className="mb-1 text-[13px] font-medium text-[#6C6C74]">Explore</h4>
            {NAV.map(([label, to]) => <Link key={to} to={to} className={linkClass}>{label}</Link>)}
          </nav>
          <nav aria-label="Policies" className="grid content-start gap-3">
            <h4 className="mb-1 text-[13px] font-medium text-[#6C6C74]">Policies</h4>
            {LEGAL.map(([label, to]) => <Link key={to} to={to} className={linkClass}>{label}</Link>)}
          </nav>
          <nav aria-label="Social channels" className="grid content-start gap-3">
            <h4 className="mb-1 text-[13px] font-medium text-[#6C6C74]">Follow</h4>
            {SOCIAL.map(([label, href]) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {label} <ArrowUpRight size={13} />
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/[0.07] pt-6 text-[13px] leading-relaxed text-[#6C6C74] sm:flex-row sm:items-start sm:justify-between">
          <p className="max-w-2xl">
            © {new Date().getFullYear()} ArenaX. ArenaX is an independent tournament platform and is not affiliated with, endorsed or sponsored by Garena. Free Fire, its characters and artwork are trademarks of Garena.
          </p>
          <button type="button" onClick={toTop} className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#9A9AA2] transition-colors hover:text-[#3ECF8E]">
            Back to top <ArrowUp size={15} />
          </button>
        </div>
      </div>
    </footer>
  );
}
