import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const location = useLocation();

  // Reset Lenis scroll position and refresh ScrollTrigger on route change
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }
    ScrollTrigger.refresh();
  }, [location.pathname]);

  useEffect(() => {
    // 1. Initialize Lenis
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      touchMultiplier: 1.8,
    });

    lenisRef.current = lenis;

    // 2. Synchronize Lenis with GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    const tickerCb = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCb);
    gsap.ticker.lagSmoothing(0);

    // 3. Handle In-Page Anchor Links
    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const anchor = target.closest('a');
      if (anchor && anchor.origin === window.location.origin && anchor.pathname === window.location.pathname && anchor.hash && anchor.hash.length > 1 && anchor.hash.startsWith('#')) {
        try {
          const element = document.querySelector(anchor.hash);
          if (element) {
            e.preventDefault();
            lenis.scrollTo(element as HTMLElement, { offset: -100 });
            if (anchor.classList.contains('ax-skip')) (element as HTMLElement).focus({ preventScroll: true });
          }
        } catch {
          // Ignore invalid selector queries safely
        }
      }
    };
    document.addEventListener('click', handleAnchorClick);

    // 4. Cleanup
    return () => {
      gsap.ticker.remove(tickerCb);
      lenis.off('scroll', ScrollTrigger.update);
      document.removeEventListener('click', handleAnchorClick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // 5. Intelligent Pause/Resume via MutationObserver when mobile drawer/modal opens
  useBrowserLayoutEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
          const bodyStyle = window.getComputedStyle(document.body);
          if (bodyStyle.overflow === 'hidden') {
            lenisRef.current?.stop();
          } else {
            lenisRef.current?.start();
          }
        }
      });
    });

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['style', 'class'],
    });

    return () => observer.disconnect();
  }, []);

  return null;
}

