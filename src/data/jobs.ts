/**
 * Open roles shown on the Careers page (/careers).
 * Only list roles you are actively hiring for; remove an entry once it is filled.
 * Applications go to CAREERS_EMAIL with a prefilled subject.
 */
export const CAREERS_EMAIL = 'arenasupprt@gmail.com';

export interface Job {
  id: string;
  title: string;
  type: 'Full-time' | 'Part-time' | 'Freelance';
  location: string;
  team: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  /** Extra things to include in the application email. */
  include: string;
}

export const JOBS: Job[] = [
  {
    id: 'backend-developer',
    title: 'Backend Developer',
    type: 'Full-time',
    location: 'Remote · Pakistan',
    team: 'Engineering',
    summary: 'Own the systems that run every ArenaX match: tournaments, wallets, payments and results.',
    responsibilities: [
      'Build and maintain APIs for tournaments, registrations, results and leaderboards.',
      'Keep wallet balances, deposits and withdrawals accurate and secure.',
      'Improve performance and reliability as more players join.',
      'Work with the mobile developer and the tournament ops team on new features.',
    ],
    requirements: [
      '2+ years building production backends (Node.js or similar).',
      'Solid with databases, authentication and API security.',
      'Experience with payments or financial data is a strong plus.',
      'You care about getting money and results exactly right.',
    ],
    include: 'your CV and GitHub or portfolio links',
  },
  {
    id: 'tournament-moderator',
    title: 'Tournament Moderator',
    type: 'Part-time',
    location: 'Remote · Evenings',
    team: 'Tournament Ops',
    summary: 'Run Free Fire lobbies on ArenaX and make sure every match is fair.',
    responsibilities: [
      'Share room details, start matches on time and keep lobbies organised.',
      'Check submitted results and screenshots.',
      'Handle disputes and report suspected cheating.',
      'Help players on WhatsApp during tournament hours.',
    ],
    requirements: [
      'Active Free Fire player who knows custom rooms, Bermuda and Clash Squad.',
      'Available during evening and night tournament slots.',
      'Calm, fair and clear when talking to players.',
      'Experience running scrims or a gaming community is a plus.',
    ],
    include: 'your Free Fire UID, available hours and any scrims or communities you have run',
  },
  {
    id: 'community-manager',
    title: 'Community & Social Media Manager',
    type: 'Full-time',
    location: 'Remote · Pakistan',
    team: 'Growth',
    summary: 'Grow the ArenaX community on TikTok, Instagram, YouTube and WhatsApp.',
    responsibilities: [
      'Plan and post content: tournament announcements, winners, clips and reels.',
      'Run community groups and keep players engaged between matches.',
      'Work with Free Fire creators and organizers on collaborations.',
      'Track what works and report growth each month.',
    ],
    requirements: [
      'Understands Pakistan’s mobile gaming and Free Fire scene.',
      'Experience growing a social account or online community.',
      'Basic video editing (CapCut or similar) and good written Urdu and English.',
    ],
    include: 'links to accounts or communities you have grown',
  },
];

/** mailto link with a prefilled subject and a short template body. */
export const applyHref = (role: string, include: string) => {
  const subject = `Application: ${role}`;
  const body = `Hi ArenaX team,\n\nI'd like to apply for the ${role} role.\n\nName:\nCity:\nPhone / WhatsApp:\n\nPlease find ${include} below.\n\n`;
  return `mailto:${CAREERS_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};
