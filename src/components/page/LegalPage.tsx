import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Mail, type LucideIcon } from 'lucide-react';
import { SEO } from '../SEO';
import PageHero from './PageHero';

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
  note?: { tone: 'green' | 'red'; icon: LucideIcon; text: ReactNode };
}

interface LegalPageProps {
  seo: { title: string; description: string; canonical: string; breadcrumb?: string };
  crumb: string;
  title: string;
  highlight?: string;
  subtitle: string;
  image: string;
  sections: LegalSection[];
  help: { title: string; text: string };
}

const DIRECTORY = [
  { to: '/terms', label: 'Terms of Service' },
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/refund-policy', label: 'Refund Policy' },
  { to: '/fair-play', label: 'Fair Play' },
];

/** Bullet list used inside legal section bodies. */
export const LegalList = ({ items }: { items: ReactNode[] }) => (
  <ul className="ag-legal-list">{items.map((item, i) => <li key={i}>{item}</li>)}</ul>
);

export const SupportMail = () => <a className="ag-inline-link" href="mailto:arenasupprt@gmail.com">arenasupprt@gmail.com</a>;

export default function LegalPage({ seo, crumb, title, highlight, subtitle, image, sections, help }: LegalPageProps) {
  const { pathname } = useLocation();
  return (
    <>
      <SEO {...seo} />
      <PageHero crumb={crumb} title={title} highlight={highlight} subtitle={subtitle} image={image}>
        <div className="ag-page-meta">
          <span className="ag-chip ag-chip--green">Last updated 2026</span>
          <span className="ag-chip">Governed under the Laws of Pakistan</span>
        </div>
      </PageHero>

      <div className="ag-page-body ag-legal">
        <div className="ag-legal-content">
          {sections.map((s, i) => {
            const NoteIcon = s.note?.icon;
            return (
              <section key={s.id} id={s.id} className="ag-card ag-legal-sec">
                <h2><span className="ag-tile">{i + 1}</span>{s.title}</h2>
                <div className="ag-legal-text">{s.body}</div>
                {s.note && NoteIcon && (
                  <div className={`ag-note ag-note--${s.note.tone}`}>
                    <NoteIcon size={18} aria-hidden="true" />
                    <p>{s.note.text}</p>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <aside className="ag-legal-side">
          <nav className="ag-card ag-side-box" aria-label="On this page">
            <h3>On this page</h3>
            {sections.map((s, i) => (
              <a key={s.id} href={`#${s.id}`}><span>0{i + 1}</span>{s.title}</a>
            ))}
          </nav>
          <nav className="ag-card ag-side-box" aria-label="Legal directory">
            <h3>Legal directory</h3>
            {DIRECTORY.map((d) => (
              <Link key={d.to} to={d.to} aria-current={pathname === d.to ? 'page' : undefined}>
                {d.label}
                {pathname === d.to ? <span className="ag-chip ag-chip--green">Active</span> : <ArrowUpRight size={15} />}
              </Link>
            ))}
          </nav>
          <div className="ag-card ag-side-box ag-side-help">
            <h3>{help.title}</h3>
            <p>{help.text}</p>
            <a className="ag-link" href="mailto:arenasupprt@gmail.com"><Mail size={16} /> arenasupprt@gmail.com</a>
          </div>
        </aside>
      </div>
    </>
  );
}
