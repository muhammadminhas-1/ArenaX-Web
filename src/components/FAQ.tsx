import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, Search } from 'lucide-react';
import { SEO } from './SEO';
import { seoFor, faqSchema } from '../data/seo';
import PageHero from './page/PageHero';

const QUESTIONS = [
  { category: 'Getting started', q: 'What is ArenaX?', a: 'ArenaX is a Free Fire tournament platform for mobile players in Pakistan. Explore Bermuda Battle Royale and Clash Squad formats, review match details, and participate through the Android app.' },
  { category: 'Getting started', q: 'How do I join my first match?', a: 'Download the Android APK, complete registration, and add your Free Fire player details. Choose an available tournament, read its rules and entry requirements, then follow the room instructions in the app.' },
  { category: 'Getting started', q: 'Where can I get the Android app?', a: 'Get ArenaX.apk from the ArenaX download page. Open the APK on your Android phone and follow the installation prompts.' },
  { category: 'Matches', q: 'Which formats can I explore?', a: 'The website introduces Bermuda Battle Royale with Solo, Duo, and Squad lineups, plus Clash Squad 4v4. Check the app for current event availability, player limits, and schedules.' },
  { category: 'Matches', q: 'How do I check the scoring rules?', a: 'Read the rules attached to your event before joining. The website calculator illustrates one scoring formula; it does not display an official match result.' },
  { category: 'Matches', q: 'What should I do if a result looks wrong?', a: 'Keep your match details and relevant screenshots. Contact support with the match identifier, your player UID, and an explanation of what needs review.' },
  { category: 'Wallet', q: 'How are the two wallets different?', a: 'The Play Wallet is for tournament entries. The Winning Wallet records eligible winnings. Review the app’s current deposit and withdrawal conditions before making a transaction.' },
  { category: 'Wallet', q: 'What are the withdrawal limits and processing times?', a: 'Check the current withdrawal screen for minimum amounts, supported payment methods, fees, and processing details. Contact support about a pending request; do not share your password or payment PIN.' },
  { category: 'Wallet', q: 'What happens if a tournament is cancelled?', a: 'Read the refund policy for cancellation conditions and how eligible entry refunds are handled. Contact support with the match details if you need help checking a refund.' },
  { category: 'Organizers', q: 'How can I become an organizer?', a: 'Apply from the app or pick "Become an organizer" on the contact form. The organizers page at getarenax.com/organizers explains how hosting and earnings work.' },
];
const CATEGORIES = ['All', 'Getting started', 'Matches', 'Wallet', 'Organizers'];

export default function FAQ() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const filtered = QUESTIONS.filter((item) => (category === 'All' || item.category === category) && `${item.q} ${item.a}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <SEO {...seoFor('/faq')} schema={faqSchema(QUESTIONS)} />
      <PageHero crumb="Player support" title="FAQ" image="/art/bg-faq.webp"
        subtitle="Installation, matches, wallets and organizing. Search or pick a topic." />

      <div className="ag-page-body ag-faq">
        <aside className="ag-faq-side">
          <label htmlFor="faq-search" className="ag-field-label">Find an answer</label>
          <div className="ag-search">
            <Search size={18} aria-hidden="true" />
            <input id="faq-search" type="search" placeholder="Search questions…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="ag-filter" role="group" aria-label="Question categories">
            {CATEGORIES.map((item) => (
              <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>
            ))}
          </div>
          <div className="ag-card ag-side-box ag-side-help">
            <h3>Still need help?</h3>
            <p>Send your match ID and Free Fire UID to the support team.</p>
            <Link className="ag-link" to="/contact">Contact support <ArrowUpRight size={16} /></Link>
          </div>
        </aside>

        <div className="ag-faq-list">
          <p className="ag-faq-count" aria-live="polite"><span className="ag-chip ag-chip--green">{filtered.length} answers</span></p>
          {filtered.map((item) => (
            <details key={item.q} className="ag-card ag-faq-item">
              <summary>
                <span><small>{item.category}</small>{item.q}</span>
                <Plus size={20} aria-hidden="true" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
          {filtered.length === 0 && <p className="ag-card ag-faq-empty">No matching questions. Try a different search or contact support.</p>}
          <Link className="ag-link" to="/download">Download ArenaX for Android <ArrowUpRight size={16} /></Link>
          <Link className="ag-link" to="/refund-policy">Read the refund policy <ArrowUpRight size={16} /></Link>
        </div>
      </div>
    </>
  );
}
