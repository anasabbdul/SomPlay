export interface Drama {
  id: string;
  title: string;
  description: string;
  genres: string[];
  rating: number;
  views: string;
  episodeCount: number;
  releaseYear: number;
  language: string;
  episodeDuration: string;
  isPremium: boolean;
  posterColors: [string, string];
  tags: string[];
  cast: string[];
  heroImageIndex?: 1 | 2 | 3;
  posterUrl?: string;
}

export interface Episode {
  id: string;
  dramaId: string;
  episodeNumber: number;
  title: string;
  duration: string;
  isLocked: boolean;
  /** Per-episode plays (not series total). */
  views: string;
}

export interface HomeSection {
  id: string;
  title: string;
  dramaIndices: number[];
}

export interface ReelData {
  id: string;
  drama: Drama;
  likes: number;
  shares: number;
  hashtags: string[];
  creator: string;
}

export const DRAMAS: Drama[] = [
  {
    id: 'drama1',
    title: "The CEO's Secret",
    description: "When ambitious assistant Maya uncovers her cold billionaire boss's hidden double life, their professional boundary shatters into a dangerous game of desire and deception that neither can escape.",
    genres: ['Romance', 'CEO', 'Thriller'],
    rating: 9.4,
    views: '14.2M',
    episodeCount: 24,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '8 min',
    isPremium: false,
    posterColors: ['#3D0A14', '#8B1A2C'],
    tags: ['Office Romance', 'Billionaire', 'Secrets', 'Suspense'],
    cast: ['Elena Voss', 'Marcus Chen', 'Sophie Reeves', 'Daniel Kroft'],
    heroImageIndex: 1,
    posterUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'drama2',
    title: 'Crimson Vows',
    description: "Betrayed by the man she loved, Isabella reinvents herself as a ruthless businesswoman. But revenge tastes bitter when her target turns out to be the only one who ever truly saw her.",
    genres: ['Romance', 'Revenge', 'Drama'],
    rating: 9.1,
    views: '11.7M',
    episodeCount: 20,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '9 min',
    isPremium: false,
    posterColors: ['#1A0A2E', '#4A1A6E'],
    tags: ['Revenge', 'Redemption', 'Business', 'Love'],
    cast: ['Isabella Hart', 'Ethan Cross', 'Vivian Lowe', 'James Mercer'],
    heroImageIndex: 2,
    posterUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'drama3',
    title: 'Moonbound',
    description: "In a world where the Moon chooses destined souls, two enemies from rival clans discover they are bound by ancient magic — and an even older love that defies every law written in the stars.",
    genres: ['Fantasy', 'Romance', 'Adventure'],
    rating: 9.6,
    views: '18.3M',
    episodeCount: 30,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '10 min',
    isPremium: true,
    posterColors: ['#0A1A3D', '#1A3A7A'],
    tags: ['Fantasy', 'Magic', 'Soulmates', 'Epic'],
    cast: ['Luna Creed', 'Orion Black', 'Seraphina Vale', 'Caelan Stone'],
    heroImageIndex: 3,
    posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'drama4',
    title: "The Don't Heir",
    description: "Born into silence, raised by shadows. When the most feared crime family's youngest son surfaces after a decade in hiding, the underground world will never be the same.",
    genres: ['Mafia', 'Action', 'Thriller'],
    rating: 8.9,
    views: '9.5M',
    episodeCount: 18,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '11 min',
    isPremium: true,
    posterColors: ['#0D0D0D', '#1A1010'],
    tags: ['Mafia', 'Crime', 'Family', 'Power'],
    cast: ['Nico Marra', 'Rosa Deluca', 'Viktor Salvo', 'Dante Ferro'],
    posterUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'drama5',
    title: "Billionaire's Trap",
    description: "A single mother accepts a catering job at a billionaire's penthouse — only to find herself in a contract she never agreed to sign, entangling two lives that were never meant to cross.",
    genres: ['Billionaire', 'Romance', 'Comedy'],
    rating: 8.7,
    views: '8.1M',
    episodeCount: 16,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '8 min',
    isPremium: false,
    posterColors: ['#1A1500', '#3D3300'],
    tags: ['Billionaire', 'Single Mom', 'Contract', 'Sweet'],
    cast: ['Claire Shen', 'Adrian Wolfe', 'Mila Park', 'Thomas Wolfe'],
    posterUrl: 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'drama6',
    title: 'Pack Law',
    description: "She thought werewolves were myths. Now she's the mate of an Alpha who rules with iron claws and a wounded heart she's slowly learning to reach.",
    genres: ['Werewolf', 'Fantasy', 'Romance'],
    rating: 9.0,
    views: '10.2M',
    episodeCount: 22,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '9 min',
    isPremium: true,
    posterColors: ['#0A1A0A', '#0D2A0D'],
    tags: ['Werewolf', 'Mates', 'Supernatural', 'Alpha'],
    cast: ['Zara Quinn', 'Liam Ashford', 'Bex Morin', 'Reed Ashford'],
    posterUrl: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'drama7',
    title: 'Silicon Hearts',
    description: "Two rival startup founders accidentally co-host a viral podcast episode together. Now Silicon Valley wants them to date for ratings — and somewhere between the takes, they start to actually want to.",
    genres: ['CEO', 'Comedy', 'Romance'],
    rating: 8.5,
    views: '6.8M',
    episodeCount: 14,
    releaseYear: 2024,
    language: 'English',
    episodeDuration: '8 min',
    isPremium: false,
    posterColors: ['#0A1020', '#1A2040'],
    tags: ['Startup', 'Comedy', 'Rivals', 'Tech'],
    cast: ['Ava Torres', 'Noah Kim', 'Priya Mehta', 'Felix Grant'],
    posterUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'drama8',
    title: 'Vengeance Rising',
    description: "Five years after being framed for a crime she didn't commit, Detective Sara Novak returns — not as a cop, but as the city's most feared phantom. Justice has a new name.",
    genres: ['Thriller', 'Action', 'Crime'],
    rating: 9.2,
    views: '12.9M',
    episodeCount: 20,
    releaseYear: 2025,
    language: 'English',
    episodeDuration: '12 min',
    isPremium: true,
    posterColors: ['#1A0A0A', '#2D1010'],
    tags: ['Detective', 'Revenge', 'Action', 'Crime'],
    cast: ['Sara Novak', 'Commissioner Rend', 'Victor Moss', 'Lena Cruz'],
    posterUrl: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'drama9',
    title: 'Eternal Kingdom',
    description: "In an empire balanced on a blade's edge, a peasant girl discovers her blood carries the power of forgotten gods — and the emperor who wants her destroyed can't stop wanting to protect her.",
    genres: ['Historical', 'Fantasy', 'Romance'],
    rating: 9.5,
    views: '16.4M',
    episodeCount: 36,
    releaseYear: 2025,
    language: 'English',
    episodeDuration: '11 min',
    isPremium: true,
    posterColors: ['#1A0D00', '#3D2000'],
    tags: ['Historical', 'Fantasy', 'Empire', 'Gods'],
    cast: ['Mei Lin', 'Emperor Zhao', 'Lady Xin', 'General Wei'],
    posterUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'drama10',
    title: 'The Last Laugh',
    description: "A workaholic divorce lawyer and a stand-up comedian accidentally switch phones on the worst day of both their lives. The mix-up lasts three days. The feelings last much longer.",
    genres: ['Comedy', 'Romance', 'Drama'],
    rating: 8.8,
    views: '7.4M',
    episodeCount: 12,
    releaseYear: 2025,
    language: 'English',
    episodeDuration: '9 min',
    isPremium: false,
    posterColors: ['#1A1020', '#2A1840'],
    tags: ['Comedy', 'Mistaken Identity', 'Romance', 'Heartwarming'],
    cast: ['Jess Cooper', 'Marco Bell', 'Dana Fox', 'Phil Reed', 'Elena Voss'],
    posterUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'drama11',
    title: 'Night Shift Angels',
    description: 'ER residents under crushing pressure discover a secret ward that heals the broken — but every miracle demands a personal sacrifice.',
    genres: ['Thriller', 'Drama', 'Romance'],
    rating: 8.6,
    views: '5.9M',
    episodeCount: 15,
    releaseYear: 2025,
    language: 'English',
    episodeDuration: '9 min',
    isPremium: false,
    posterColors: ['#0A1218', '#142838'],
    tags: ['Hospital', 'Secrets', 'Romance', 'Suspense'],
    cast: ['Elena Voss', 'Marcus Chen', 'Priya Mehta', 'Victor Moss'],
    posterUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=600&auto=format&fit=crop',
  },
  {
    id: 'drama12',
    title: 'Gold Rush Hearts',
    description: 'A treasure hunter and a museum curator race across Southeast Asia for a lost crown — and fall harder than the trapdoors they dodge.',
    genres: ['Adventure', 'Romance', 'Comedy'],
    rating: 8.9,
    views: '6.3M',
    episodeCount: 14,
    releaseYear: 2025,
    language: 'English',
    episodeDuration: '10 min',
    isPremium: true,
    posterColors: ['#1A1200', '#3A2800'],
    tags: ['Adventure', 'Treasure', 'Rivals', 'Comedy'],
    cast: ['Marcus Chen', 'Sophie Reeves', 'Ava Torres', 'Daniel Kroft'],
    posterUrl: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=600&auto=format&fit=crop',
  },
];

function parseSeriesViews(views: string): number {
  const n = parseFloat(views);
  if (Number.isNaN(n)) return 0;
  const upper = views.toUpperCase();
  if (upper.includes('M')) return Math.round(n * 1_000_000);
  if (upper.includes('K')) return Math.round(n * 1_000);
  return Math.round(n);
}

function formatPlays(n: number): string {
  if (n >= 1_000_000) {
    const v = n / 1_000_000;
    return `${v >= 10 ? v.toFixed(0) : v.toFixed(1)}M`;
  }
  if (n >= 1_000) {
    const v = n / 1_000;
    return `${v >= 10 ? v.toFixed(0) : v.toFixed(1)}K`;
  }
  return String(Math.max(0, Math.round(n)));
}

/** Stable per-episode plays derived from series total (EP1 highest, later eps lower). */
export function getEpisodeViews(dramaId: string, episodeNumber: number): string {
  const drama = DRAMAS.find((d) => d.id === dramaId);
  if (!drama) return '0';
  const total = parseSeriesViews(drama.views);
  const seed = dramaId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const jitter = 1 + (((seed + episodeNumber * 17) % 11) - 5) * 0.025;
  const share = 0.11 * Math.pow(0.9, episodeNumber - 1);
  return formatPlays(Math.max(1_200, Math.round(total * share * jitter)));
}

export function getEpisodes(dramaId: string): Episode[] {
  const drama = DRAMAS.find((d) => d.id === dramaId);
  if (!drama) return [];
  const count = drama.episodeCount;
  return Array.from({ length: count }, (_, i) => ({
    id: `${dramaId}-ep${i + 1}`,
    dramaId,
    episodeNumber: i + 1,
    title: getEpisodeTitle(i + 1),
    duration: drama.episodeDuration,
    isLocked: i >= 10,
    views: getEpisodeViews(dramaId, i + 1),
  }));
}

function getEpisodeTitle(ep: number): string {
  const titles = [
    'The Beginning', 'Hidden Truths', 'First Contact', 'Turning Point',
    'The Reveal', 'Shattered', 'Unexpected Alliance', 'Into the Fire',
    'No Turning Back', 'The Reckoning',
  ];
  return titles[ep - 1] ?? `Episode ${ep}`;
}

export const HOME_SECTIONS: HomeSection[] = [
  { id: 'trending', title: 'Trending Today', dramaIndices: [0, 1, 2, 3, 4, 10] },
  { id: 'romance', title: 'Top Romance', dramaIndices: [0, 1, 4, 6, 9, 11] },
  { id: 'ceo', title: 'CEO Stories', dramaIndices: [0, 4, 6] },
  { id: 'mafia', title: 'Mafia', dramaIndices: [3, 7] },
  { id: 'fantasy', title: 'Fantasy', dramaIndices: [2, 5, 8] },
  { id: 'new', title: 'New Releases', dramaIndices: [7, 8, 9, 10, 11] },
  { id: 'editors', title: "Editors' Picks", dramaIndices: [1, 2, 5, 11] },
];

export const CATEGORIES = [
  'All', 'Romance', 'CEO', 'Mafia', 'Fantasy',
  'Thriller', 'Action', 'Comedy', 'Billionaire', 'Revenge', 'Werewolf', 'Adventure', 'Drama',
];
