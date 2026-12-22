import { useEffect } from 'react';
import { Link, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import SmoothScroll from './components/SmoothScroll';
import Hero from './components/Hero';
import AppExperienceShowcase from './components/AppExperienceShowcase';
import TournamentModes from './components/TournamentModes';
import WalletSection from './components/WalletSection';
import LeaderboardTiers from './components/LeaderboardTiers';
import OrganizerProgram from './components/OrganizerProgram';
import HowItWorks from './components/HowItWorks';
import Download from './components/Download';
import About from './components/About';
import FAQ from './components/FAQ';
import GamesPage from './components/games/GamesPage';
import CareersPage from './components/careers/CareersPage';
import OrganizersPage from './components/organizers/OrganizersPage';
import Contact from './components/Contact';
import Terms from './components/Terms';
import Privacy from './components/Privacy';
import RefundPolicy from './components/RefundPolicy';
import FairPlay from './components/FairPlay';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import { SEO } from './components/SEO';
import { seoFor } from './data/seo';
import { logPageView } from './utils/analytics';

const HomePage = () => {
  return (
    <>
      <SEO {...seoFor('/')} />
      <Hero />

      <TournamentModes />
      <AppExperienceShowcase />

      <LeaderboardTiers />

      <WalletSection />

      <HowItWorks />

      <OrganizerProgram />

      <Download />
    </>
  );
};

export default function App() {
  const location = useLocation();

  useEffect(() => {
    logPageView();
    // Scroll to top on route change
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <div className="relative isolate min-h-screen bg-[#0B0D0C] text-text-1">
      {/* One background for every page: a faint grid that stays put while the content scrolls over it,
          so sections read as one continuous page instead of separate boxes */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.045] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(90%_80%_at_50%_40%,black,transparent)]"
        aria-hidden="true"
      />
      <SmoothScroll />
      <a className="ax-skip" href="#main-content">Skip to content</a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<About />} />
          <Route path="/games" element={<GamesPage />} />
          <Route path="/organizers" element={<OrganizersPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/download" element={<><SEO {...seoFor('/download')} /><Download standalone /></>} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="/fair-play" element={<FairPlay />} />
          <Route path="*" element={
            <section className="mx-auto max-w-6xl px-5 pb-20 pt-32">
              <SEO title="Page not found | ArenaX" description="This ArenaX page could not be found." noindex />
              <h1 className="mb-5 text-4xl font-bold">Page not found</h1>
              <Link className="ag-link" to="/">Back to ArenaX</Link>
            </section>
          } />
        </Routes>
      </main>
      <Footer />
      {location.pathname !== '/download' && <WhatsAppButton />}
    </div>
  );
}




