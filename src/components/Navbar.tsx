import { useState, useEffect, useCallback, useId, useRef, type RefObject } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ChevronRight, DownloadCloud } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion, useMotionValue, useMotionValueEvent } from 'motion/react';
import { Button } from './primitives/Button';
import { trackButtonClick } from '../utils/analytics';
import { cn } from '../lib/utils';

interface NavItem {
  id: string;
  label: string;
  isSection?: boolean;
  path?: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'tournaments', label: 'Tournaments', isSection: true },
  { id: 'organizers', label: 'Organizers', path: '/organizers' },
  { id: 'how-it-works', label: 'How it works', isSection: true },
  { id: 'games', label: 'Roadmap', path: '/games' },
  { id: 'faq', label: 'FAQs', path: '/faq' },
];

// Scroll-spy anchor set, kept in sync with the sections rendered on the home page.
const sections = ['tournaments', 'how-it-works'];

// Prestige UI "navbar-condense" hysteresis: condense past 40px, expand again
// only near the very top so a pointer resting on the threshold never flickers.
const CONDENSE_AT = 40;
const EXPAND_AT = 8;

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const ring =
  'outline-none focus-visible:ring-2 focus-visible:ring-[#3ECF8E]/50 focus-visible:ring-offset-1 focus-visible:ring-offset-[#121212]';

const surface =
  'border border-white/[0.08] bg-[#161616] shadow-[0_1px_2px_rgba(0,0,0,0.4),0_24px_64px_-24px_rgba(0,0,0,0.95)] backdrop-blur-xl';

function useScrollY(ref: RefObject<HTMLElement | null>) {
  const y = useMotionValue(0);

  useEffect(() => {
    let source: HTMLElement | Window = window;
    let el = ref.current?.parentElement ?? null;
    while (el && el !== document.body) {
      if (/(auto|scroll|overlay)/.test(getComputedStyle(el).overflowY)) {
        source = el;
        break;
      }
      el = el.parentElement;
    }

    const read = () => {
      const top = source === window ? window.scrollY : (source as HTMLElement).scrollTop;
      y.set(Math.max(0, top));
    };
    read();
    source.addEventListener('scroll', read, { passive: true });
    return () => source.removeEventListener('scroll', read);
  }, [ref, y]);

  return y;
}

function useDismiss(
  open: boolean,
  close: () => void,
  refs: RefObject<HTMLElement | null>[],
  trigger?: RefObject<HTMLElement | null>
) {
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (refs.some((ref) => ref.current?.contains(target))) return;
      closeRef.current();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      closeRef.current();
      trigger?.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
    // refs are stable ref objects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

function MenuGlyph({ open }: { open: boolean }) {
  return (
    <span aria-hidden="true" className="relative block h-3 w-4">
      <span
        className={cn(
          'absolute left-0 top-[5px] h-[1.5px] w-4 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
          open ? 'rotate-45' : '-translate-y-[3px]'
        )}
      />
      <span
        className={cn(
          'absolute left-0 top-[5px] h-[1.5px] w-4 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
          open ? '-rotate-45' : 'translate-y-[3px]'
        )}
      />
    </span>
  );
}

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('');
  const [condensed, setCondensed] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const y = useScrollY(headerRef);
  const navigate = useNavigate();
  const location = useLocation();

  const isHomePage = location.pathname === '/';

  useMotionValueEvent(y, 'change', (value) => {
    if (!condensed && value > CONDENSE_AT) setCondensed(true);
    else if (condensed && value < EXPAND_AT) setCondensed(false);
  });

  useDismiss(mobileMenuOpen, () => setMobileMenuOpen(false), [panelRef, toggleRef], toggleRef);

  // Keep the capsule honest on reloads that begin mid-page.
  useEffect(() => {
    setCondensed(window.scrollY > CONDENSE_AT);
  }, []);

  // Reading progress + honest in-view section detection.
  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const winScroll = doc.scrollTop;
      const height = doc.scrollHeight - doc.clientHeight;
      setScrollProgress(height > 0 ? Math.min(100, Math.max(0, (winScroll / height) * 100)) : 0);

      if (!isHomePage) {
        setActiveSection('');
        return;
      }

      // Mark a nav item active only while its section actually crosses the header line.
      const probe = 132;
      let current = '';
      for (const sec of sections) {
        const el = document.getElementById(sec);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= probe && rect.bottom > probe) {
            current = sec;
            break;
          }
        }
      }
      setActiveSection(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage]);

  // Close the sheet whenever the route changes.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Dedicated overflow synchronisation: the sheet and the document never diverge.
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  // Crossing into the desktop layout retires the sheet instead of trapping scroll.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => {
      if (mq.matches) setMobileMenuOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [mobileMenuOpen]);

  const handleNavClick = useCallback(
    (item: NavItem) => {
      setMobileMenuOpen(false);
      document.body.style.overflow = '';

      if (item.path) {
        navigate(item.path);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (!item.isSection) return;

      if (!isHomePage) {
        navigate('/');
        setTimeout(() => {
          document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
        }, 160);
      } else {
        document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [isHomePage, navigate]
  );

  const handleDownloadClick = () => {
    trackButtonClick('download_app', 'navbar');
    setMobileMenuOpen(false);
    document.body.style.overflow = '';
  };

  const isItemActive = (item: NavItem) =>
    item.path ? location.pathname === item.path : isHomePage && activeSection === item.id;

  return (
    <MotionConfig reducedMotion="user">
      <header ref={headerRef} className="fixed inset-x-0 top-0 z-50 w-full">
        <div
          className={cn(
            'w-full border-b transition-[background-color,border-color] duration-300 motion-reduce:transition-none',
            condensed || mobileMenuOpen
              ? 'border-white/[0.07] bg-[#0F0F10]/85 backdrop-blur-xl'
              : 'border-transparent bg-gradient-to-b from-black/50 to-transparent'
          )}
        >
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-6">
          <div className="relative mx-auto flex h-[68px] items-center justify-between gap-4">
            {/* Brand lockup */}
            <Link
              to="/"
              aria-label="ArenaX home"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setActiveSection('home');
              }}
              className={cn('inline-flex shrink-0 items-center gap-2.5 rounded-lg', ring)}
            >
              <img
                src="/logo.webp"
                alt=""
                width={34}
                height={34}
                className="h-[34px] w-[34px] object-contain [filter:drop-shadow(0_0_10px_rgba(62,207,142,0.45))]"
              />
              <span className="font-['Barlow_Condensed'] text-[1.6rem] font-extrabold uppercase leading-none tracking-[0.02em] text-[#F4F4F4]">
                Arena<span className="text-[#3ECF8E]">X</span>
              </span>
            </Link>

            {/* Desktop navigation â€” quiet text rail that rides the condense */}
            <nav aria-label="Primary" className="hidden lg:flex items-center">
              {NAV_ITEMS.map((item) => {
                const active = isItemActive(item);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group relative whitespace-nowrap rounded-md px-4 py-2 text-[15px] font-medium tracking-[-0.01em] transition-colors duration-200',
                      active ? 'text-[#F4F4F4]' : 'text-[#9A9AA2] hover:text-[#F4F4F4]',
                      ring
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute inset-x-4 -bottom-[3px] h-[2px] origin-left rounded-full bg-[#3ECF8E] transition-transform duration-300',
                        active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100 group-hover:bg-white/40'
                      )}
                    />
                  </button>
                );
              })}
            </nav>

            {/* Actions */}
            <div className="flex flex-shrink-0 items-center gap-1.5">
              <Link
                to="/download"
                onClick={handleDownloadClick}
                className={cn(
                  'hidden h-10 items-center gap-2 rounded-full border border-[#3ECF8E]/50 bg-[#3ECF8E]/[0.08] px-5 text-[14px] font-semibold tracking-[-0.01em] text-[#3ECF8E] transition-colors duration-200 hover:border-[#3ECF8E] hover:bg-[#3ECF8E] hover:text-[#06170F] sm:inline-flex',
                  ring
                )}
              >
                <DownloadCloud className="h-4 w-4" strokeWidth={2.25} />
                Get the app
              </Link>

              <Link
                to="/download"
                onClick={handleDownloadClick}
                aria-label="Download the ArenaX app"
                className={cn(
                  'grid h-10 w-10 place-items-center rounded-lg text-[#3ECF8E] transition-colors duration-200 hover:bg-white/[0.06] sm:hidden',
                  ring
                )}
              >
                <DownloadCloud className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </Link>

              <button
                ref={toggleRef}
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
                aria-controls={panelId}
                className={cn(
                  'grid h-10 w-10 cursor-pointer place-items-center rounded-lg text-[#EDEDED] transition-colors duration-200 hover:bg-white/[0.06] lg:hidden',
                  ring
                )}
              >
                <MenuGlyph open={mobileMenuOpen} />
              </button>
            </div>

            {/* Reading progress â€” a hairline that only appears as you travel */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-5 bottom-0 h-[2px] overflow-hidden rounded-full"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#249361] to-[#3ECF8E] transition-[width] duration-150 ease-out"
                style={{ width: `${scrollProgress}%` }}
              />
            </div>

            {/* Floating mobile panel â€” the condensed bar reveals a frosted sheet */}
            <AnimatePresence>
              {mobileMenuOpen ? (
                <motion.div
                  ref={panelRef}
                  id={panelId}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: EASE } }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.15, ease: 'easeOut' } }}
                  className={cn(
                    'absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-6.5rem)] overflow-y-auto overscroll-contain rounded-2xl p-2 lg:hidden',
                    surface
                  )}
                >
                  <nav aria-label="Mobile">
                    {NAV_ITEMS.map((item, index) => {
                      const active = isItemActive(item);
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          onClick={() => handleNavClick(item)}
                          aria-current={active ? 'page' : undefined}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            transition: { duration: 0.3, delay: 0.04 + index * 0.035, ease: EASE },
                          }}
                          className={cn(
                            'flex min-h-[44px] w-full items-center justify-between gap-4 rounded-lg px-3 py-2 text-left text-[15px] font-medium transition-colors hover:bg-white/[0.05]',
                            active ? 'text-[#EDEDED]' : 'text-[#A0A0A0]',
                            ring
                          )}
                        >
                          <span className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className={cn(
                                'h-1.5 w-1.5 rounded-full',
                                active ? 'bg-[#3ECF8E] shadow-[0_0_8px_rgba(62,207,142,0.8)]' : 'bg-white/20'
                              )}
                            />
                            {item.label}
                          </span>
                          <ChevronRight className="h-4 w-4 flex-shrink-0 text-[#707070]" strokeWidth={1.5} />
                        </motion.button>
                      );
                    })}
                  </nav>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] px-1 pt-3">
                    <Link
                      to="/about"
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'inline-flex h-9 items-center rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 text-xs font-medium text-[#A0A0A0] transition-colors hover:border-[#3ECF8E]/35 hover:text-[#EDEDED]',
                        ring
                      )}
                    >
                      About
                    </Link>
                    <Link
                      to="/contact"
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'inline-flex h-9 items-center rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 text-xs font-medium text-[#A0A0A0] transition-colors hover:border-[#3ECF8E]/35 hover:text-[#EDEDED]',
                        ring
                      )}
                    >
                      Contact
                    </Link>
                    <Link
                      to="/terms"
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'inline-flex h-9 items-center rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 text-xs font-medium text-[#A0A0A0] transition-colors hover:border-[#3ECF8E]/35 hover:text-[#EDEDED]',
                        ring
                      )}
                    >
                      Terms
                    </Link>
                  </div>

                  <div className="px-1 pb-1 pt-3">
                    <Button
                      variant="primary"
                      fullWidth
                      size="md"
                      onClick={() => {
                        handleDownloadClick();
                        navigate('/download');
                      }}
                      icon={<DownloadCloud className="h-4 w-4" strokeWidth={1.75} />}
                      iconPosition="left"
                    >
                      Download App
                    </Button>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
        </div>
      </header>
    </MotionConfig>
  );
};

export default Navbar;


